"""Shared pytest fixtures, Playwright failure screenshots, and Excel report hooks."""

from __future__ import annotations

import json
import re
import shutil
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Generator

import pytest
from playwright.sync_api import Page, expect

from api_clients.catalog_client import CatalogClient
from api_clients.commerce_client import CommerceClient
from api_clients.services_client import ServicesClient
from api_clients.state_client import StateClient
from pages.login_page import LoginPage
from utils.config import Settings, get_settings
from utils.excel_report import generate_test_report

TESTS_DIR = Path(__file__).resolve().parent
REPORTS_DIR = TESTS_DIR / "reports"
SCREENSHOTS_DIR = REPORTS_DIR / "screenshots"
YAML_PATH = TESTS_DIR / "data" / "test_cases.yaml"
LAST_RUN_JSON = REPORTS_DIR / "last_run.json"
PREV_RUN_JSON = REPORTS_DIR / "prev_run.json"


def pytest_addoption(parser: pytest.Parser) -> None:
    """Register --excel-report CLI option."""
    parser.addoption(
        "--excel-report",
        action="store_true",
        default=False,
        help="Generate 6-sheet Excel report in reports/Ayojon_Test_Report_<timestamp>.xlsx",
    )


def pytest_configure(config: pytest.Config) -> None:
    """Initialize in-memory result collectors and output folders."""
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)
    config._ayojon_tc_results = {}  # type: ignore[attr-defined]
    config._ayojon_sit_results = {}  # type: ignore[attr-defined]


def _extract_marker_id(item: pytest.Item, marker_name: str) -> str | None:
    marker = item.get_closest_marker(marker_name)
    if marker and marker.args:
        return str(marker.args[0]).strip()
    return None


def _short_error(call: pytest.CallInfo[Any]) -> str:
    if not call.excinfo:
        return ""
    raw = str(call.excinfo.value).strip()
    first_lines = " | ".join(line.strip() for line in raw.splitlines()[:3] if line.strip())
    return first_lines[:400]


def _merge_outcome(
    bucket: dict[str, dict[str, Any]],
    key: str,
    status: str,
    error_text: str,
    comment: str,
) -> None:
    existing = bucket.get(key)
    if not existing:
        bucket[key] = {
            "status": status,
            "error": error_text,
            "comment": comment,
            "count": 1,
        }
        return

    existing["count"] = existing.get("count", 1) + 1
    if status == "failed":
        existing["status"] = "failed"
        if error_text:
            prev_err = existing.get("error", "")
            existing["error"] = f"{prev_err}; {error_text}".strip("; ")[:450]
    elif status == "skipped" and existing["status"] not in {"failed", "passed"}:
        existing["status"] = "skipped"
    existing["comment"] = f"Aggregated across {existing['count']} parametrized cases"


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item: pytest.Item, call: pytest.CallInfo[Any]):
    """Collect TC/SIT outcomes and capture Playwright screenshots on failure."""
    outcome = yield
    report = outcome.get_result()

    if report.when == "call" or (report.when == "setup" and report.outcome != "passed"):
        tc_id = _extract_marker_id(item, "tc")
        sit_id = _extract_marker_id(item, "sit")

        if report.outcome == "passed":
            status = "passed"
            err_msg = ""
        elif report.outcome == "failed":
            status = "failed"
            err_msg = _short_error(call) or report.longreprtext[:350]
        else:
            status = "skipped"
            err_msg = _short_error(call) or "Skipped"

        comment = f"node: {item.name}"
        if tc_id:
            _merge_outcome(
                item.config._ayojon_tc_results,  # type: ignore[attr-defined]
                tc_id,
                status,
                err_msg,
                comment,
            )
        if sit_id:
            _merge_outcome(
                item.config._ayojon_sit_results,  # type: ignore[attr-defined]
                sit_id,
                status,
                err_msg,
                comment,
            )

    # Capture Playwright screenshot on UI failure and attach to pytest-html
    if report.when in {"setup", "call"} and report.failed:
        page_obj = item.funcargs.get("page") or item.funcargs.get("authenticated_page")
        if page_obj is not None:
            safe_name = re.sub(r"[^A-Za-z0-9_.-]+", "_", item.nodeid)[:120]
            shot_path = SCREENSHOTS_DIR / f"{safe_name}.png"
            try:
                page_obj.screenshot(path=str(shot_path), full_page=True)
                pytest_html = item.config.pluginmanager.getplugin("html")
                if pytest_html is not None:
                    extras = getattr(report, "extras", [])
                    extras.append(pytest_html.extras.image(str(shot_path)))
                    report.extras = extras
            except Exception:
                pass


@pytest.hookimpl(trylast=True)
def pytest_sessionfinish(session: pytest.Session, exitstatus: int) -> None:
    """Persist JSON run history (xdist-safe) and build Excel report when requested."""
    tc_results: dict[str, dict[str, Any]] = getattr(session.config, "_ayojon_tc_results", {})
    sit_results: dict[str, dict[str, Any]] = getattr(session.config, "_ayojon_sit_results", {})

    worker_input = getattr(session.config, "workerinput", None)
    if worker_input is not None:
        worker_id = worker_input.get("workerid", uuid.uuid4().hex[:6])
        shard_path = REPORTS_DIR / f".worker_{worker_id}.json"
        shard_path.write_text(
            json.dumps({"tc_results": tc_results, "sit_results": sit_results}, indent=2),
            encoding="utf-8",
        )
        return

    # Merge any xdist worker shards on the controller
    merged_tc: dict[str, dict[str, Any]] = dict(tc_results)
    merged_sit: dict[str, dict[str, Any]] = dict(sit_results)
    for shard_file in REPORTS_DIR.glob(".worker_*.json"):
        try:
            shard = json.loads(shard_file.read_text(encoding="utf-8"))
            for k, v in shard.get("tc_results", {}).items():
                _merge_outcome(merged_tc, k, v["status"], v.get("error", ""), v.get("comment", ""))
            for k, v in shard.get("sit_results", {}).items():
                _merge_outcome(merged_sit, k, v["status"], v.get("error", ""), v.get("comment", ""))
        finally:
            shard_file.unlink(missing_ok=True)

    if not merged_tc and not merged_sit:
        return

    if not session.config.getoption("--excel-report"):
        return

    if LAST_RUN_JSON.exists():
        shutil.copy2(LAST_RUN_JSON, PREV_RUN_JSON)

    payload = {
        "timestamp": datetime.now().isoformat(timespec="seconds"),
        "exitstatus": exitstatus,
        "automated_tests": session.testscollected,
        "tc_results": merged_tc,
        "sit_results": merged_sit,
    }
    LAST_RUN_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    out_xlsx = REPORTS_DIR / f"Ayojon_Test_Report_{stamp}.xlsx"
    generate_test_report(
        YAML_PATH,
        LAST_RUN_JSON,
        PREV_RUN_JSON if PREV_RUN_JSON.exists() else None,
        out_xlsx,
    )
    print(f"\n[ayojon_tests] Excel Report generated: {out_xlsx}")


def pytest_unconfigure(config: pytest.Config) -> None:
    """Sync pytest-html output after all plugins finish flushing report.html."""
    if getattr(config, "workerinput", None) is not None:
        return
    if not config.getoption("--excel-report", default=False):
        return
    src_html = REPORTS_DIR / "report.html"
    dest_dir = Path(__file__).resolve().parent.parent / "public" / "present" / "testing"
    if src_html.exists() and dest_dir.exists():
        shutil.copy2(src_html, dest_dir / "report.html")


# ---------------------------------------------------------------------------
# Session & Function Fixtures
# ---------------------------------------------------------------------------


@pytest.fixture(scope="session")
def settings() -> Settings:
    """Return environment-loaded configuration."""
    return get_settings()


@pytest.fixture(scope="session")
def base_url(settings: Settings) -> str:
    """Frontend base URL."""
    return settings.base_url


@pytest.fixture(scope="session")
def api_base_url(settings: Settings) -> str:
    """REST API base URL."""
    return settings.api_base_url


@pytest.fixture(scope="session")
def state_client(api_base_url: str) -> StateClient:
    """HTTP client for /api/v1/state and /api/v1/roles."""
    return StateClient(api_base_url)


@pytest.fixture(scope="session")
def catalog_client(api_base_url: str) -> CatalogClient:
    """HTTP client for /api/v1/events and /api/v1/venues."""
    return CatalogClient(api_base_url)


@pytest.fixture(scope="session")
def commerce_client(api_base_url: str) -> CommerceClient:
    """HTTP client for /api/v1/orders, sandbox-confirm, and ticket/scanner endpoints."""
    return CommerceClient(api_base_url)


@pytest.fixture(scope="session")
def services_client(api_base_url: str) -> ServicesClient:
    """HTTP client for /api/sso and /api/rag-chat."""
    return ServicesClient(api_base_url)


@pytest.fixture()
def reset_api_db(state_client: StateClient) -> Generator[None, None, None]:
    """Reset local seed database before API tests so tests remain independent & idempotent."""
    resp = state_client.reset_seed()
    assert resp.status_code == 200, f"Seed reset failed: {resp.text}"
    yield


@pytest.fixture(scope="session")
def attendee_actor_id() -> str:
    return "usr-attendee-rafiq"


@pytest.fixture(scope="session")
def organizer_actor_id() -> str:
    return "usr-org-nusrat"


@pytest.fixture(scope="session")
def competitor_organizer_id() -> str:
    return "usr-org-tanvir"


@pytest.fixture(scope="session")
def staff_actor_id() -> str:
    return "usr-staff-mehedi"


@pytest.fixture(scope="session")
def venue_actor_id() -> str:
    return "usr-venue-kamal"


@pytest.fixture(scope="session")
def admin_actor_id() -> str:
    return "usr-admin-tariq"


@pytest.fixture()
def authenticated_page(page: Page, base_url: str, settings: Settings) -> Page:
    """Return a Playwright Page authenticated as a standard Attendee."""
    login = LoginPage(page, base_url).goto()
    if settings.test_user_email and settings.test_user_password:
        login.sign_in(settings.test_user_email, settings.test_user_password)
    else:
        unique_email = f"qa.attendee.{uuid.uuid4().hex[:8]}@example.com"
        login.sign_up("QA Sandbox Attendee", unique_email, "Pass1234!")
    expect(page).to_have_url(f"{base_url}/wallet", timeout=15_000)
    return page
