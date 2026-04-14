from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class FlagResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    document_id: UUID
    standard_code: str
    severity: str
    title: str
    description: str
    location: str | None = None
    page_number: int | None = None
    confidence: float
    status: str
    suggested_fix: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class FlagUpdate(BaseModel):
    status: str | None = None
    suggested_fix: str | None = None


class RemediationResponse(BaseModel):
    id: UUID
    flag_id: UUID
    original_text: str
    suggested_text: str
    status: str
    approved_by: str | None = None
    approved_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class RemediationCreate(BaseModel):
    flag_id: UUID
    original_text: str
    suggested_text: str


class RemediationUpdate(BaseModel):
    suggested_text: str | None = None
    status: str | None = None
    approved_by: str | None = None
