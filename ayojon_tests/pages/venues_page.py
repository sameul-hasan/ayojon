"""Page Object for Public Venues Directory (/venues) and Venue Detail (/venues/:slug)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class VenuesPage(BasePage):
    """Encapsulates public partner venue listing navigation."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.heading: Locator = page.locator("h1").first
        self.venue_links: Locator = page.locator("a[href^='/venues/']")

    def goto_directory(self) -> "VenuesPage":
        """Open /venues and wait for the page heading."""
        self.open("/venues")
        expect(self.heading).to_be_visible(timeout=15_000)
        return self
