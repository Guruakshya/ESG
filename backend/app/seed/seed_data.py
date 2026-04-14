"""
Seed script to populate the database with ESG reference data:
- EU countries and their national sustainability frameworks
- Business sectors and industries
- ESRS topics, disclosures, and industry-topic mappings
- Auto-selected standards
- Subscription plans
"""

import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import engine, AsyncSessionLocal, Base
from app.models.standard import (
    Country,
    CountryFramework,
    Sector,
    Industry,
    ESRSTopic,
    ESRSDisclosure,
    IndustryESRSTopic,
    AutoSelectedStandard,
)
from app.models.subscription import SubscriptionPlan


# ─── Country → National Framework mapping (User Story 1) ──────────────

COUNTRY_FRAMEWORKS = {
    "Austria": {
        "framework": "NaDiVeG",
        "full_name": "Sustainability and Diversity Improvement Act",
    },
    "Belgium": {
        "framework": "Belgian Companies & Associations Code",
        "full_name": "Belgian Code on Companies and Associations",
    },
    "Bulgaria": {
        "framework": "Bulgarian Commerce Act",
        "full_name": "Bulgarian Commerce Act (non-financial reporting)",
    },
    "Croatia": {
        "framework": "Croatian Accounting Act",
        "full_name": "Croatian Accounting Act (sustainability chapters)",
    },
    "Cyprus": {
        "framework": "Cyprus Companies Law",
        "full_name": "Cyprus Companies Law (ESG amendments)",
    },
    "Czech Republic": {
        "framework": "Czech Accounting Act",
        "full_name": "Czech Accounting Act (non-financial info)",
    },
    "Denmark": {
        "framework": "Danish Financial Statements Act",
        "full_name": "Danish Financial Statements Act (§99a–b)",
    },
    "Estonia": {
        "framework": "Estonian Accounting Act",
        "full_name": "Estonian Accounting Act (sustainability reporting)",
    },
    "Finland": {
        "framework": "Finnish Accounting Act",
        "full_name": "Finnish Accounting Act (Chapter 3a)",
    },
    "France": {
        "framework": "DPEF",
        "full_name": "Extra-Financial Performance Declaration (DPEF)",
    },
    "Germany": {
        "framework": "CSR-RUG",
        "full_name": "CSR Directive Implementation Act (CSR-RUG)",
    },
    "Greece": {
        "framework": "Greek Law 4403/2016",
        "full_name": "Greek Law 4403/2016",
    },
    "Hungary": {
        "framework": "Hungarian Accounting Act",
        "full_name": "Hungarian Accounting Act",
    },
    "Ireland": {
        "framework": "Irish Companies Act 2014",
        "full_name": "Irish Companies Act 2014",
    },
    "Italy": {
        "framework": "D.Lgs. 254/2016",
        "full_name": "Legislative Decree 254/2016",
    },
    "Latvia": {
        "framework": "Latvian Annual Reports Act",
        "full_name": "Latvian Annual Reports Act",
    },
    "Lithuania": {
        "framework": "Lithuanian Financial Reporting Law",
        "full_name": "Lithuanian Law on Financial Reporting",
    },
    "Luxembourg": {
        "framework": "Luxembourg Law of 23 July 2016",
        "full_name": "Luxembourg Law of 23 July 2016",
    },
    "Malta": {
        "framework": "Maltese Companies Act",
        "full_name": "Maltese Companies Act",
    },
    "Netherlands": {
        "framework": "Dutch Civil Code Book 2",
        "full_name": "Dutch Civil Code Book 2",
    },
    "Poland": {
        "framework": "Polish Accounting Act",
        "full_name": "Polish Accounting Act",
    },
    "Portugal": {
        "framework": "Portuguese Securities Code",
        "full_name": "Portuguese Securities Code",
    },
    "Romania": {
        "framework": "Romanian OMPF 1938/2016",
        "full_name": "Romanian OMPF 1938/2016",
    },
    "Slovakia": {
        "framework": "Slovak Accounting Act",
        "full_name": "Slovak Accounting Act",
    },
    "Slovenia": {
        "framework": "Slovenian Companies Act",
        "full_name": "Slovenian Companies Act",
    },
    "Spain": {
        "framework": "Spanish Law 11/2018",
        "full_name": "Spanish Law 11/2018",
    },
    "Sweden": {
        "framework": "Swedish Annual Accounts Act",
        "full_name": "Swedish Annual Accounts Act",
    },
}


# ─── Sector → Industry → ESRS mapping (User Story 2) ─────────────────

SECTOR_INDUSTRY_ESRS = {
    "Consumer Goods": {
        "Apparel, Accessories & Footwear": ["E1", "E5", "S1", "S2", "G1"],
        "Appliance Manufacturing": ["E1", "E5", "S1", "S2", "G1"],
        "Building Products & Furnishings": ["E1", "E2", "E5", "S1"],
        "E-Commerce": ["S4", "S1", "G1"],
        "Household & Personal Products": ["E1", "E2", "E5", "S1"],
        "Multiline & Specialty Retailers": ["S4", "S1", "G1"],
        "Toys & Sporting Goods": ["S1", "S2", "E5"],
    },
    "Extractives & Minerals Processing": {
        "Coal Operations": ["E1", "E2", "E3", "E4", "S1", "G1"],
        "Construction Materials": ["E1", "E2", "E5"],
        "Iron & Steel Producers": ["E1", "E2", "E3"],
        "Metals & Mining": ["E1", "E2", "E3", "E4"],
        "Oil & Gas – Exploration & Production": ["E1", "E2", "E3", "S1"],
        "Oil & Gas – Midstream": ["E1", "E2", "E3"],
        "Oil & Gas – Refining & Marketing": ["E1", "E2"],
        "Oil & Gas – Services": ["E1", "E2"],
    },
    "Financials": {
        "Asset Management & Custody": ["E1 (Financed)", "S1", "S4", "G1"],
        "Commercial Banks": ["E1 (Financed)", "S1", "G1"],
        "Consumer Finance": ["S1", "S4", "G1"],
        "Insurance": ["E1 (Financed)", "S1"],
        "Investment Banking & Brokerage": ["S1", "G1"],
        "Mortgage Finance": ["E1 (Financed)", "S1"],
        "Security & Commodity Exchanges": ["G1"],
    },
    "Food & Beverage": {
        "Agricultural Products": ["E1", "E2", "E3", "E5", "S1", "S2"],
        "Alcoholic Beverages": ["E1", "E2", "S1"],
        "Food Retailers & Distributors": ["S4", "E1"],
        "Meat, Poultry & Dairy": ["E1", "E2", "E3", "S1"],
        "Non-Alcoholic Beverages": ["E1", "E3"],
        "Processed Foods": ["E1", "E2"],
        "Restaurants": ["S1", "S4"],
        "Tobacco": ["S1", "G1"],
    },
    "Health Care": {
        "Biotechnology & Pharmaceuticals": ["G1", "S3", "S4", "E2"],
        "Drug Retailers": ["S4", "S1"],
        "Health Care Delivery": ["S3", "S1"],
        "Health Care Distributors": ["S1"],
        "Managed Care": ["S4"],
        "Medical Equipment & Supplies": ["E2", "S3"],
    },
    "Infrastructure": {
        "Electric Utilities & Power Generators": ["E1", "E3", "E1-7", "S3"],
        "Engineering & Construction": ["E1", "E2"],
        "Gas Utilities & Distributors": ["E1", "E3"],
        "Home Builders": ["E1", "E2"],
        "Real Estate": ["E1", "E5"],
        "Real Estate Services": ["S1"],
        "Waste Management": ["E2", "E3"],
        "Water Utilities & Services": ["E3"],
    },
    "Renewable Resources & Alternative Energy": {
        "Biofuels": ["E1", "E4", "S3"],
        "Forestry Management": ["E4", "E5"],
        "Fuel Cells & Industrial Batteries": ["E1"],
        "Pulp & Paper Products": ["E3", "E5"],
        "Solar Technology & Developers": ["E1"],
        "Wind Technology & Developers": ["E1"],
    },
    "Resource Transformation": {
        "Aerospace & Defense": ["E2", "E1", "E5", "S2", "G1"],
        "Chemicals": ["E1", "E2", "E3"],
        "Containers & Packaging": ["E5"],
        "Electrical & Electronic Equipment": ["E1"],
        "Industrial Machinery & Goods": ["E1"],
    },
    "Services": {
        "Advertising & Marketing": ["S4", "S1", "E1", "G1"],
        "Casinos & Gaming": ["S1", "G1"],
        "Education": ["S3"],
        "Hotels & Lodging": ["E1", "E3"],
        "Leisure Facilities": ["S1"],
        "Media & Entertainment": ["S4"],
        "Professional & Commercial Services": ["S1"],
    },
    "Technology & Communications": {
        "Electronic Manufacturing Services": ["S4", "E1", "S2", "S1"],
        "Hardware": ["E1"],
        "Internet Media & Services": ["S4"],
        "Semiconductors": ["E1", "E2"],
        "Software & IT Services": ["S4"],
        "Telecommunication Services": ["E1"],
    },
    "Transportation": {
        "Air Freight & Logistics": ["E1", "E2", "S1"],
        "Airlines": ["E1", "E2"],
        "Auto Parts": ["E1"],
        "Automobiles": ["E1"],
        "Car Rental & Leasing": ["E1"],
        "Cruise Lines": ["E1", "E3"],
        "Marine Transportation": ["E1"],
        "Rail Transportation": ["E1"],
        "Road Transportation": ["E1"],
    },
}


# ─── ESRS Topics and Disclosures ─────────────────────────────────────

ESRS_TOPICS_DATA = {
    "E1": {"name": "Climate change", "category": "Environmental"},
    "E2": {"name": "Pollution", "category": "Environmental"},
    "E3": {"name": "Water & marine resources", "category": "Environmental"},
    "E4": {"name": "Biodiversity", "category": "Environmental"},
    "E5": {"name": "Circular economy", "category": "Environmental"},
    "S1": {"name": "Own workforce", "category": "Social"},
    "S2": {"name": "Workers in value chain", "category": "Social"},
    "S3": {"name": "Affected communities", "category": "Social"},
    "S4": {"name": "Consumers & end-users", "category": "Social"},
    "G1": {"name": "Business conduct", "category": "Governance"},
    "E1 (Financed)": {"name": "Climate change (Financed emissions)", "category": "Environmental"},
    "E1-7": {"name": "GHG intensity", "category": "Environmental"},
}

ESRS_DISCLOSURES_DATA = {
    "E1": [
        ("E1-1", "Transition plan for climate mitigation"),
        ("E1-2", "Policies related to climate change"),
        ("E1-3", "Actions and resources for climate mitigation"),
        ("E1-4", "Climate targets"),
        ("E1-5", "Energy consumption"),
        ("E1-6", "Gross Scope 1, 2, 3 GHG emissions"),
        ("E1-7", "GHG intensity"),
        ("E1-8", "Internal carbon pricing"),
        ("E1-9", "Expected financial effects of climate risks"),
    ],
    "E2": [
        ("E2-1", "Pollution policies"),
        ("E2-2", "Actions and resources"),
        ("E2-3", "Pollution targets"),
        ("E2-4", "Pollution to air, water, soil"),
        ("E2-5", "Substances of concern"),
    ],
    "E3": [
        ("E3-1", "Water policies"),
        ("E3-2", "Water management actions"),
        ("E3-3", "Water targets"),
        ("E3-4", "Water withdrawal"),
        ("E3-5", "Water consumption"),
    ],
    "E4": [
        ("E4-1", "Biodiversity policies"),
        ("E4-2", "Biodiversity actions"),
        ("E4-3", "Biodiversity targets"),
        ("E4-4", "Sites near protected areas"),
        ("E4-5", "Biodiversity impacts"),
    ],
    "E5": [
        ("E5-1", "Resource use policies"),
        ("E5-2", "Circular economy actions"),
        ("E5-3", "Resource inflows"),
        ("E5-4", "Resource outflows"),
        ("E5-5", "Waste generation"),
    ],
    "S1": [
        ("S1-1", "Workforce policies"),
        ("S1-2", "Workforce engagement"),
        ("S1-3", "Workforce actions"),
        ("S1-4", "Workforce targets"),
        ("S1-5", "Workforce characteristics"),
        ("S1-6", "Collective bargaining coverage"),
        ("S1-7", "Diversity metrics"),
        ("S1-8", "Wage metrics"),
        ("S1-9", "Health and safety"),
    ],
    "S2": [
        ("S2-1", "Supplier labour policies"),
        ("S2-2", "Supplier engagement"),
        ("S2-3", "Risk mitigation actions"),
        ("S2-4", "Supplier labour violations"),
    ],
    "S3": [
        ("S3-1", "Community engagement policies"),
        ("S3-2", "Community risk management"),
        ("S3-3", "Impact mitigation"),
    ],
    "S4": [
        ("S4-1", "Product safety policies"),
        ("S4-2", "Consumer engagement"),
        ("S4-3", "Product incidents"),
    ],
    "G1": [
        ("G1-1", "Business ethics policies"),
        ("G1-2", "Anti-corruption programs"),
        ("G1-3", "Whistleblower mechanisms"),
        ("G1-4", "Political lobbying"),
        ("G1-5", "Anti-competitive behaviour"),
        ("G1-6", "Payment practices"),
    ],
}

AUTO_SELECTED = [
    ("csrd", "CSRD", "Corporate Sustainability Reporting Directive"),
    ("esrs-1", "ESRS 1", "General Requirements"),
    ("esrs-2", "ESRS 2", "General Disclosures"),
    ("eu-taxonomy", "EU Taxonomy", "EU Taxonomy Regulation"),
]

SUBSCRIPTION_PLANS = [
    {
        "name": "Starter",
        "price": "€199",
        "period": "mo",
        "max_workspaces": "5",
        "max_users": "3",
        "credits": "50 analyses",
        "storage": "10 GB",
        "standards": "Core EU",
        "mfa": "Optional",
        "sso": False,
        "api_access": False,
        "support": "Email",
        "is_popular": False,
    },
    {
        "name": "Professional",
        "price": "€499",
        "period": "mo",
        "max_workspaces": "20",
        "max_users": "10",
        "credits": "200 analyses",
        "storage": "50 GB",
        "standards": "All EU + GRI/SASB",
        "mfa": "Optional",
        "sso": False,
        "api_access": True,
        "support": "Email + Chat",
        "is_popular": True,
    },
    {
        "name": "Enterprise",
        "price": "€1,299",
        "period": "mo",
        "max_workspaces": "50",
        "max_users": "30",
        "credits": "500 analyses",
        "storage": "200 GB",
        "standards": "All + Custom",
        "mfa": "Mandatory",
        "sso": True,
        "api_access": True,
        "support": "Dedicated CSM",
        "is_popular": False,
    },
    {
        "name": "Custom",
        "price": "Contact",
        "period": "Sales",
        "max_workspaces": "Unlimited",
        "max_users": "Unlimited",
        "credits": "Unlimited",
        "storage": "Unlimited",
        "standards": "All + Custom",
        "mfa": "Mandatory",
        "sso": True,
        "api_access": True,
        "support": "Dedicated CSM",
        "is_popular": False,
    },
]


async def seed_database():
    """Populate the database with all ESG reference data."""
    async with AsyncSessionLocal() as session:
        # Check if already seeded
        result = await session.execute(select(Country).limit(1))
        if result.scalar_one_or_none():
            print("Database already seeded. Skipping.")
            return

        print("Seeding database...")

        # 1. Countries + Frameworks
        country_objects = {}
        for country_name, fw_data in COUNTRY_FRAMEWORKS.items():
            country = Country(name=country_name)
            session.add(country)
            await session.flush()
            country_objects[country_name] = country

            framework = CountryFramework(
                country_id=country.id,
                framework_name=fw_data["framework"],
                full_name=fw_data["full_name"],
                is_mandatory=True,
                is_active=True,
            )
            session.add(framework)

        print(f"  ✓ {len(COUNTRY_FRAMEWORKS)} countries with frameworks")

        # 2. ESRS Topics + Disclosures
        topic_objects = {}
        for code, data in ESRS_TOPICS_DATA.items():
            topic = ESRSTopic(code=code, name=data["name"], category=data["category"])
            session.add(topic)
            await session.flush()
            topic_objects[code] = topic

            if code in ESRS_DISCLOSURES_DATA:
                for order, (disc_code, disc_title) in enumerate(ESRS_DISCLOSURES_DATA[code]):
                    disclosure = ESRSDisclosure(
                        topic_id=topic.id,
                        code=disc_code,
                        title=disc_title,
                        display_order=order,
                    )
                    session.add(disclosure)

        print(f"  ✓ {len(ESRS_TOPICS_DATA)} ESRS topics with disclosures")

        # 3. Sectors + Industries + ESRS mappings
        industry_count = 0
        for order, (sector_name, industries) in enumerate(SECTOR_INDUSTRY_ESRS.items()):
            sector = Sector(name=sector_name, display_order=order)
            session.add(sector)
            await session.flush()

            for industry_name, esrs_codes in industries.items():
                industry = Industry(name=industry_name, sector_id=sector.id)
                session.add(industry)
                await session.flush()
                industry_count += 1

                for esrs_code in esrs_codes:
                    if esrs_code in topic_objects:
                        link = IndustryESRSTopic(
                            industry_id=industry.id,
                            esrs_topic_id=topic_objects[esrs_code].id,
                        )
                        session.add(link)

        print(f"  ✓ {len(SECTOR_INDUSTRY_ESRS)} sectors, {industry_count} industries")

        # 4. Auto-selected standards
        for code, name, description in AUTO_SELECTED:
            std = AutoSelectedStandard(code=code, name=name, description=description)
            session.add(std)

        print(f"  ✓ {len(AUTO_SELECTED)} auto-selected standards")

        # 5. Subscription plans
        for plan_data in SUBSCRIPTION_PLANS:
            plan = SubscriptionPlan(**plan_data)
            session.add(plan)

        print(f"  ✓ {len(SUBSCRIPTION_PLANS)} subscription plans")

        await session.commit()
        print("Database seeded successfully!")


async def reset_and_seed():
    """Drop all tables, recreate, and seed."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    await seed_database()


if __name__ == "__main__":
    asyncio.run(reset_and_seed())
