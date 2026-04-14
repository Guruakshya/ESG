from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.user import User
from app.models.workspace import Workspace, WorkspaceStandard, WorkspaceStatus
from app.schemas.workspace import (
    WorkspaceCreate,
    WorkspaceResponse,
    WorkspaceUpdate,
    WorkspaceStandardResponse,
    StandardsSelectionUpdate,
)
from app.services.auth_service import get_current_user
from app.services.esg_service import get_applicable_standards
from app.services.workspace_standards_service import sync_workspace_standards_selection

router = APIRouter(prefix="/api/workspaces", tags=["Workspaces"])


@router.get("", response_model=list[WorkspaceResponse])
async def list_workspaces(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Workspace)
        .where(Workspace.organisation_id == current_user.organisation_id)
        .order_by(Workspace.last_accessed.desc())
    )
    return result.scalars().all()


@router.post("", response_model=WorkspaceResponse, status_code=status.HTTP_201_CREATED)
async def create_workspace(
    data: WorkspaceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.organisation_id:
        raise HTTPException(status_code=400, detail="User must belong to an organisation")

    workspace = Workspace(
        name=f"{data.company_name} {data.year}",
        company=data.company_name,
        country=data.country,
        sectors=data.sectors,
        industries=data.industries,
        year=data.year,
        registration_number=data.registration_number,
        organisation_id=current_user.organisation_id,
        created_by=current_user.id,
    )
    db.add(workspace)
    await db.flush()

    applicable = await get_applicable_standards(db, data.country, data.sectors, data.industries)

    for std in applicable.auto_selected:
        ws_std = WorkspaceStandard(
            workspace_id=workspace.id,
            standard_code=std.code,
            standard_name=std.name,
            category="EU",
            is_auto_selected=True,
            is_locked=True,
        )
        db.add(ws_std)

    if applicable.national_standard:
        ws_std = WorkspaceStandard(
            workspace_id=workspace.id,
            standard_code=f"national-{data.country.lower()}",
            standard_name=applicable.national_standard.framework_name,
            category="National",
            is_auto_selected=True,
            is_locked=applicable.national_standard.is_mandatory,
        )
        db.add(ws_std)

    for topic in applicable.esrs_topics:
        ws_std = WorkspaceStandard(
            workspace_id=workspace.id,
            standard_code=topic.code,
            standard_name=topic.name,
            category=topic.category,
            is_auto_selected=True,
            is_locked=False,
        )
        db.add(ws_std)

    await db.flush()
    await db.refresh(workspace)
    return workspace


@router.get("/{workspace_id}", response_model=WorkspaceResponse)
async def get_workspace(
    workspace_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return workspace


@router.put("/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(
    workspace_id: UUID,
    data: WorkspaceUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    if workspace.organisation_id != current_user.organisation_id:
        raise HTTPException(status_code=403, detail="Access denied")

    if data.name is not None:
        workspace.name = data.name
    if data.status is not None:
        workspace.status = WorkspaceStatus(data.status)
    if data.stage is not None:
        workspace.stage = data.stage

    db.add(workspace)
    await db.flush()
    await db.refresh(workspace)
    return workspace


@router.delete("/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_workspace(
    workspace_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    await db.delete(workspace)


@router.get("/{workspace_id}/standards", response_model=list[WorkspaceStandardResponse])
async def get_workspace_standards(
    workspace_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WorkspaceStandard).where(WorkspaceStandard.workspace_id == workspace_id)
    )
    return result.scalars().all()


@router.put("/{workspace_id}/standards/selection", response_model=list[WorkspaceStandardResponse])
async def put_workspace_standards_selection(
    workspace_id: UUID,
    body: StandardsSelectionUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Persist Stage 2 checkbox state before running AI analysis."""
    ws_result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = ws_result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    if workspace.organisation_id != current_user.organisation_id:
        raise HTTPException(status_code=403, detail="Access denied")

    return await sync_workspace_standards_selection(db, workspace_id, body.selected_codes)
