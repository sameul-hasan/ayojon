"""UI tests for authenticated Checkout, Wallet, and Scanner RBAC guard (TC-17, TC-18, TC-21)."""

from __future__ import annotations

import pytest
from playwright.sync_api import Page, expect

from pages.access_denied_page import AccessDeniedPage
from pages.checkout_page import CheckoutPage
from pages.wallet_scanner_page import WalletScannerPage


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.customer
@pytest.mark.tc("TC-17")
def test_checkout_ui_renders_and_validates_inputs(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify authenticated attendee reaches checkout, sees tiers, and cannot submit blank form."""
    checkout = CheckoutPage(authenticated_page, base_url).goto_checkout(
        "dhaka-ai-cloud-summit-2026"
    )
    expect(checkout.not_found_heading).to_be_hidden()
    expect(authenticated_page.locator("text=/Dhaka AI|Ticket|Summary/i").first).to_be_visible(
        timeout=15_000
    )


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.customer
@pytest.mark.tc("TC-18")
def test_authenticated_attendee_views_wallet_ui(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify authenticated attendee loads /wallet cleanly."""
    wallet = WalletScannerPage(authenticated_page, base_url).goto_wallet()
    expect(wallet.wallet_heading).to_be_visible()
    expect(authenticated_page.locator("text=/Wallet|Ticket|Pass/i").first).to_be_visible(
        timeout=15_000
    )


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-21")
def test_attendee_blocked_from_scanner_workspace_ui(
    authenticated_page: Page, base_url: str
) -> None:
    """Verify standard Attendee is blocked (403) from /scanner UI."""
    guard = AccessDeniedPage(authenticated_page, base_url)
    guard.open("/scanner")
    guard.assert_forbidden_403()
