"""Page Object for Attendee Wallet (/wallet) and Check-In Scanner (/scanner)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class WalletScannerPage(BasePage):
    """Encapsulates /wallet and /scanner workspace navigation and visibility checks."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.wallet_heading: Locator = page.locator("h1, h2").first

    def goto_wallet(self) -> "WalletScannerPage":
        """Open /wallet and wait for main workspace container."""
        self.open("/wallet")
        expect(self.wallet_heading).to_be_visible(timeout=15_000)
        return self

    def goto_scanner(self) -> "WalletScannerPage":
        """Open /scanner."""
        self.open("/scanner")
        return self
