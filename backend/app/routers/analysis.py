import uuid
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status, UploadFile, File
import shutil
import tempfile
import pathlib
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import get_settings
from app.database import get_db
from app.database import AsyncSessionLocal
from app.models.user import User
from app.services.auth_service import get_current_user
from app.models.workspace import Workspace, WorkspaceStandard, WorkspaceStatus
from app.models.document import Document
from app.services.gemini_service import analyze_workspace_pdfs, analyze_single_pdf

router = APIRouter(prefix="/api/workspaces/{workspace_id}/analyze", tags=["Analysis"])

_BACKEND_ROOT = Path(__file__).resolve().parent.parent.parent


async def run_analysis_task(workspace_id: uuid.UUID):
    """Wrapper to run the analysis with a fresh database session."""
    async with AsyncSessionLocal() as db:
        await analyze_workspace_pdfs(workspace_id, db)


@router.post("", status_code=status.HTTP_202_ACCEPTED)
async def start_analysis(
    workspace_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Triggers an asynchronous Gemini analysis of the workspace's uploaded documents.
    Sets stage 3 while analysis runs; completion stays on stage 3 until the user opens remediation (stage 4).
    """
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server.",
        )

    ws_result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = ws_result.scalar_one_or_none()

    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    if workspace.organisation_id != current_user.organisation_id:
        raise HTTPException(status_code=403, detail="Access denied")

    std_res = await db.execute(
        select(WorkspaceStandard.id).where(WorkspaceStandard.workspace_id == workspace_id).limit(1)
    )
    if std_res.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=400,
            detail="No standards selected for this workspace. Complete Stage 2 first.",
        )

    doc_rows = (
        await db.execute(select(Document).where(Document.workspace_id == workspace_id))
    ).scalars().all()
    has_file = False
    for doc in doc_rows:
        if doc.storage_path and (_BACKEND_ROOT / doc.storage_path).is_file():
            has_file = True
            break
    if not has_file:
        raise HTTPException(
            status_code=400,
            detail="No PDF files found for this workspace. Upload documents in Stage 1 first.",
        )

    background_tasks.add_task(run_analysis_task, workspace_id)

    # Stage 3 = analysis (running then results). Clear score until the job finishes so the UI can poll.
    workspace.stage = 3
    workspace.compliance_score = None
    workspace.status = WorkspaceStatus.ACTIVE
    db.add(workspace)
    await db.commit()
    
    return {"message": "Analysis started", "workspace_id": str(workspace_id)}


@router.post("/test", summary="Test single PDF analysis without authentication")
async def start_analysis_test(workspace_id: str, file: UploadFile = File(...)):
    """
    Upload a single PDF directly to test the Gemini analysis endpoint.
    Bypasses authentication and database storage.
    """
    # Save the uploaded file to a temporary location
    try:
        suffix = pathlib.Path(file.filename).suffix if file.filename else ".pdf"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name

        # Run analysis (Warning: This is synchronous/blocking for the HTTP request, 
        # so large PDFs might timeout. Good for testing small PDFs via Postman).
        result = await analyze_single_pdf(tmp_path)
        
        # Cleanup
        pathlib.Path(tmp_path).unlink(missing_ok=True)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
