from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import engine, create_schema
from app.seed.seed_data import seed_database

from app.routers import auth, users, workspaces, documents, pdf_upload, flags, esg_mappings, subscriptions, analysis

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup (use Alembic migrations in production)
    await create_schema()

    # Seed reference data
    await seed_database()

    yield

    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="ESRA — ESG Sustainability Reporting & Analysis API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(workspaces.router)
app.include_router(documents.router)
app.include_router(pdf_upload.router)
app.include_router(flags.router)
app.include_router(esg_mappings.router)
app.include_router(subscriptions.router)
app.include_router(analysis.router)


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "app": settings.APP_NAME, "version": settings.APP_VERSION}
