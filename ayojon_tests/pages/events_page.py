"""Page Object for Homepage (/), Events Catalog (/events), and Event Detail (/events/:slug)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class EventsPage(BasePage):
    """Encapsulates public event discovery, filtering, empty states, and detail navigation."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.catalog_heading: Locator = page.get_by_role("heading", name="Explore Events in Bangladesh")
        self.event_links: Locator = page.locator("a[href^='/events/']")
        self.empty_state: Locator = page.locator("text=/No events|No matching|found/i").first
        self.not_found_heading: Locator = page.locator("text=/Not Found|Event Not Found|doesn't exist/i").first

    def goto_home(self) -> "EventsPage":
        """Navigate to the public homepage."""
        self.open("/")
        expect(self.page.locator("h1").first).to_be_visible(timeout=15_000)
        return self

    def goto_catalog(self, query_string: str = "") -> "EventsPage":
        """Navigate to /events with optional query parameters."""
        suffix = f"?{query_string.lstrip('?')}" if query_string else ""
        self.open(f"/events{suffix}")
        self.wait_visible(self.catalog_heading)
        return self

    def goto_detail(self, slug: str) -> "EventsPage":
        """Navigate directly to /events/:slug."""
        self.open(f"/events/{slug}")
        return self
