import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Float, ForeignKey, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from app.database import Base
import enum


class WorkspaceStatus(str, enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class Workspace(Base):
    __tablename__ = "workspaces"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    company: Mapped[str] = mapped_column(String(255), nullable=False)
    country: Mapped[str] = mapped_column(String(100), nullable=False)
    sectors: Mapped[list[str]] = mapped_column(ARRAY(String), nullable=False, default=[])
    industries: Mapped[list[str]] = mapped_column(ARRAY(String), nullable=False, default=[])
    year: Mapped[str] = mapped_column(String(4), nullable=False)
    registration_number: Mapped[str | None] = mapped_column(String(100))
    status: Mapped[WorkspaceStatus] = mapped_column(SAEnum(WorkspaceStatus), default=WorkspaceStatus.ACTIVE)
    stage: Mapped[int] = mapped_column(Integer, default=1)
    documents_count: Mapped[int] = mapped_column(Integer, default=0)
    flags_count: Mapped[int] = mapped_column(Integer, default=0)
    remediations_count: Mapped[int] = mapped_column(Integer, default=0)
    compliance_score: Mapped[float | None] = mapped_column(Float)
    organisation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("organisations.id"), nullable=False
    )
    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    last_accessed: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    organisation: Mapped["Organisation"] = relationship(back_populates="workspaces")
    documents: Mapped[list["Document"]] = relationship(back_populates="workspace", cascade="all, delete-orphan")
    flags: Mapped[list["Flag"]] = relationship(back_populates="workspace", cascade="all, delete-orphan")
    selected_standards: Mapped[list["WorkspaceStandard"]] = relationship(
        back_populates="workspace", cascade="all, delete-orphan"
    )


class WorkspaceStandard(Base):
    """Standards selected for a workspace (auto-selected or user-selected)."""
    __tablename__ = "workspace_standards"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False
    )
    standard_code: Mapped[str] = mapped_column(String(50), nullable=False)
    standard_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    is_auto_selected: Mapped[bool] = mapped_column(default=False)
    is_locked: Mapped[bool] = mapped_column(default=False)

    workspace: Mapped["Workspace"] = relationship(back_populates="selected_standards")


from app.models.user import Organisation  # noqa: E402, F811
from app.models.document import Document  # noqa: E402
from app.models.flag import Flag  # noqa: E402
