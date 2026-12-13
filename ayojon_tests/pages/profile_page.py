"""Page Object for User Profile & Role Applications (/profile)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class ProfilePage(BasePage):
    """Encapsulates profile details update and partner role application form."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.heading: Locator = page.locator("h1, h2").first
        self.save_profile_btn: Locator = page.get_by_role("button", name="Save Profile", exact=False).first

    def goto(self) -> "ProfilePage":
        """Navigate to /profile and wait for the page heading."""
        self.open("/profile")
        expect(self.heading).to_be_visible(timeout=15_000)
        return self
