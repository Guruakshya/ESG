"""PDF-only upload endpoint with magic-byte validation and local file persistence."""

import asyncio
import re
import uuid
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.document import Document
from app.models.user import User
from app.models.workspace import Workspace
from app.schemas.document import DocumentResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/workspaces/{workspace_id}/documents", tags=["Documents"])

PDF_MAGIC = b"%PDF-"
MAX_PDF_BYTES = 50 * 1024 * 1024  # 50 MB

# backend/uploads (relative to this file: app/routers -> backend)
UPLOAD_ROOT = Path(__file__).resolve().parent.parent.parent / "uploads"


def _safe_pdf_filename(original: str) -> str:
    base = Path(original).name or "document.pdf"
    if not base.lower().endswith(".pdf"):
        base = f"{base}.pdf"
    cleaned = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    return cleaned[:200] if len(cleaned) > 200 else cleaned


def _is_pdf_bytes(data: bytes) -> bool:
    if len(data) < 5:
        return False
    return data[:5] == PDF_MAGIC


def _write_pdf_to_disk(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


@router.post("/pdf", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_pdf(
    workspace_id: UUID,
    file: UploadFile = File(..., description="PDF file"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Upload a PDF for a workspace. Validates PDF signature (%PDF-), size limit, and stores the file
    under backend/uploads/<workspace_id>/.
    """
    ws_result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = ws_result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")

    # Do not require Content-Type: some clients send application/octet-stream; we validate bytes.
    content = await file.read()
    size = len(content)

    if size == 0:
        raise HTTPException(status_code=400, detail="Empty file")
    if size > MAX_PDF_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"PDF too large (max {MAX_PDF_BYTES // (1024 * 1024)} MB)",
        )
    if not _is_pdf_bytes(content):
        raise HTTPException(status_code=400, detail="File is not a valid PDF (missing %PDF- header)")

    safe_name = _safe_pdf_filename(file.filename or "document.pdf")
    unique_name = f"{uuid.uuid4().hex[:8]}_{safe_name}"
    storage_rel = f"uploads/{workspace_id}/{unique_name}"
    abs_path = UPLOAD_ROOT / str(workspace_id) / unique_name

    await asyncio.to_thread(_write_pdf_to_disk, abs_path, content)

    document = Document(
        workspace_id=workspace_id,
        name=safe_name,
        file_type="application/pdf",
        size=size,
        storage_path=storage_rel,
        uploaded_by=current_user.id,
    )
    db.add(document)

    workspace.documents_count += 1
    db.add(workspace)

    await db.flush()
    await db.refresh(document)
    return document
