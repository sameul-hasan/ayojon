"""Base Page Object with explicit Playwright waits (zero time.sleep)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect


class BasePage:
    """Common navigation and waiting helpers shared by all Ayojon Page Objects."""

    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url.rstrip("/")

    def open(self, path: str = "/") -> None:
        """Navigate to a path relative to base_url and wait for DOM readiness."""
        clean = path if path.startswith("/") else f"/{path}"
        self.page.goto(f"{self.base_url}{clean}", wait_until="domcontentloaded")

    def wait_visible(self, locator: Locator, timeout: float = 15_000) -> Locator:
        """Explicitly wait for an element to become visible."""
        expect(locator).to_be_visible(timeout=timeout)
        return locator
