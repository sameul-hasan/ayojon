"""Negative/boundary API tests and live static presentation/SRS asset checks."""

from __future__ import annotations

import pytest

from api_clients.catalog_client import CatalogClient
from api_clients.commerce_client import CommerceClient
from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-47")
def test_negative_order_quantity_invalid_qr_and_unauthorized_publish(
    reset_api_db,
    catalog_client: CatalogClient,
    commerce_client: CommerceClient,
    state_client: StateClient,
    attendee_actor_id: str,
    competitor_organizer_id: str,
) -> None:
    """Verify zero quantity order, invalid QR token, and cross-tenant event publish are rejected."""
    evt_resp = catalog_client.get_event("dhaka-ai-cloud-summit-2026")
    assert evt_resp.status_code == 200
    paid_event = evt_resp.json()["event"]
    paid_tt = next(t for t in paid_event["ticket_types"] if t["price_minor"] > 0)

    # 1. Zero quantity order rejected (400)
    bad_order = commerce_client.create_order(
        attendee_actor_id,
        {
            "eventId": paid_event["id"],
            "items": [{"ticketTypeId": paid_tt["id"], "quantity": 0}],
            "attendee": {"name": "QA Buyer", "email": "qa.zero@example.com"},
        },
    )
    assert bad_order.status_code in {400, 422}

    # 2. Invalid QR token returns INVALID
    bad_scan = commerce_client.validate_ticket_qr(
        qr_payload="FORGED-QR-TOKEN-XYZ",
        staff_user_id="usr-staff-mehedi",
        event_id=paid_event["id"],
    )
    assert bad_scan.status_code in {200, 404}
    if bad_scan.status_code == 200:
        assert bad_scan.json().get("result") == "INVALID"

    # 3. Cross-tenant organizer cannot publish another organizer's event
    unauth_pub = state_client.dispatch_action(
        "PUBLISH_EVENT",
        competitor_organizer_id,
        {"eventId": paid_event["id"]},
    )
    assert unauth_pub.status_code in {400, 403, 404}


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.tc("TC-48")
@pytest.mark.sit("SIT-07")
def test_live_presentation_and_srs_static_assets_audit(
    base_url: str,
    state_client: StateClient,
) -> None:
    """Verify Vite serves SRS markdown, PDF, all 17 diagrams, and all 3 testing CSVs with HTTP 200."""
    assets = [
        "/present/AYOJON_SRS.md",
        "/present/AYOJON_SRS.pdf",
        "/present/testing/aayojon-manual-ui-test-cases.csv",
        "/present/testing/aayojon-manual-ui-test-execution.csv",
        "/present/testing/aayojon-sit-and-defect-report.csv",
        "/present/diagrams/01-system-architecture.svg",
        "/present/diagrams/02a-block-platform-owner.svg",
        "/present/diagrams/02b-block-organization-owner.svg",
        "/present/diagrams/02c-block-checkin-staff.svg",
        "/present/diagrams/02d-block-event-participant.svg",
        "/present/diagrams/03-use-case-diagram.svg",
        "/present/diagrams/04-dfd-level-0.svg",
        "/present/diagrams/05-dfd-level-1.svg",
        "/present/diagrams/05b-ai-pipeline.svg",
        "/present/diagrams/06-activity-diagram.svg",
        "/present/diagrams/07a-seq-user-registration-login.png",
        "/present/diagrams/07b-seq-event-creation.png",
        "/present/diagrams/07c-seq-event-browsing-selection.png",
        "/present/diagrams/07d-seq-event-booking-registration.png",
        "/present/diagrams/07e-seq-payment-processing.png",
        "/present/diagrams/07f-seq-admin-management.png",
        "/present/diagrams/08-class-diagram.png",
        "/present/diagrams/09-erd.svg",
    ]
    for asset in assets:
        resp = state_client.session.get(f"{base_url}{asset}", timeout=10)
        assert resp.status_code == 200, f"Asset {asset} returned {resp.status_code}"
        assert len(resp.content) > 100, f"Asset {asset} is unexpectedly empty"
