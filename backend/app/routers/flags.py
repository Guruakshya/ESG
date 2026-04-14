from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.flag import Flag, FlagStatus
from app.models.remediation import Remediation, RemediationStatus
from app.schemas.flag import FlagResponse, FlagUpdate, RemediationResponse, RemediationCreate, RemediationUpdate
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/workspaces/{workspace_id}", tags=["Flags & Remediations"])


@router.get("/flags", response_model=list[FlagResponse])
async def list_flags(
    workspace_id: UUID,
    severity: str | None = Query(None),
    status: str | None = Query(None),
    document_id: UUID | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Flag).where(Flag.workspace_id == workspace_id)

    if severity:
        query = query.where(Flag.severity == severity)
    if status:
        query = query.where(Flag.status == status)
    if document_id:
        query = query.where(Flag.document_id == document_id)

    query = query.order_by(Flag.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/flags/{flag_id}", response_model=FlagResponse)
async def get_flag(
    workspace_id: UUID,
    flag_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Flag).where(Flag.id == flag_id, Flag.workspace_id == workspace_id)
    )
    flag = result.scalar_one_or_none()
    if not flag:
        raise HTTPException(status_code=404, detail="Flag not found")
    return flag


@router.put("/flags/{flag_id}", response_model=FlagResponse)
async def update_flag(
    workspace_id: UUID,
    flag_id: UUID,
    data: FlagUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Flag).where(Flag.id == flag_id, Flag.workspace_id == workspace_id)
    )
    flag = result.scalar_one_or_none()
    if not flag:
        raise HTTPException(status_code=404, detail="Flag not found")

    if data.status is not None:
        try:
            flag.status = FlagStatus(data.status)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status. Allowed: {[s.value for s in FlagStatus]}",
            )
    if data.suggested_fix is not None:
        flag.suggested_fix = data.suggested_fix

    db.add(flag)
    await db.flush()
    await db.refresh(flag)
    return flag


# --- Remediations ---

@router.get("/remediations", response_model=list[RemediationResponse])
async def list_remediations(
    workspace_id: UUID,
    flag_id: UUID | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Remediation).join(Flag).where(Flag.workspace_id == workspace_id)
    if flag_id:
        query = query.where(Remediation.flag_id == flag_id)
    query = query.order_by(Remediation.created_at.desc())

    result = await db.execute(query)
    return result.scalars().all()


@router.post("/remediations", response_model=RemediationResponse, status_code=201)
async def create_remediation(
    workspace_id: UUID,
    data: RemediationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    flag_result = await db.execute(
        select(Flag).where(Flag.id == data.flag_id, Flag.workspace_id == workspace_id)
    )
    if not flag_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Flag not found in this workspace")

    remediation = Remediation(
        flag_id=data.flag_id,
        original_text=data.original_text,
        suggested_text=data.suggested_text,
    )
    db.add(remediation)
    await db.flush()
    await db.refresh(remediation)
    return remediation


@router.put("/remediations/{remediation_id}", response_model=RemediationResponse)
async def update_remediation(
    workspace_id: UUID,
    remediation_id: UUID,
    data: RemediationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from datetime import datetime

    result = await db.execute(
        select(Remediation)
        .join(Flag, Remediation.flag_id == Flag.id)
        .where(Remediation.id == remediation_id, Flag.workspace_id == workspace_id)
    )
    remediation = result.scalar_one_or_none()
    if not remediation:
        raise HTTPException(status_code=404, detail="Remediation not found")

    if data.suggested_text is not None:
        remediation.suggested_text = data.suggested_text
    if data.status is not None:
        try:
            remediation.status = RemediationStatus(data.status)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status. Allowed: {[s.value for s in RemediationStatus]}",
            )
        if remediation.status == RemediationStatus.APPROVED:
            remediation.approved_by = data.approved_by or current_user.full_name
            remediation.approved_at = datetime.utcnow()
        elif remediation.status == RemediationStatus.REJECTED:
            remediation.approved_by = None
            remediation.approved_at = None

    db.add(remediation)
    await db.flush()
    await db.refresh(remediation)
    return remediation
