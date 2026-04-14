"""
One-shot database setup for PostgreSQL:

1. Create the application database if it does not exist (connects to `postgres`).
2. Create all ORM tables (same as app startup `create_schema`, sync).

Run from the `backend` folder:

    python -m app.db_bootstrap
"""

from __future__ import annotations

import re
import sys

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from app.config import get_settings
from app.database import Base

_SAFE_DB_NAME = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")


def ensure_postgres_database(sync_url: str) -> None:
    """Create the target database on the server if it is missing."""
    url = make_url(sync_url)
    dbname = url.database
    if not dbname:
        raise ValueError("DATABASE_URL_SYNC must include a database name (e.g. .../esra_db).")
    if not _SAFE_DB_NAME.match(dbname):
        raise ValueError(f"Database name must match {_SAFE_DB_NAME.pattern!r}; got {dbname!r}")

    admin_url = url.set(database="postgres")
    engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    try:
        with engine.connect() as conn:
            exists = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :name"),
                {"name": dbname},
            ).scalar()
            if not exists:
                conn.execute(text(f'CREATE DATABASE "{dbname}"'))
                print(f"Created database: {dbname}", file=sys.stderr)
            else:
                print(f"Database already exists: {dbname}", file=sys.stderr)
    finally:
        engine.dispose()


def create_all_tables_sync(sync_url: str) -> None:
    """Import models and create every table (dev helper; production should use Alembic)."""
    from app import models  # noqa: F401 — register metadata

    engine = create_engine(sync_url)
    try:
        Base.metadata.create_all(bind=engine)
        print("Tables created (or already present).", file=sys.stderr)
    finally:
        engine.dispose()


def main() -> None:
    settings = get_settings()
    ensure_postgres_database(settings.DATABASE_URL_SYNC)
    create_all_tables_sync(settings.DATABASE_URL_SYNC)


if __name__ == "__main__":
    main()
