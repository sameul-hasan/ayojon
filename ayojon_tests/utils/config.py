"""Environment-driven configuration loader for Ayojon SQA automation suite."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

TESTS_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = TESTS_ROOT / ".env"

if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=False)


@dataclass(frozen=True)
class Settings:
    """Strongly typed runtime settings loaded from environment variables."""

    base_url: str
    api_base_url: str
    test_user_email: str
    test_user_password: str
    test_admin_email: str
    test_admin_password: str
    headless: bool
    report_author: str
    report_approver: str


def get_settings() -> Settings:
    """Return runtime settings with safe local defaults and no hardcoded secrets."""
    return Settings(
        base_url=os.getenv("BASE_URL", "http://localhost:5173").rstrip("/"),
        api_base_url=os.getenv("API_BASE_URL", "http://localhost:5173").rstrip("/"),
        test_user_email=os.getenv("TEST_USER_EMAIL", "").strip(),
        test_user_password=os.getenv("TEST_USER_PASSWORD", "").strip(),
        test_admin_email=os.getenv("TEST_ADMIN_EMAIL", "").strip(),
        test_admin_password=os.getenv("TEST_ADMIN_PASSWORD", "").strip(),
        headless=os.getenv("HEADLESS", "true").strip().lower() not in {"false", "0", "no"},
        report_author=os.getenv(
            "REPORT_AUTHOR",
            "Sameul Hasan (232-35-334) & Jannatul Ferdous Achol (232-35-587)",
        ).strip(),
        report_approver=os.getenv("REPORT_APPROVER", "Project Supervisor").strip(),
    )
