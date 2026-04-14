# ESRA Backend — ESG Sustainability Reporting & Analysis API

FastAPI backend for the ESRA platform, providing APIs for ESG compliance workspace management, document analysis, standards selection, and remediation tracking.

## Prerequisites

- **Python 3.11+**
- **PostgreSQL 15+** running locally or in Docker

## Quick Start

### 1. Create and activate a virtual environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Set up PostgreSQL

Create the database:

```sql
CREATE DATABASE esra_db;
```

Or via command line:

```bash
createdb esra_db
```

### 4. Configure environment

Edit `.env` with your database credentials:

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/esra_db
SECRET_KEY=your-secure-secret-key
```

### 5. Run the server

```bash
uvicorn app.main:app --reload --port 8000
```

The server will:
- Create all database tables automatically on first startup
- Seed the database with ESG reference data (countries, frameworks, sectors, industries, ESRS topics)

### 6. View API docs

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Database Schema

### Core Tables

| Table | Description |
|-------|-------------|
| `users` | User accounts with roles (Admin, Auditor, Analyst, Viewer) |
| `organisations` | Multi-tenant organisations |
| `workspaces` | Per-company ESG assessment workspaces |
| `documents` | Uploaded PDF documents for analysis |
| `flags` | Compliance issues found during AI analysis |
| `remediations` | Suggested fixes for flags |
| `workspace_standards` | Standards selected per workspace |

### ESG Reference Tables

| Table | Description |
|-------|-------------|
| `countries` | EU member states |
| `country_frameworks` | National sustainability frameworks per country |
| `sectors` | Business sectors (11 sectors) |
| `industries` | Industries within each sector (80+ industries) |
| `esrs_topics` | ESRS reporting topics (E1–E5, S1–S4, G1) |
| `esrs_disclosures` | Disclosure requirements per ESRS topic |
| `industry_esrs_topics` | Which ESRS topics apply to which industries |
| `auto_selected_standards` | Standards auto-included in every workspace |
| `subscription_plans` | Available subscription tiers |

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user + organisation |
| POST | `/api/auth/login` | Login and receive JWT tokens |
| GET | `/api/auth/me` | Get current user profile |

### ESG Mappings (User Stories 1 & 2)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/esg/countries` | List all EU countries |
| GET | `/api/esg/countries/{name}/framework` | **US1:** Get national framework for a country |
| GET | `/api/esg/sectors` | List all business sectors |
| GET | `/api/esg/sectors/{name}/industries` | **US2:** Get industries for a sector |
| POST | `/api/esg/sectors/industries` | **US2:** Get industries for multiple sectors |
| GET | `/api/esg/esrs-topics` | List all ESRS topics |
| GET | `/api/esg/esrs-topics/{code}` | Get ESRS topic with disclosures |
| POST | `/api/esg/applicable-standards` | Get all applicable standards for workspace config |

### Workspaces
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces` | List user's workspaces |
| POST | `/api/workspaces` | Create workspace (auto-assigns standards) |
| GET | `/api/workspaces/{id}` | Get workspace details |
| PUT | `/api/workspaces/{id}` | Update workspace |
| DELETE | `/api/workspaces/{id}` | Delete workspace |
| GET | `/api/workspaces/{id}/standards` | Get workspace's selected standards |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces/{id}/documents` | List documents |
| POST | `/api/workspaces/{id}/documents` | Upload document (PDF) |
| GET | `/api/workspaces/{id}/documents/{docId}` | Get document |
| PUT | `/api/workspaces/{id}/documents/{docId}` | Update document |
| DELETE | `/api/workspaces/{id}/documents/{docId}` | Delete document |

### Flags & Remediations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces/{id}/flags` | List flags (filterable) |
| GET | `/api/workspaces/{id}/flags/{flagId}` | Get flag detail |
| PUT | `/api/workspaces/{id}/flags/{flagId}` | Update flag status |
| GET | `/api/workspaces/{id}/remediations` | List remediations |
| POST | `/api/workspaces/{id}/remediations` | Create remediation |
| PUT | `/api/workspaces/{id}/remediations/{remId}` | Update remediation |

### Subscriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscriptions/plans` | List subscription plans |

## User Stories Implemented

### User Story 1 — Country-based National Framework Selection

**Endpoint:** `GET /api/esg/countries/{country_name}/framework`

When a user selects a country (e.g., "Germany"), the API returns:
```json
{
  "country": "Germany",
  "framework_name": "CSR-RUG",
  "full_name": "CSR Directive Implementation Act (CSR-RUG)",
  "is_mandatory": true,
  "is_active": true
}
```

The framework is auto-populated, mandatory, and active. Changing the country returns the new framework.

### User Story 2 — Sector-based Industry Filtering

**Endpoint:** `GET /api/esg/sectors/{sector_name}/industries`

When a user selects a sector (e.g., "Financials"), the API returns:
```json
{
  "sector": "Financials",
  "industries": [
    "Asset Management & Custody",
    "Commercial Banks",
    "Consumer Finance",
    "Insurance",
    "Investment Banking & Brokerage",
    "Mortgage Finance",
    "Security & Commodity Exchanges"
  ]
}
```

Only industries from the selected sector are returned. The frontend refreshes when the sector changes.

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── config.py             # Settings (env-based configuration)
│   ├── database.py           # Async SQLAlchemy engine & session
│   ├── models/               # SQLAlchemy ORM models
│   │   ├── user.py           # User, Organisation
│   │   ├── workspace.py      # Workspace, WorkspaceStandard
│   │   ├── document.py       # Document
│   │   ├── standard.py       # Country, Framework, Sector, Industry, ESRS
│   │   ├── flag.py           # Flag
│   │   ├── remediation.py    # Remediation
│   │   └── subscription.py   # SubscriptionPlan
│   ├── schemas/              # Pydantic request/response schemas
│   │   ├── user.py
│   │   ├── workspace.py
│   │   ├── document.py
│   │   ├── standard.py
│   │   └── flag.py
│   ├── routers/              # API route handlers
│   │   ├── auth.py           # Authentication endpoints
│   │   ├── users.py          # User profile & team
│   │   ├── workspaces.py     # Workspace CRUD
│   │   ├── documents.py      # Document upload & management
│   │   ├── flags.py          # Flags & remediations
│   │   ├── esg_mappings.py   # ESG reference data (US1 & US2)
│   │   └── subscriptions.py  # Subscription plans
│   ├── services/             # Business logic
│   │   ├── auth_service.py   # JWT, password hashing
│   │   └── esg_service.py    # ESG mapping logic
│   └── seed/                 # Database seeding
│       └── seed_data.py      # Reference data population
├── alembic/                  # Database migrations
├── alembic.ini
├── requirements.txt
├── .env
└── README.md
```
