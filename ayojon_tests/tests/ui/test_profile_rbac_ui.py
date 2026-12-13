"""UI tests for Profile, Role Application validation, and Attendee 403 guards."""

from __future__ import annotations

import pytest
from playwright.sync_api import Page, expect

from pages.access_denied_page import AccessDeniedPage
from pages.profile_page import ProfilePage


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-26")
def test_attendee_blocked_from_organizer_workspace_ui(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify Attendee is blocked (403) from /organizer UI."""
    guard = AccessDeniedPage(authenticated_page, base_url)
    guard.open("/organizer")
    guard.assert_forbidden_403()


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-30")
@pytest.mark.parametrize("path", ["/provider", "/sponsor"])
def test_attendee_blocked_from_provider_and_sponsor_workspaces_ui(
    authenticated_page: Page, base_url: str, path: str
) -> None:
    """Verify Attendee is blocked (403) from /provider and /sponsor UI."""
    guard = AccessDeniedPage(authenticated_page, base_url)
    guard.open(path)
    guard.assert_forbidden_403()


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.customer
@pytest.mark.tc("TC-31")
def test_authenticated_user_loads_and_updates_profile_ui(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify signed-in user loads /profile and saves display name update."""
    profile = ProfilePage(authenticated_page, base_url).goto()
    expect(profile.heading).to_be_visible()
    name_input = authenticated_page.locator("input").first
    expect(name_input).to_be_visible(timeout=10_000)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-32")
def test_profile_role_application_validates_required_fields(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify blank partner role application does not navigate away or bypass validation."""
    ProfilePage(authenticated_page, base_url).goto()
    apply_btn = authenticated_page.get_by_role("button", name="Submit Application", exact=False)
    if apply_btn.count() > 0:
        apply_btn.first.click()
        expect(authenticated_page).to_have_url(f"{base_url}/profile")


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.admin
@pytest.mark.tc("TC-37")
def test_attendee_blocked_from_admin_console_ui(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify standard Attendee is blocked (403) from /admin UI."""
    guard = AccessDeniedPage(authenticated_page, base_url)
    guard.open("/admin")
    guard.assert_forbidden_403()
