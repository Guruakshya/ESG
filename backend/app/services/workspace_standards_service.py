"""Sync user-selected standards with workspace_standards rows."""

from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.standard import AutoSelectedStandard, ESRSTopic
from app.models.workspace import Workspace, WorkspaceStandard
from app.services.esg_service import get_framework_by_country


async def _build_standard_row(
    db: AsyncSession, workspace: Workspace, code: str
) -> WorkspaceStandard | None:
    r = await db.execute(select(AutoSelectedStandard).where(AutoSelectedStandard.code == code))
    auto = r.scalar_one_or_none()
    if auto:
        return WorkspaceStandard(
            workspace_id=workspace.id,
            standard_code=auto.code,
            standard_name=auto.name,
            category="EU",
            is_auto_selected=True,
            is_locked=True,
        )

    r = await db.execute(select(ESRSTopic).where(ESRSTopic.code == code))
    topic = r.scalar_one_or_none()
    if topic:
        return WorkspaceStandard(
            workspace_id=workspace.id,
            standard_code=topic.code,
            standard_name=topic.name,
            category=topic.category,
            is_auto_selected=True,
            is_locked=False,
        )

    if code.startswith("national-"):
        national = await get_framework_by_country(db, workspace.country)
        if national:
            return WorkspaceStandard(
                workspace_id=workspace.id,
                standard_code=code,
                standard_name=national.framework_name,
                category="National",
                is_auto_selected=True,
                is_locked=national.is_mandatory,
            )

    return None


async def sync_workspace_standards_selection(
    db: AsyncSession,
    workspace_id: UUID,
    selected_codes: list[str],
) -> list[WorkspaceStandard]:
    """
    Align workspace_standards with the user's current selection.
    Locked standards must remain selected. Unlocked rows not in the selection are removed.
    Missing codes are inserted when they resolve to known standards.
    """
    selected_set = set(selected_codes)

    ws_result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
    workspace = ws_result.scalar_one_or_none()
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")

    result = await db.execute(
        select(WorkspaceStandard).where(WorkspaceStandard.workspace_id == workspace_id)
    )
    rows = list(result.scalars().all())

    for row in rows:
        if row.is_locked and row.standard_code not in selected_set:
            raise HTTPException(
                status_code=400,
                detail=f"Locked standard '{row.standard_code}' must remain selected",
            )

    for row in rows:
        if not row.is_locked and row.standard_code not in selected_set:
            await db.execute(delete(WorkspaceStandard).where(WorkspaceStandard.id == row.id))

    await db.flush()

    result = await db.execute(
        select(WorkspaceStandard).where(WorkspaceStandard.workspace_id == workspace_id)
    )
    existing_codes = {r.standard_code for r in result.scalars().all()}

    for code in selected_set:
        if code in existing_codes:
            continue
        new_row = await _build_standard_row(db, workspace, code)
        if new_row is None:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown or unsupported standard code: {code}",
            )
        db.add(new_row)

    await db.flush()
    final = await db.execute(
        select(WorkspaceStandard).where(WorkspaceStandard.workspace_id == workspace_id)
    )
    return list(final.scalars().all())
