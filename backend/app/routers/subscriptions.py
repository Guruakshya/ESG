from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.subscription import SubscriptionPlan

router = APIRouter(prefix="/api/subscriptions", tags=["Subscriptions"])


@router.get("/plans")
async def list_plans(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SubscriptionPlan))
    plans = result.scalars().all()
    return [
        {
            "name": p.name,
            "price": p.price,
            "period": p.period,
            "workspaces": p.max_workspaces,
            "users": p.max_users,
            "credits": p.credits,
            "storage": p.storage,
            "standards": p.standards,
            "mfa": p.mfa,
            "sso": p.sso,
            "api": p.api_access,
            "support": p.support,
            "popular": p.is_popular,
        }
        for p in plans
    ]
