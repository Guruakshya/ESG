"""
Truncate database tables to start fresh.

- Default: truncate ALL application tables (including ESG reference + subscription plans).
  On next API startup, `seed_database()` will repopulate reference data (empty countries check).

- `--app-only`: keep reference tables (countries, sectors, ESRS, auto_selected_standards,
  subscription_plans). Only clears organisations, users, workspaces, documents, flags, etc.

- `--uploads`: delete files under backend/uploads/ (default: yes).

Usage (from the `backend` directory):

    python -m app.reset_database
    python -m app.reset_database --app-only
    python -m app.reset_database --no-uploads
"""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

from sqlalchemy import create_engine, text

from app.config import get_settings

# Register models on Base.metadata
from app import models  # noqa: F401
from app.database import Base

REFERENCE_TABLES = frozenset(
    {
        "countries",
        "country_frameworks",
        "sectors",
        "industries",
        "esrs_topics",
        "esrs_disclosures",
        "industry_esrs_topics",
        "auto_selected_standards",
        "subscription_plans",
    }
)

EXCLUDE_FROM_TRUNCATE = frozenset({"alembic_version"})


def _uploads_dir() -> Path:
    return Path(__file__).resolve().parent.parent / "uploads"


def clear_uploads() -> None:
    root = _uploads_dir()
    if not root.exists():
        print("No uploads directory; skipping.", file=sys.stderr)
        return
    for child in root.iterdir():
        if child.is_dir():
            shutil.rmtree(child)
            print(f"Removed: {child}", file=sys.stderr)
        elif child.is_file():
            child.unlink()
            print(f"Removed: {child}", file=sys.stderr)


def truncate_tables(app_only: bool) -> None:
    settings = get_settings()
    names: list[str] = []
    for table in reversed(Base.metadata.sorted_tables):
        tname = table.name
        if tname in EXCLUDE_FROM_TRUNCATE:
            continue
        if app_only and tname in REFERENCE_TABLES:
            continue
        names.append(tname)

    if not names:
        print("No tables to truncate.", file=sys.stderr)
        return

    # Single TRUNCATE ... CASCADE is reliable for FK graphs
    quoted = ", ".join(f'"{n}"' for n in names)
    sql = text(f"TRUNCATE TABLE {quoted} RESTART IDENTITY CASCADE")

    engine = create_engine(settings.DATABASE_URL_SYNC)
    try:
        with engine.begin() as conn:
            conn.execute(sql)
        print(f"Truncated {len(names)} table(s).", file=sys.stderr)
    finally:
        engine.dispose()


def main() -> None:
    p = argparse.ArgumentParser(description="Clear database data for a fresh start.")
    p.add_argument(
        "--app-only",
        action="store_true",
        help="Keep ESG reference + subscription plan rows; only clear users/workspaces/flags/etc.",
    )
    p.add_argument(
        "--no-uploads",
        action="store_true",
        help="Do not delete files under backend/uploads.",
    )
    args = p.parse_args()

    truncate_tables(app_only=args.app_only)
    if not args.no_uploads:
        clear_uploads()

    print(
        "Done. Restart the API to re-seed reference data (unless you used --app-only).",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
