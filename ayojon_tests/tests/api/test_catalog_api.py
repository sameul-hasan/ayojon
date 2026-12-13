"""API tests for public event and venue catalog endpoints (TC-10, TC-11)."""

from __future__ import annotations

import pytest

from api_clients.catalog_client import CatalogClient


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-10")
def test_event_detail_api_valid_and_404(catalog_client: CatalogClient) -> None:
    """Verify GET /api/v1/events/:slug returns 200 for valid slug and 404 for unknown slug."""
    ok_resp = catalog_client.get_event("dhaka-ai-cloud-summit-2026")
    assert ok_resp.status_code == 200
    event = ok_resp.json().get("event", {})
    assert event.get("slug") == "dhaka-ai-cloud-summit-2026"
    assert len(event.get("ticket_types", [])) >= 1

    not_found = catalog_client.get_event("no-such-event-999")
    assert not_found.status_code == 404


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.tc("TC-11")
def test_venues_catalog_api_valid_and_404(catalog_client: CatalogClient) -> None:
    """Verify GET /api/v1/venues and /api/v1/venues/:slug (valid & 404)."""
    list_resp = catalog_client.list_venues()
    assert list_resp.status_code == 200
    venues = list_resp.json().get("venues", [])
    assert len(venues) >= 1

    first_slug = venues[0].get("slug") or venues[0].get("id")
    detail_resp = catalog_client.get_venue(first_slug)
    assert detail_resp.status_code == 200
    assert detail_resp.json().get("venue") is not None

    missing_resp = catalog_client.get_venue("invalid-venue-999")
    assert missing_resp.status_code == 404
