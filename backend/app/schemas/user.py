from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime


class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    confirm_password: str
    firm_name: str
    job_title: str | None = None
    country: str | None = None
    phone: str | None = None
    plan: str | None = "Starter"


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    job_title: str | None = None
    phone: str | None = None
    role: str
    mfa_enabled: bool
    is_active: bool
    is_verified: bool
    avatar_url: str | None = None
    organisation_id: UUID | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: str | None = None
    job_title: str | None = None
    phone: str | None = None
    avatar_url: str | None = None


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordReset(BaseModel):
    token: str
    new_password: str
    confirm_password: str


class MFAVerify(BaseModel):
    code: str
    method: str = "app"


class OrganisationResponse(BaseModel):
    id: UUID
    name: str
    country: str | None = None
    timezone: str | None = None

    model_config = {"from_attributes": True}


class OrganisationUpdate(BaseModel):
    name: str | None = None
    country: str | None = None
    timezone: str | None = None
