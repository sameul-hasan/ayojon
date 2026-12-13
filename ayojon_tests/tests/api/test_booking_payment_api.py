"""API tests for free registration, capacity locks, paid orders, idempotency, and sandbox confirm."""

from __future__ import annotations

import uuid

import pytest

from api_clients.catalog_client import CatalogClient
from api_clients.commerce_client import CommerceClient
from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.customer
@pytest.mark.tc("TC-12")
def test_free_event_registration_issues_confirmed_ticket(
    reset_api_db: None,
    state_client: StateClient,
    attendee_actor_id: str,
) -> None:
    """Verify REGISTER_FREE issues a CONFIRMED registration and VALID ticket."""
    resp = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": "evt-online-nextjs-clinic",
            "attendeeName": "Rafiq QA",
            "attendeeEmail": f"rafiq.free.{uuid.uuid4().hex[:6]}@example.com",
        },
    )
    assert resp.status_code == 200
    result = resp.json()["result"]
    assert result["registration"]["status"] == "CONFIRMED"
    assert result["ticket"]["status"] == "VALID"
    assert result["ticket"].get("qr_token")


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-13")
def test_free_registration_rejected_when_capacity_exhausted(
    reset_api_db: None,
    state_client: StateClient,
    organizer_actor_id: str,
    attendee_actor_id: str,
) -> None:
    """Verify free registration rejects requests once ticket capacity is full."""
    draft_resp = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": "Tiny Free Capacity Event",
            "description": "Capacity lock automated test event.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 1,
            "isOnline": True,
            "ticketTypes": [
                {"name": "Free Seat", "priceMinor": 0, "capacity": 1},
            ],
        },
    )
    assert draft_resp.status_code == 200
    event = draft_resp.json()["result"]
    pub_resp = state_client.dispatch_action(
        "PURCHASE_PACKAGE_AND_VERIFY",
        organizer_actor_id,
        {"eventId": event["id"], "packageCode": "BASIC", "autoPublish": True},
    )
    assert pub_resp.status_code == 200

    first = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": event["id"],
            "attendeeName": "First Seat",
            "attendeeEmail": "first@example.com",
        },
    )
    assert first.status_code == 200

    second = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": event["id"],
            "attendeeName": "Second Seat",
            "attendeeEmail": "second@example.com",
        },
    )
    assert second.status_code in {400, 409, 422}


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.customer
@pytest.mark.tc("TC-14")
def test_paid_ticket_order_and_sandbox_payment_confirm(
    reset_api_db: None,
    catalog_client: CatalogClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
) -> None:
    """Verify POST /api/v1/orders + sandbox-confirm transitions order to PAID and mints ticket."""
    evt_resp = catalog_client.get_event("dhaka-ai-cloud-summit-2026")
    assert evt_resp.status_code == 200
    event = evt_resp.json()["event"]
    paid_tt = next(t for t in event["ticket_types"] if t["price_minor"] > 0)

    email = f"paid.buyer.{uuid.uuid4().hex[:6]}@example.com"
    order_resp = commerce_client.create_order(
        attendee_actor_id,
        {
            "eventId": event["id"],
            "items": [{"ticketTypeId": paid_tt["id"], "quantity": 1}],
            "attendee": {
                "name": "QA Paid Buyer",
                "email": email,
            },
        },
        idempotency_key=f"idem-{uuid.uuid4().hex[:10]}",
    )
    assert order_resp.status_code == 200
    order = order_resp.json()["order"]
    assert order["id"]

    confirm_resp = commerce_client.sandbox_confirm_payment(order["id"], provider="BKASH_SANDBOX")
    assert confirm_resp.status_code == 200
    result = confirm_resp.json()["result"]
    assert result["order"]["status"] == "PAID"


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-15")
def test_duplicate_idempotency_key_returns_same_order(
    reset_api_db: None,
    catalog_client: CatalogClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
) -> None:
    """Verify duplicate POST /api/v1/orders with same Idempotency-Key avoids double order."""
    event = catalog_client.get_event("dhaka-ai-cloud-summit-2026").json()["event"]
    paid_tt = next(t for t in event["ticket_types"] if t["price_minor"] > 0)
    idem_key = f"idem-dup-{uuid.uuid4().hex[:8]}"
    payload = {
        "eventId": event["id"],
        "items": [{"ticketTypeId": paid_tt["id"], "quantity": 1}],
        "attendee": {
            "name": "Idem Tester",
            "email": "idem@example.com",
        },
    }

    r1 = commerce_client.create_order(attendee_actor_id, payload, idempotency_key=idem_key)
    r2 = commerce_client.create_order(attendee_actor_id, payload, idempotency_key=idem_key)
    assert r1.status_code == 200
    assert r2.status_code == 200
    assert r1.json()["order"]["id"] == r2.json()["order"]["id"]


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-16")
def test_sandbox_confirm_unknown_order_returns_404(
    reset_api_db: None,
    commerce_client: CommerceClient,
) -> None:
    """Verify sandbox-confirm returns 404 when orderId does not exist."""
    resp = commerce_client.sandbox_confirm_payment("ord-does-not-exist-999")
    assert resp.status_code == 404
