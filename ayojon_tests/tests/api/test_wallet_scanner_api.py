"""API tests for Attendee Wallet (/api/v1/me/tickets) and Single-Scan QR Gate (/api/v1/tickets/validate)."""

from __future__ import annotations

import uuid

import pytest

from api_clients.commerce_client import CommerceClient
from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.customer
@pytest.mark.tc("TC-18")
def test_attendee_retrieves_own_tickets_via_api(
    reset_api_db: None,
    state_client: StateClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
) -> None:
    """Verify GET /api/v1/me/tickets returns enriched tickets owned by the attendee."""
    reg_resp = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": "evt-online-nextjs-clinic",
            "attendeeName": "Rafiq Wallet",
            "attendeeEmail": "rafiq@example.com",
        },
    )
    assert reg_resp.status_code == 200

    resp = commerce_client.get_my_tickets(attendee_actor_id)
    assert resp.status_code == 200
    tickets = resp.json().get("tickets", [])
    assert len(tickets) >= 1
    assert any(t.get("event") for t in tickets)


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.tc("TC-19")
def test_gate_scanner_accepts_valid_qr_once_and_rejects_duplicate(
    reset_api_db: None,
    state_client: StateClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
    staff_actor_id: str,
) -> None:
    """Verify single-scan QR check-in marks VALID -> USED and rejects 2nd scan as ALREADY_USED."""
    reg = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": "evt-online-nextjs-clinic",
            "attendeeName": "Gate Guest",
            "attendeeEmail": f"gate.{uuid.uuid4().hex[:6]}@example.com",
        },
    )
    assert reg.status_code == 200
    ticket = reg.json()["result"]["ticket"]

    first_scan = commerce_client.validate_ticket_qr(
        qr_payload=ticket["qr_token"],
        staff_user_id=staff_actor_id,
        event_id=ticket["event_id"],
    )
    assert first_scan.status_code == 200
    assert first_scan.json().get("result") == "VALID"

    second_scan = commerce_client.validate_ticket_qr(
        qr_payload=ticket["qr_token"],
        staff_user_id=staff_actor_id,
        event_id=ticket["event_id"],
    )
    assert second_scan.status_code == 200
    assert second_scan.json().get("result") == "ALREADY_USED"


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-20")
def test_gate_scanner_rejects_missing_params_fake_qr_and_wrong_event(
    reset_api_db: None,
    state_client: StateClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
    staff_actor_id: str,
) -> None:
    """Verify /api/v1/tickets/validate rejects missing parameters (400), fake QR, and wrong event."""
    missing = commerce_client.validate_ticket_qr(
        qr_payload=None,
        staff_user_id=staff_actor_id,
        event_id="evt-dhaka-ai-summit",
    )
    assert missing.status_code == 400

    fake = commerce_client.validate_ticket_qr(
        qr_payload="FAKE-QR-DOES-NOT-EXIST",
        staff_user_id=staff_actor_id,
        event_id="evt-dhaka-ai-summit",
    )
    assert fake.status_code in {200, 404}
    if fake.status_code == 200:
        assert fake.json().get("result") in {"INVALID", "NOT_FOUND"}

    reg = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": "evt-online-nextjs-clinic",
            "attendeeName": "Wrong Event Guest",
            "attendeeEmail": "wrongevt@example.com",
        },
    )
    assert reg.status_code == 200
    ticket = reg.json()["result"]["ticket"]

    wrong_evt = commerce_client.validate_ticket_qr(
        qr_payload=ticket["qr_token"],
        staff_user_id=staff_actor_id,
        event_id="evt-dhaka-ai-summit",
    )
    assert wrong_evt.status_code in {200, 400, 403}
    if wrong_evt.status_code == 200:
        assert wrong_evt.json().get("result") in {"WRONG_EVENT", "INVALID", "INVALID_EVENT"}


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-21")
def test_unassigned_or_attendee_actor_blocked_from_gate_scan(
    reset_api_db: None,
    state_client: StateClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
) -> None:
    """Verify non-staff attendee cannot validate tickets at the gate."""
    reg = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": "evt-online-nextjs-clinic",
            "attendeeName": "RBAC Scan Guest",
            "attendeeEmail": "rbacscan@example.com",
        },
    )
    assert reg.status_code == 200
    ticket = reg.json()["result"]["ticket"]

    resp = commerce_client.validate_ticket_qr(
        qr_payload=ticket["qr_token"],
        staff_user_id=attendee_actor_id,
        event_id=ticket["event_id"],
    )
    assert resp.status_code in {401, 403}
