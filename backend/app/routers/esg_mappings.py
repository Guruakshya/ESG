"""
ESG Mapping endpoints — implements User Story 1 (Country→Framework)
and User Story 2 (Sector→Industries).
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.standard import (
    Country,
    CountryFramework,
    Sector,
    Industry,
    ESRSTopic,
    ESRSDisclosure,
    AutoSelectedStandard,
)
from app.schemas.standard import (
    CountryResponse,
    CountryWithFrameworkResponse,
    SectorResponse,
    SectorWithIndustriesResponse,
    ESRSTopicResponse,
    ESRSTopicWithDisclosuresResponse,
    ESRSDisclosureResponse,
    AutoSelectedStandardResponse,
    ApplicableStandardsResponse,
)
from app.services.esg_service import (
    get_framework_by_country,
    get_industries_by_sector,
    get_industries_by_sectors,
    get_esrs_topics_for_industries,
    get_applicable_standards,
)

router = APIRouter(prefix="/api/esg", tags=["ESG Mappings"])


# ─── User Story 1: Country → Framework ────────────────────────────────

@router.get("/countries", response_model=list[CountryResponse])
async def list_countries(db: AsyncSession = Depends(get_db)):
    """List all EU countries available for selection."""
    result = await db.execute(select(Country).order_by(Country.name))
    return result.scalars().all()


@router.get("/countries/{country_name}/framework", response_model=CountryWithFrameworkResponse)
async def get_country_framework(country_name: str, db: AsyncSession = Depends(get_db)):
    """
    USER STORY 1: Get the national sustainability framework for a country.

    When a user selects a country, this endpoint returns the corresponding
    mandatory national framework. The framework is auto-populated, active,
    and cannot be deselected if mandatory.
    """
    framework = await get_framework_by_country(db, country_name)
    if not framework:
        raise HTTPException(
            status_code=404,
            detail=f"No framework found for country: {country_name}",
        )
    return framework


# ─── User Story 2: Sector → Industries ────────────────────────────────

@router.get("/sectors", response_model=list[SectorResponse])
async def list_sectors(db: AsyncSession = Depends(get_db)):
    """List all available business sectors."""
    result = await db.execute(select(Sector).order_by(Sector.display_order, Sector.name))
    return result.scalars().all()


@router.get("/sectors/{sector_name}/industries", response_model=SectorWithIndustriesResponse)
async def get_sector_industries(sector_name: str, db: AsyncSession = Depends(get_db)):
    """
    USER STORY 2: Get industries belonging to a specific sector.

    When a user selects a sector, this endpoint returns only the industries
    associated with that sector. Industries from other sectors are excluded.
    If the sector changes, the frontend calls this again to refresh.
    """
    result = await get_industries_by_sector(db, sector_name)
    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"Sector not found: {sector_name}",
        )
    return result


@router.post("/sectors/industries", response_model=list[SectorWithIndustriesResponse])
async def get_industries_for_multiple_sectors(
    sector_names: list[str],
    db: AsyncSession = Depends(get_db),
):
    """
    USER STORY 2 (batch): Get industries for multiple selected sectors at once.
    Useful when user has selected multiple sectors.
    """
    return await get_industries_by_sectors(db, sector_names)


# ─── ESRS Topics & Disclosures ────────────────────────────────────────

@router.get("/esrs-topics", response_model=list[ESRSTopicResponse])
async def list_esrs_topics(db: AsyncSession = Depends(get_db)):
    """List all ESRS topics (E1–E5, S1–S4, G1)."""
    result = await db.execute(select(ESRSTopic).order_by(ESRSTopic.code))
    return result.scalars().all()


@router.get("/esrs-topics/{topic_code}", response_model=ESRSTopicWithDisclosuresResponse)
async def get_esrs_topic_detail(topic_code: str, db: AsyncSession = Depends(get_db)):
    """Get an ESRS topic with all its disclosure requirements."""
    result = await db.execute(
        select(ESRSTopic)
        .options(selectinload(ESRSTopic.disclosures))
        .where(ESRSTopic.code == topic_code)
    )
    topic = result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail=f"ESRS topic not found: {topic_code}")

    return ESRSTopicWithDisclosuresResponse(
        code=topic.code,
        name=topic.name,
        category=topic.category,
        disclosures=[
            ESRSDisclosureResponse(
                id=d.id, code=d.code, title=d.title, display_order=d.display_order
            )
            for d in sorted(topic.disclosures, key=lambda d: d.display_order)
        ],
    )


@router.post("/esrs-topics/by-industries", response_model=list[ESRSTopicResponse])
async def get_esrs_topics_by_industries(
    industry_names: list[str],
    db: AsyncSession = Depends(get_db),
):
    """Get ESRS topics applicable to selected industries."""
    return await get_esrs_topics_for_industries(db, industry_names)


# ─── Auto-Selected Standards ──────────────────────────────────────────

@router.get("/auto-selected-standards", response_model=list[AutoSelectedStandardResponse])
async def list_auto_selected_standards(db: AsyncSession = Depends(get_db)):
    """List standards that are always auto-selected (CSRD, ESRS 1, ESRS 2, EU Taxonomy)."""
    result = await db.execute(select(AutoSelectedStandard))
    return result.scalars().all()


# ─── Combined: Applicable Standards ──────────────────────────────────

@router.post("/applicable-standards", response_model=ApplicableStandardsResponse)
async def get_all_applicable_standards(
    country: str = Query(...),
    sectors: list[str] = Query(...),
    industries: list[str] = Query(...),
    db: AsyncSession = Depends(get_db),
):
    """
    Combined endpoint: returns national standard, auto-selected standards,
    and ESRS topics based on country + sectors + industries.
    Used by the CreateWorkspace and StandardsSelection pages.
    """
    return await get_applicable_standards(db, country, sectors, industries)
