import uuid
from sqlalchemy import String, Boolean, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base


class Country(Base):
    """EU countries with their national ESG frameworks."""
    __tablename__ = "countries"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    code: Mapped[str | None] = mapped_column(String(3))

    frameworks: Mapped[list["CountryFramework"]] = relationship(
        back_populates="country", cascade="all, delete-orphan"
    )


class CountryFramework(Base):
    """National sustainability frameworks mapped to countries (User Story 1)."""
    __tablename__ = "country_frameworks"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    country_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("countries.id", ondelete="CASCADE"), nullable=False
    )
    framework_name: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str | None] = mapped_column(String(500))
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    country: Mapped["Country"] = relationship(back_populates="frameworks")


class Sector(Base):
    """Business sectors (User Story 2)."""
    __tablename__ = "sectors"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    industries: Mapped[list["Industry"]] = relationship(
        back_populates="sector", cascade="all, delete-orphan"
    )


class Industry(Base):
    """Industries belonging to sectors (User Story 2)."""
    __tablename__ = "industries"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sector_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sectors.id", ondelete="CASCADE"), nullable=False
    )

    sector: Mapped["Sector"] = relationship(back_populates="industries")
    esrs_topics: Mapped[list["IndustryESRSTopic"]] = relationship(
        back_populates="industry", cascade="all, delete-orphan"
    )


class ESRSTopic(Base):
    """ESRS reporting topics (E1–E5, S1–S4, G1)."""
    __tablename__ = "esrs_topics"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)

    disclosures: Mapped[list["ESRSDisclosure"]] = relationship(
        back_populates="topic", cascade="all, delete-orphan"
    )
    industry_links: Mapped[list["IndustryESRSTopic"]] = relationship(back_populates="esrs_topic")


class ESRSDisclosure(Base):
    """Disclosure requirements under each ESRS topic."""
    __tablename__ = "esrs_disclosures"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    topic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("esrs_topics.id", ondelete="CASCADE"), nullable=False
    )
    code: Mapped[str] = mapped_column(String(20), nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    topic: Mapped["ESRSTopic"] = relationship(back_populates="disclosures")


class IndustryESRSTopic(Base):
    """Many-to-many: which ESRS topics apply to which industries."""
    __tablename__ = "industry_esrs_topics"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    industry_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("industries.id", ondelete="CASCADE"), nullable=False
    )
    esrs_topic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("esrs_topics.id", ondelete="CASCADE"), nullable=False
    )

    industry: Mapped["Industry"] = relationship(back_populates="esrs_topics")
    esrs_topic: Mapped["ESRSTopic"] = relationship(back_populates="industry_links")


class AutoSelectedStandard(Base):
    """Standards automatically included for all workspaces (CSRD, ESRS 1, ESRS 2, EU Taxonomy)."""
    __tablename__ = "auto_selected_standards"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(String(500))
