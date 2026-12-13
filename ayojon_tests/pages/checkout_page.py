"""Page Object for Event Checkout (/events/:slug/checkout)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class CheckoutPage(BasePage):
    """Encapsulates ticket tier selection and attendee form validation on CheckoutPage."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.main_heading: Locator = page.locator("h1, h2").first
        self.not_found_heading: Locator = page.get_by_role("heading", name="Event Not Found")

    def goto_checkout(self, slug: str) -> "CheckoutPage":
        """Open /events/:slug/checkout and wait for main content."""
        self.open(f"/events/{slug}/checkout")
        expect(self.page.locator("main")).to_be_visible(timeout=15_000)
        return self
