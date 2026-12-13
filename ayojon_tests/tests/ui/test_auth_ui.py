"""UI authentication, registration, and guest route guard tests (TC-01 to TC-04)."""

from __future__ import annotations

import uuid

import pytest
from playwright.sync_api import Page, expect

from pages.access_denied_page import AccessDeniedPage
from pages.login_page import LoginPage
from utils.config import Settings


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.customer
@pytest.mark.tc("TC-01")
def test_valid_email_signin_redirects_to_wallet(
    page: Page, base_url: str, settings: Settings
) -> None:
    """Verify registered attendee sign-in redirects cleanly to /wallet."""
    login = LoginPage(page, base_url).goto()
    if settings.test_user_email and settings.test_user_password:
        email = settings.test_user_email
        password = settings.test_user_password
        login.sign_in(email, password)
    else:
        # Register a clean sandbox user, sign out via Profile UI, then test email sign-in
        email = f"qa.signin.{uuid.uuid4().hex[:8]}@example.com"
        password = "TestUser123!"
        login.sign_up("QA Signin User", email, password)
        expect(page).to_have_url(f"{base_url}/wallet", timeout=15_000)
        login.open("/profile")
        sign_out_btn = page.get_by_role("button", name="Sign Out of Aayojon")
        expect(sign_out_btn).to_be_visible(timeout=10_000)
        sign_out_btn.click()
        expect(page).to_have_url(f"{base_url}/", timeout=10_000)
        login.goto()
        login.sign_in(email, password)

    expect(page).to_have_url(f"{base_url}/wallet", timeout=15_000)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-02")
@pytest.mark.parametrize(
    "email,password,expect_banner",
    [
        ("nonexistent.qa@example.com", "WrongPass123!", True),
        ("rafiq@example.com", "BadPassword999!", True),
        ("", "", False),
        ("invalid-email-format", "Pass1234!", False),
    ],
)
def test_login_with_invalid_credentials_is_blocked(
    page: Page,
    base_url: str,
    email: str,
    password: str,
    expect_banner: bool,
) -> None:
    """Verify invalid credentials and blank submissions keep user on /login."""
    login = LoginPage(page, base_url).goto()
    login.sign_in(email, password)
    expect(page).to_have_url(f"{base_url}/login")
    if expect_banner:
        expect(login.error_banner).to_be_visible(timeout=10_000)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-03")
def test_signup_password_toggle_and_registration(page: Page, base_url: str) -> None:
    """Verify Create Account password visibility toggle and successful attendee registration."""
    login = LoginPage(page, base_url).goto()
    login.switch_to_signup()

    assert login.password_input.get_attribute("type") == "password"
    login.toggle_password_btn.click()
    assert login.password_input.get_attribute("type") == "text"
    login.toggle_password_btn.click()
    assert login.password_input.get_attribute("type") == "password"

    unique_email = f"qa.signup.{uuid.uuid4().hex[:8]}@example.com"
    login.name_input.fill("QA Signup Attendee")
    login.email_input.fill(unique_email)
    login.password_input.fill("Attendee123!")
    login.submit_btn.click()

    expect(page).to_have_url(f"{base_url}/wallet", timeout=15_000)


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.tc("TC-04")
@pytest.mark.parametrize(
    "protected_path",
    [
        "/wallet",
        "/organizer",
        "/admin",
        "/scanner",
        "/profile",
        "/events/dhaka-ai-cloud-summit-2026/checkout",
    ],
)
def test_guest_blocked_from_protected_routes_with_401(
    page: Page, base_url: str, protected_path: str
) -> None:
    """Verify unauthenticated guests see the 401 Authentication Required gate."""
    guard = AccessDeniedPage(page, base_url)
    guard.open(protected_path)
    guard.assert_unauthenticated_401()
