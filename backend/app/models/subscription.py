import uuid
from sqlalchemy import String, Integer, Boolean, Float
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base


class SubscriptionPlan(Base):
    __tablename__ = "subscription_plans"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    price: Mapped[str] = mapped_column(String(50), nullable=False)
    period: Mapped[str] = mapped_column(String(20), nullable=False)
    max_workspaces: Mapped[str] = mapped_column(String(20), nullable=False)
    max_users: Mapped[str] = mapped_column(String(20), nullable=False)
    credits: Mapped[str] = mapped_column(String(50), nullable=False)
    storage: Mapped[str] = mapped_column(String(50), nullable=False)
    standards: Mapped[str] = mapped_column(String(100), nullable=False)
    mfa: Mapped[str] = mapped_column(String(50), nullable=False)
    sso: Mapped[bool] = mapped_column(Boolean, default=False)
    api_access: Mapped[bool] = mapped_column(Boolean, default=False)
    support: Mapped[str] = mapped_column(String(100), nullable=False)
    is_popular: Mapped[bool] = mapped_column(Boolean, default=False)
