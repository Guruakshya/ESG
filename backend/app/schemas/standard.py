from pydantic import BaseModel
from uuid import UUID


class CountryResponse(BaseModel):
    id: UUID
    name: str
    code: str | None = None

    model_config = {"from_attributes": True}


class CountryFrameworkResponse(BaseModel):
    id: UUID
    country_id: UUID
    country_name: str | None = None
    framework_name: str
    full_name: str | None = None
    is_mandatory: bool
    is_active: bool

    model_config = {"from_attributes": True}


class CountryWithFrameworkResponse(BaseModel):
    """Response for User Story 1: country + auto-selected framework."""
    country: str
    framework_name: str
    full_name: str | None = None
    is_mandatory: bool
    is_active: bool


class SectorResponse(BaseModel):
    id: UUID
    name: str
    display_order: int

    model_config = {"from_attributes": True}


class IndustryResponse(BaseModel):
    id: UUID
    name: str
    sector_id: UUID
    sector_name: str | None = None

    model_config = {"from_attributes": True}


class SectorWithIndustriesResponse(BaseModel):
    """Response for User Story 2: sector + filtered industries."""
    sector: str
    industries: list[str]


class ESRSTopicResponse(BaseModel):
    id: UUID
    code: str
    name: str
    category: str

    model_config = {"from_attributes": True}


class ESRSDisclosureResponse(BaseModel):
    id: UUID
    code: str
    title: str
    display_order: int

    model_config = {"from_attributes": True}


class ESRSTopicWithDisclosuresResponse(BaseModel):
    code: str
    name: str
    category: str
    disclosures: list[ESRSDisclosureResponse]


class AutoSelectedStandardResponse(BaseModel):
    id: UUID
    code: str
    name: str
    description: str | None = None

    model_config = {"from_attributes": True}


class ApplicableStandardsResponse(BaseModel):
    """Full response combining national standard, auto-selected, and ESRS topics."""
    national_standard: CountryWithFrameworkResponse | None = None
    auto_selected: list[AutoSelectedStandardResponse]
    esrs_topics: list[ESRSTopicResponse]
