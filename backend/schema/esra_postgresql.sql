-- ESRA / ESG SaaS — PostgreSQL DDL (portable copy for another database)
-- Matches SQLAlchemy models in app/models/*.py (public schema).
--
-- Usage:
--   psql -U postgres -d your_database -f esra_postgresql.sql
--
-- Requires PostgreSQL 13+ (uses gen_random_uuid()). For PG 12: replace with uuid_generate_v4()
-- after CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
--
-- Optional: isolate in a schema (like dev_iat in your other project):
--   CREATE SCHEMA IF NOT EXISTS esra;
--   SET search_path TO esra, public;
-- Then add schema to each table name below, or use ALTER TABLE SET SCHEMA.

BEGIN;

-- Enum types (names align with SQLAlchemy defaults: Python enum class names)
CREATE TYPE "UserRole" AS ENUM (
    'Admin',
    'Auditor',
    'Analyst',
    'Viewer',
    'Ext. Reviewer'
);

CREATE TYPE "WorkspaceStatus" AS ENUM (
    'active',
    'completed',
    'archived'
);

CREATE TYPE "DocumentStatus" AS ENUM (
    'uploaded',
    'processing',
    'analyzed',
    'completed'
);

CREATE TYPE "FlagSeverity" AS ENUM (
    'critical',
    'high',
    'medium',
    'low'
);

CREATE TYPE "FlagStatus" AS ENUM (
    'pending',
    'accepted',
    'rejected',
    'remediated'
);

CREATE TYPE "RemediationStatus" AS ENUM (
    'pending',
    'approved',
    'rejected'
);

-- ─── Core tenant / auth ─────────────────────────────────────────────

CREATE TABLE organisations (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    country VARCHAR(100),
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP WITHOUT TIME ZONE,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (id)
);

CREATE TABLE users (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(255),
    phone VARCHAR(50),
    role "UserRole" NOT NULL DEFAULT 'Viewer',
    mfa_enabled BOOLEAN NOT NULL DEFAULT false,
    mfa_secret VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    avatar_url VARCHAR(500),
    organisation_id UUID,
    created_at TIMESTAMP WITHOUT TIME ZONE,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT fk_users_organisation_id FOREIGN KEY (organisation_id)
        REFERENCES organisations (id)
);

CREATE UNIQUE INDEX ix_users_email ON users (email);

-- ─── Reference data (ESG taxonomy) ───────────────────────────────────

CREATE TABLE countries (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(3),
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_countries_name ON countries (name);

CREATE TABLE country_frameworks (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    country_id UUID NOT NULL,
    framework_name VARCHAR(255) NOT NULL,
    full_name VARCHAR(500),
    is_mandatory BOOLEAN NOT NULL DEFAULT true,
    is_active BOOLEAN NOT NULL DEFAULT true,
    PRIMARY KEY (id),
    CONSTRAINT fk_country_frameworks_country_id FOREIGN KEY (country_id)
        REFERENCES countries (id) ON DELETE CASCADE
);

CREATE TABLE sectors (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_sectors_name ON sectors (name);

CREATE TABLE industries (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    sector_id UUID NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_industries_sector_id FOREIGN KEY (sector_id)
        REFERENCES sectors (id) ON DELETE CASCADE
);

CREATE INDEX ix_industries_name ON industries (name);

CREATE TABLE esrs_topics (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_esrs_topics_code ON esrs_topics (code);

CREATE TABLE esrs_disclosures (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    topic_id UUID NOT NULL,
    code VARCHAR(20) NOT NULL,
    title VARCHAR(500) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    CONSTRAINT fk_esrs_disclosures_topic_id FOREIGN KEY (topic_id)
        REFERENCES esrs_topics (id) ON DELETE CASCADE
);

CREATE TABLE industry_esrs_topics (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    industry_id UUID NOT NULL,
    esrs_topic_id UUID NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_industry_esrs_topics_industry_id FOREIGN KEY (industry_id)
        REFERENCES industries (id) ON DELETE CASCADE,
    CONSTRAINT fk_industry_esrs_topics_esrs_topic_id FOREIGN KEY (esrs_topic_id)
        REFERENCES esrs_topics (id) ON DELETE CASCADE
);

CREATE TABLE auto_selected_standards (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    PRIMARY KEY (id),
    CONSTRAINT uq_auto_selected_standards_code UNIQUE (code)
);

CREATE TABLE subscription_plans (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    price VARCHAR(50) NOT NULL,
    period VARCHAR(20) NOT NULL,
    max_workspaces VARCHAR(20) NOT NULL,
    max_users VARCHAR(20) NOT NULL,
    credits VARCHAR(50) NOT NULL,
    storage VARCHAR(50) NOT NULL,
    standards VARCHAR(100) NOT NULL,
    mfa VARCHAR(50) NOT NULL,
    sso BOOLEAN NOT NULL DEFAULT false,
    api_access BOOLEAN NOT NULL DEFAULT false,
    support VARCHAR(100) NOT NULL,
    is_popular BOOLEAN NOT NULL DEFAULT false,
    PRIMARY KEY (id),
    CONSTRAINT uq_subscription_plans_name UNIQUE (name)
);

-- ─── Workspaces & content ────────────────────────────────────────────

CREATE TABLE workspaces (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    sectors VARCHAR[] NOT NULL DEFAULT ARRAY[]::VARCHAR[],
    industries VARCHAR[] NOT NULL DEFAULT ARRAY[]::VARCHAR[],
    year VARCHAR(4) NOT NULL,
    registration_number VARCHAR(100),
    status "WorkspaceStatus" NOT NULL DEFAULT 'active',
    stage INTEGER NOT NULL DEFAULT 1,
    documents_count INTEGER NOT NULL DEFAULT 0,
    flags_count INTEGER NOT NULL DEFAULT 0,
    remediations_count INTEGER NOT NULL DEFAULT 0,
    compliance_score DOUBLE PRECISION,
    organisation_id UUID NOT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE,
    last_accessed TIMESTAMP WITHOUT TIME ZONE,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT fk_workspaces_organisation_id FOREIGN KEY (organisation_id)
        REFERENCES organisations (id),
    CONSTRAINT fk_workspaces_created_by FOREIGN KEY (created_by)
        REFERENCES users (id)
);

CREATE TABLE workspace_standards (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL,
    standard_code VARCHAR(50) NOT NULL,
    standard_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    is_auto_selected BOOLEAN NOT NULL DEFAULT false,
    is_locked BOOLEAN NOT NULL DEFAULT false,
    PRIMARY KEY (id),
    CONSTRAINT fk_workspace_standards_workspace_id FOREIGN KEY (workspace_id)
        REFERENCES workspaces (id) ON DELETE CASCADE
);

CREATE TABLE documents (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL,
    name VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    size BIGINT NOT NULL,
    pages INTEGER NOT NULL DEFAULT 0,
    status "DocumentStatus" NOT NULL DEFAULT 'uploaded',
    storage_path VARCHAR(1000),
    upload_date TIMESTAMP WITHOUT TIME ZONE,
    uploaded_by UUID,
    PRIMARY KEY (id),
    CONSTRAINT fk_documents_workspace_id FOREIGN KEY (workspace_id)
        REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_documents_uploaded_by FOREIGN KEY (uploaded_by)
        REFERENCES users (id)
);

CREATE TABLE flags (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL,
    document_id UUID NOT NULL,
    standard_code VARCHAR(50) NOT NULL,
    severity "FlagSeverity" NOT NULL,
    title VARCHAR(500) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    location VARCHAR(500),
    page_number INTEGER,
    confidence DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    status "FlagStatus" NOT NULL DEFAULT 'pending',
    suggested_fix VARCHAR(5000),
    created_at TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT fk_flags_workspace_id FOREIGN KEY (workspace_id)
        REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_flags_document_id FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE
);

CREATE TABLE remediations (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    flag_id UUID NOT NULL,
    original_text VARCHAR(5000) NOT NULL,
    suggested_text VARCHAR(10000) NOT NULL,
    status "RemediationStatus" NOT NULL DEFAULT 'pending',
    approved_by VARCHAR(255),
    approved_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT fk_remediations_flag_id FOREIGN KEY (flag_id)
        REFERENCES flags (id) ON DELETE CASCADE
);

COMMIT;
