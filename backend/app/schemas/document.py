from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class DocumentResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    file_type: str
    size: int
    pages: int
    status: str
    upload_date: datetime

    model_config = {"from_attributes": True}


class DocumentUpdate(BaseModel):
    status: str | None = None
    pages: int | None = None
