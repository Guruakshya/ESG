from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class WorkspaceCreate(BaseModel):
    company_name: str
    country: str
    year: str
    sectors: list[str]
    industries: list[str]
    registration_number: str | None = None


class WorkspaceResponse(BaseModel):
    id: UUID
    name: str
    company: str
    country: str
    sectors: list[str]
    industries: list[str]
    year: str
    registration_number: str | None = None
    status: str
    stage: int
    documents_count: int
    flags_count: int
    remediations_count: int
    compliance_score: float | None = None
    created_at: datetime
    last_accessed: datetime

    model_config = {"from_attributes": True}


class WorkspaceUpdate(BaseModel):
    name: str | None = None
    status: str | None = None
    stage: int | None = None


class WorkspaceStandardResponse(BaseModel):
    id: UUID
    standard_code: str
    standard_name: str
    category: str
    is_auto_selected: bool
    is_locked: bool

    model_config = {"from_attributes": True}


class StandardsSelectionUpdate(BaseModel):
    """Codes the user wants active for this workspace (must include all locked standards)."""

    selected_codes: list[str]
