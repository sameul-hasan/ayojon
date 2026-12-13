"""UI tests for public event & venue discovery, filtering, and empty/not-found states."""

from __future__ import annotations

import pytest
from playwright.sync_api import Page, expect

from pages.events_page import EventsPage
from pages.venues_page import VenuesPage


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.tc("TC-07")
def test_homepage_and_events_catalog_load_published_listings(
    page: Page, base_url: str
) -> None:
    """Verify / and /events render published event cards cleanly."""
    events_page = EventsPage(page, base_url).goto_home()
    expect(events_page.event_links.first).to_be_visible(timeout=15_000)

    events_page.goto_catalog()
    expect(events_page.event_links.first).to_be_visible(timeout=15_000)
    assert events_page.event_links.count() >= 1


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-08")
@pytest.mark.parametrize(
    "query_string",
    [
        "city=Dhaka",
        "price=free",
        "price=paid",
        "q=Tech&sort=price_asc",
    ],
)
def test_events_filter_and_sort_parameters(
    page: Page, base_url: str, query_string: str
) -> None:
    """Verify city, price, keyword, and sort URL filters render /events cleanly."""
    events_page = EventsPage(page, base_url).goto_catalog(query_string)
    expect(events_page.catalog_heading).to_be_visible()
    assert events_page.event_links.count() >= 1 or events_page.empty_state.is_visible()


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-09")
def test_events_nonexistent_search_shows_empty_state(page: Page, base_url: str) -> None:
    """Verify non-existent search query renders a clean empty-state message."""
    events_page = EventsPage(page, base_url).goto_catalog("q=xyznonexistent999")
    expect(events_page.empty_state).to_be_visible(timeout=15_000)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-10")
def test_event_detail_valid_and_invalid_slug_ui(page: Page, base_url: str) -> None:
    """Verify valid event detail loads and invalid slug renders not-found UI."""
    events_page = EventsPage(page, base_url)
    events_page.goto_detail("dhaka-ai-cloud-summit-2026")
    expect(page.locator("h1").first).to_be_visible(timeout=15_000)

    events_page.goto_detail("no-such-event-999")
    expect(events_page.not_found_heading).to_be_visible(timeout=15_000)


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.tc("TC-11")
def test_venues_directory_renders_partner_venues_ui(page: Page, base_url: str) -> None:
    """Verify /venues public directory loads partner venue cards."""
    venues_page = VenuesPage(page, base_url).goto_directory()
    expect(venues_page.venue_links.first).to_be_visible(timeout=15_000)
    assert venues_page.venue_links.count() >= 1
