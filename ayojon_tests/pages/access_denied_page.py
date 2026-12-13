"""Page Object for ProtectedRoute AccessDeniedView (401 / 403 / SUSPENDED)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class AccessDeniedPage(BasePage):
    """Asserts 401 Authentication Required and 403 Forbidden UI guards."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.auth_required_heading: Locator = page.get_by_role(
            "heading", name="Please Sign In to Access This Page"
        )
        self.sign_in_cta: Locator = page.get_by_role("button", name="Sign In to Aayojon")
        self.access_denied_text: Locator = page.locator(
            "text=/Access Denied|Insufficient|Permission|Unauthorized|Restricted/i"
        ).first

    def assert_unauthenticated_401(self) -> None:
        """Verify guest users see the 401 Authentication Required prompt."""
        expect(self.auth_required_heading).to_be_visible(timeout=15_000)
        expect(self.sign_in_cta).to_be_visible()

    def assert_forbidden_403(self) -> None:
        """Verify unauthorized authenticated users see the 403 Access Denied view."""
        expect(self.access_denied_text).to_be_visible(timeout=15_000)
