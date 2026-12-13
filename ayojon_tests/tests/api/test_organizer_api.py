"""API tests for Organizer Studio drafts, paid packages, publication, and attendee export."""

from __future__ import annotations

import uuid

import pytest

from api_clients.catalog_client import CatalogClient
from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.tc("TC-22")
def test_organizer_creates_private_draft_hidden_from_public_catalog(
    reset_api_db: None,
    state_client: StateClient,
    catalog_client: CatalogClient,
    organizer_actor_id: str,
) -> None:
    """Verify CREATE_EVENT_DRAFT saves event as DRAFT and withholds it from /api/v1/events."""
    title = f"Automated QA Summit {uuid.uuid4().hex[:6]}"
    resp = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": title,
            "description": "Private organizer draft test event.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 200,
            "isOnline": True,
        },
    )
    assert resp.status_code == 200
    draft = resp.json()["result"]
    assert draft["status"] == "DRAFT"

    pub_events = catalog_client.list_events().json().get("events", [])
    assert all(e["slug"] != draft["slug"] for e in pub_events)


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-23")
def test_publishing_paid_package_draft_without_verified_webhook_is_blocked(
    reset_api_db: None,
    state_client: StateClient,
    organizer_actor_id: str,
) -> None:
    """Verify browserRedirectOnly payment does not unlock event publication."""
    draft = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": f"Unpaid Publish Guard {uuid.uuid4().hex[:6]}",
            "description": "Unpaid publish test event.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 100,
            "isOnline": True,
        },
    ).json()["result"]

    pkg_resp = state_client.dispatch_action(
        "PURCHASE_PACKAGE_AND_VERIFY",
        organizer_actor_id,
        {
            "eventId": draft["id"],
            "packageCode": "BASIC",
            "browserRedirectOnly": True,
        },
    )
    assert pkg_resp.status_code == 200
    assert pkg_resp.json()["result"]["webhookVerified"] is False

    pub_resp = state_client.dispatch_action(
        "PUBLISH_EVENT",
        organizer_actor_id,
        {"eventId": draft["id"]},
    )
    assert pub_resp.status_code in {400, 402, 403, 409}


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-24")
def test_organizer_purchases_basic_package_and_publishes_event(
    reset_api_db: None,
    state_client: StateClient,
    catalog_client: CatalogClient,
    organizer_actor_id: str,
) -> None:
    """Verify BASIC package payment with verified webhook publishes event to public catalog."""
    draft = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": f"Published Basic Package {uuid.uuid4().hex[:6]}",
            "description": "Published package test event.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 150,
            "isOnline": True,
        },
    ).json()["result"]

    pkg_resp = state_client.dispatch_action(
        "PURCHASE_PACKAGE_AND_VERIFY",
        organizer_actor_id,
        {
            "eventId": draft["id"],
            "packageCode": "BASIC",
            "autoPublish": True,
        },
    )
    assert pkg_resp.status_code == 200
    result = pkg_resp.json()["result"]
    assert result["order"]["status"] == "PAID"
    assert result["publishedEvent"]["status"] == "PUBLISHED"

    pub_events = catalog_client.list_events().json().get("events", [])
    assert any(e["slug"] == draft["slug"] for e in pub_events)


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-25")
def test_organizer_exports_own_attendees_and_competitor_blocked_403(
    reset_api_db: None,
    catalog_client: CatalogClient,
    organizer_actor_id: str,
    competitor_organizer_id: str,
) -> None:
    """Verify organizer can export JSON/CSV attendees for own event while competitor gets 403."""
    json_resp = catalog_client.get_event_attendees("dhaka-ai-cloud-summit-2026", organizer_actor_id)
    assert json_resp.status_code == 200
    assert "attendees" in json_resp.json()

    csv_resp = catalog_client.get_event_attendees(
        "dhaka-ai-cloud-summit-2026", organizer_actor_id, fmt="csv"
    )
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers.get("Content-Type", "")
    assert "attendee_email" in csv_resp.text

    comp_resp = catalog_client.get_event_attendees(
        "dhaka-ai-cloud-summit-2026", competitor_organizer_id
    )
    assert comp_resp.status_code == 403
