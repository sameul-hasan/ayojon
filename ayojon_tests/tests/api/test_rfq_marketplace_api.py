"""API tests for Venue RFQ submission and Provider Quotation RBAC (TC-27 to TC-29)."""

from __future__ import annotations

import pytest

from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-27")
def test_organizer_submits_venue_rfq_successfully(
    reset_api_db: None,
    state_client: StateClient,
    organizer_actor_id: str,
) -> None:
    """Verify ORGANIZER_OWNER can submit a structured venue RFQ."""
    resp = state_client.dispatch_action(
        "SUBMIT_VENUE_RFQ",
        organizer_actor_id,
        {
            "city": "Dhaka",
            "guestCount": 400,
            "budgetBdt": 200000,
            "eventTitle": "QA Tech Summit RFQ",
        },
    )
    assert resp.status_code == 200
    rfq = resp.json()["result"]
    assert rfq["status"] == "SUBMITTED"
    assert rfq["organizer_user_id"] == organizer_actor_id


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-28")
def test_attendee_blocked_from_submitting_venue_rfq(
    reset_api_db: None,
    state_client: StateClient,
    attendee_actor_id: str,
) -> None:
    """Verify non-organizer ATTENDEE receives 403 on SUBMIT_VENUE_RFQ."""
    resp = state_client.dispatch_action(
        "SUBMIT_VENUE_RFQ",
        attendee_actor_id,
        {"city": "Dhaka", "guestCount": 100},
    )
    assert resp.status_code == 403


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-29")
def test_venue_owner_submits_quotation_and_attendee_blocked(
    reset_api_db: None,
    state_client: StateClient,
    venue_actor_id: str,
    attendee_actor_id: str,
) -> None:
    """Verify VENUE_OWNER submits quotation (200) while ATTENDEE is blocked (403)."""
    ok_resp = state_client.dispatch_action(
        "SUBMIT_PROVIDER_QUOTATION",
        venue_actor_id,
        {
            "rfqId": "rfq-qa-001",
            "totalBdt": 145000,
            "notes": "Includes hall, AV, and catering",
        },
    )
    assert ok_resp.status_code == 200
    assert ok_resp.json()["result"]["status"] == "SUBMITTED"
    assert ok_resp.json()["result"]["provider_user_id"] == venue_actor_id

    bad_resp = state_client.dispatch_action(
        "SUBMIT_PROVIDER_QUOTATION",
        attendee_actor_id,
        {"rfqId": "rfq-qa-001", "totalBdt": 1000},
    )
    assert bad_resp.status_code == 403
