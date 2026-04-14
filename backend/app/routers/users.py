from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse, UserUpdate, OrganisationResponse, OrganisationUpdate
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/profile", response_model=UserResponse)
async def update_profile(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.job_title is not None:
        current_user.job_title = data.job_title
    if data.phone is not None:
        current_user.phone = data.phone
    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url

    db.add(current_user)
    await db.flush()
    await db.refresh(current_user)
    return current_user


@router.get("/team", response_model=list[UserResponse])
async def get_team_members(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.organisation_id:
        return []

    result = await db.execute(
        select(User).where(User.organisation_id == current_user.organisation_id)
    )
    return result.scalars().all()


@router.get("/organisation", response_model=OrganisationResponse)
async def get_organisation(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.organisation_id:
        raise HTTPException(status_code=404, detail="No organisation found")

    from app.models.user import Organisation
    result = await db.execute(
        select(Organisation).where(Organisation.id == current_user.organisation_id)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organisation not found")
    return org


@router.put("/organisation", response_model=OrganisationResponse)
async def update_organisation(
    data: OrganisationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not current_user.organisation_id:
        raise HTTPException(status_code=404, detail="No organisation found")

    from app.models.user import Organisation
    result = await db.execute(
        select(Organisation).where(Organisation.id == current_user.organisation_id)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organisation not found")

    if data.name is not None:
        org.name = data.name
    if data.country is not None:
        org.country = data.country
    if data.timezone is not None:
        org.timezone = data.timezone

    db.add(org)
    await db.flush()
    await db.refresh(org)
    return org
