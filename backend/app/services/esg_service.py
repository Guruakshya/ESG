from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.standard import (
    Country,
    CountryFramework,
    Sector,
    Industry,
    ESRSTopic,
    IndustryESRSTopic,
    AutoSelectedStandard,
)
from app.schemas.standard import (
    CountryWithFrameworkResponse,
    SectorWithIndustriesResponse,
    ESRSTopicResponse,
    AutoSelectedStandardResponse,
    ApplicableStandardsResponse,
)


async def get_framework_by_country(db: AsyncSession, country_name: str) -> CountryWithFrameworkResponse | None:
    """User Story 1: Given a country name, return the mandatory national framework."""
    result = await db.execute(
        select(CountryFramework)
        .join(Country)
        .where(Country.name == country_name)
        .where(CountryFramework.is_active == True)
    )
    framework = result.scalar_one_or_none()
    if not framework:
        return None

    country_result = await db.execute(select(Country).where(Country.id == framework.country_id))
    country = country_result.scalar_one()

    return CountryWithFrameworkResponse(
        country=country.name,
        framework_name=framework.framework_name,
        full_name=framework.full_name,
        is_mandatory=framework.is_mandatory,
        is_active=framework.is_active,
    )


async def get_industries_by_sector(db: AsyncSession, sector_name: str) -> SectorWithIndustriesResponse | None:
    """User Story 2: Given a sector name, return only its industries."""
    result = await db.execute(
        select(Sector)
        .options(selectinload(Sector.industries))
        .where(Sector.name == sector_name)
    )
    sector = result.scalar_one_or_none()
    if not sector:
        return None

    return SectorWithIndustriesResponse(
        sector=sector.name,
        industries=[ind.name for ind in sorted(sector.industries, key=lambda i: i.name)],
    )


async def get_industries_by_sectors(db: AsyncSession, sector_names: list[str]) -> list[SectorWithIndustriesResponse]:
    """User Story 2 (batch): Given multiple sector names, return industries for each."""
    result = await db.execute(
        select(Sector)
        .options(selectinload(Sector.industries))
        .where(Sector.name.in_(sector_names))
    )
    sectors = result.scalars().all()

    return [
        SectorWithIndustriesResponse(
            sector=sector.name,
            industries=[ind.name for ind in sorted(sector.industries, key=lambda i: i.name)],
        )
        for sector in sectors
    ]


async def get_esrs_topics_for_industries(
    db: AsyncSession, industry_names: list[str]
) -> list[ESRSTopicResponse]:
    """Get ESRS topics applicable to the given industries."""
    result = await db.execute(
        select(ESRSTopic)
        .join(IndustryESRSTopic)
        .join(Industry)
        .where(Industry.name.in_(industry_names))
        .distinct()
        .order_by(ESRSTopic.code)
    )
    topics = result.scalars().all()

    return [
        ESRSTopicResponse(
            id=topic.id,
            code=topic.code,
            name=topic.name,
            category=topic.category,
        )
        for topic in topics
    ]


async def get_applicable_standards(
    db: AsyncSession,
    country_name: str,
    sector_names: list[str],
    industry_names: list[str],
) -> ApplicableStandardsResponse:
    """Combined endpoint: get national standard, auto-selected, and ESRS topics."""
    national = await get_framework_by_country(db, country_name)

    auto_result = await db.execute(select(AutoSelectedStandard))
    auto_standards = auto_result.scalars().all()

    esrs_topics = await get_esrs_topics_for_industries(db, industry_names)

    return ApplicableStandardsResponse(
        national_standard=national,
        auto_selected=[
            AutoSelectedStandardResponse(
                id=s.id, code=s.code, name=s.name, description=s.description
            )
            for s in auto_standards
        ],
        esrs_topics=esrs_topics,
    )
