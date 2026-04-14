import uuid
from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base
import enum


class RemediationStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class Remediation(Base):
    __tablename__ = "remediations"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    flag_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("flags.id", ondelete="CASCADE"), nullable=False
    )
    original_text: Mapped[str] = mapped_column(String(5000), nullable=False)
    suggested_text: Mapped[str] = mapped_column(String(10000), nullable=False)
    status: Mapped[RemediationStatus] = mapped_column(
        SAEnum(RemediationStatus), default=RemediationStatus.PENDING
    )
    approved_by: Mapped[str | None] = mapped_column(String(255))
    approved_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    flag: Mapped["Flag"] = relationship(back_populates="remediations")


from app.models.flag import Flag  # noqa: E402, F811
