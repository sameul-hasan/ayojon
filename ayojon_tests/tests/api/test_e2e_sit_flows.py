"""End-to-end System Integration Tests (SIT-01 to SIT-06) across Ayojon modules."""

from __future__ import annotations

import uuid

import pytest

from api_clients.catalog_client import CatalogClient
from api_clients.commerce_client import CommerceClient
from api_clients.services_client import ServicesClient
from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.sit("SIT-01")
def test_sit_01_auth_sso_and_rbac_enforcement(
    reset_api_db: None,
    state_client: StateClient,
    services_client: ServicesClient,
    attendee_actor_id: str,
    admin_actor_id: str,
) -> None:
    """SIT-01: Verify SSO origin guard, non-admin role blocks, and admin RBAC execution."""
    evil_sso = services_client.sso_post(json={"idToken": "x"}, headers={"Origin": "https://evil.com"})
    assert evil_sso.status_code == 403

    esc = state_client.dispatch_action(
        "UPDATE_USER_ROLE",
        attendee_actor_id,
        {"targetUserId": attendee_actor_id, "newRole": "SUPER_ADMIN"},
    )
    assert esc.status_code == 403

    ok_role = state_client.dispatch_action(
        "UPDATE_USER_ROLE",
        admin_actor_id,
        {"targetUserId": attendee_actor_id, "newRole": "ATTENDEE"},
    )
    assert ok_role.status_code == 200


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.sit("SIT-02")
def test_sit_02_discovery_free_registration_wallet_and_qr_gate(
    reset_api_db: None,
    catalog_client: CatalogClient,
    state_client: StateClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
    staff_actor_id: str,
) -> None:
    """SIT-02: Discovery -> Free Registration -> Wallet -> Single-Scan Gate Check-In."""
    ev_resp = catalog_client.get_event("evt-online-nextjs-clinic")
    assert ev_resp.status_code == 200
    event_id = ev_resp.json()["event"]["id"]

    reg = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {
            "eventId": event_id,
            "attendeeName": "SIT02 Attendee",
            "attendeeEmail": f"sit02.{uuid.uuid4().hex[:6]}@example.com",
        },
    )
    assert reg.status_code == 200
    qr_token = reg.json()["result"]["ticket"]["qr_token"]

    wallet = commerce_client.get_my_tickets(attendee_actor_id)
    assert wallet.status_code == 200
    assert any(t.get("qr_token") == qr_token for t in wallet.json()["tickets"])

    scan1 = commerce_client.validate_ticket_qr(
        qr_payload=qr_token, staff_user_id=staff_actor_id, event_id=event_id
    )
    assert scan1.status_code == 200 and scan1.json()["result"] == "VALID"

    scan2 = commerce_client.validate_ticket_qr(
        qr_payload=qr_token, staff_user_id=staff_actor_id, event_id=event_id
    )
    assert scan2.status_code == 200 and scan2.json()["result"] == "ALREADY_USED"


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.sit("SIT-03")
def test_sit_03_organizer_draft_package_payment_and_public_catalog(
    reset_api_db: None,
    state_client: StateClient,
    catalog_client: CatalogClient,
    organizer_actor_id: str,
) -> None:
    """SIT-03: Draft creation -> BASIC package confirm -> public catalog publication."""
    draft = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": f"SIT03 Integration Summit {uuid.uuid4().hex[:6]}",
            "description": "SIT-03 integration test event.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 200,
            "isOnline": True,
        },
    ).json()["result"]

    assert all(e["slug"] != draft["slug"] for e in catalog_client.list_events().json()["events"])

    pkg = state_client.dispatch_action(
        "PURCHASE_PACKAGE_AND_VERIFY",
        organizer_actor_id,
        {"eventId": draft["id"], "packageCode": "BASIC", "autoPublish": True},
    )
    assert pkg.status_code == 200
    assert pkg.json()["result"]["publishedEvent"]["status"] == "PUBLISHED"
    assert any(e["slug"] == draft["slug"] for e in catalog_client.list_events().json()["events"])


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.sit("SIT-04")
def test_sit_04_paid_checkout_idempotent_confirm_and_gate_scan(
    reset_api_db: None,
    catalog_client: CatalogClient,
    commerce_client: CommerceClient,
    attendee_actor_id: str,
    staff_actor_id: str,
) -> None:
    """SIT-04: Paid order -> idempotent confirm -> issued ticket -> valid gate check-in."""
    event = catalog_client.get_event("dhaka-ai-cloud-summit-2026").json()["event"]
    paid_tt = next(t for t in event["ticket_types"] if t["price_minor"] > 0)
    buyer_email = f"sit04.{uuid.uuid4().hex[:6]}@example.com"

    order = commerce_client.create_order(
        attendee_actor_id,
        {
            "eventId": event["id"],
            "items": [{"ticketTypeId": paid_tt["id"], "quantity": 1}],
            "attendee": {
                "name": "SIT04 Buyer",
                "email": buyer_email,
            },
        },
        idempotency_key=f"sit04-{uuid.uuid4().hex[:8]}",
    ).json()["order"]

    confirm = commerce_client.sandbox_confirm_payment(order["id"])
    assert confirm.status_code == 200
    assert confirm.json()["result"]["order"]["status"] == "PAID"

    tickets = commerce_client.get_my_tickets(attendee_actor_id).json()["tickets"]
    minted = next(t for t in tickets if t.get("attendee_email") == buyer_email)
    scan = commerce_client.validate_ticket_qr(
        qr_payload=minted["qr_token"], staff_user_id=staff_actor_id, event_id=event["id"]
    )
    assert scan.status_code == 200 and scan.json()["result"] == "VALID"


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.sit("SIT-05")
def test_sit_05_venue_rfq_to_provider_quotation_and_rbac(
    reset_api_db: None,
    catalog_client: CatalogClient,
    state_client: StateClient,
    organizer_actor_id: str,
    venue_actor_id: str,
    attendee_actor_id: str,
) -> None:
    """SIT-05: Venue catalog -> Organizer RFQ -> Venue Owner quotation -> Attendee 403 block."""
    assert catalog_client.list_venues().status_code == 200

    rfq = state_client.dispatch_action(
        "SUBMIT_VENUE_RFQ",
        organizer_actor_id,
        {"city": "Dhaka", "guestCount": 350, "budgetBdt": 180000},
    )
    assert rfq.status_code == 200
    rfq_id = rfq.json()["result"]["id"]

    quote = state_client.dispatch_action(
        "SUBMIT_PROVIDER_QUOTATION",
        venue_actor_id,
        {"rfqId": rfq_id, "totalBdt": 165000},
    )
    assert quote.status_code == 200

    blocked = state_client.dispatch_action(
        "SUBMIT_VENUE_RFQ",
        attendee_actor_id,
        {"city": "Dhaka", "guestCount": 50},
    )
    assert blocked.status_code == 403


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.sit("SIT-06")
def test_sit_06_full_platform_cross_module_integration(
    reset_api_db: None,
    services_client: ServicesClient,
    catalog_client: CatalogClient,
    state_client: StateClient,
    commerce_client: CommerceClient,
    organizer_actor_id: str,
    attendee_actor_id: str,
    staff_actor_id: str,
    admin_actor_id: str,
) -> None:
    """SIT-06: Big-bang verification spanning AI RAG, SSO, Org Publish, Registration, Gate, and Admin."""
    assert services_client.rag_chat(message="Suggest Dhaka tech venues for 250 guests").status_code == 200
    assert services_client.sso_get(headers={"Origin": "http://localhost:5173"}).status_code == 200

    draft = state_client.dispatch_action(
        "CREATE_EVENT_DRAFT",
        organizer_actor_id,
        {
            "organizationId": "org-buet-cc",
            "categoryId": "cat-tech",
            "title": f"SIT06 Full Stack Fest {uuid.uuid4().hex[:6]}",
            "description": "SIT-06 big-bang integration test.",
            "startsAt": "2026-12-20T10:00:00.000Z",
            "endsAt": "2026-12-20T18:00:00.000Z",
            "capacity": 50,
            "isOnline": True,
            "ticketTypes": [{"name": "Free Pass", "priceMinor": 0, "capacity": 50}],
        },
    ).json()["result"]

    assert state_client.dispatch_action(
        "PURCHASE_PACKAGE_AND_VERIFY",
        organizer_actor_id,
        {"eventId": draft["id"], "packageCode": "BASIC", "autoPublish": True},
    ).status_code == 200
    assert catalog_client.get_event(draft["slug"]).status_code == 200

    reg = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {"eventId": draft["id"], "attendeeName": "SIT06 User", "attendeeEmail": "sit06@example.com"},
    ).json()["result"]

    scan = commerce_client.validate_ticket_qr(
        qr_payload=reg["ticket"]["qr_token"],
        staff_user_id=staff_actor_id,
        event_id=draft["id"],
    )
    assert scan.status_code == 200 and scan.json()["result"] == "VALID"
    assert state_client.get_roles().status_code == 200
    assert state_client.dispatch_action(
        "UPDATE_USER_ROLE",
        admin_actor_id,
        {"targetUserId": attendee_actor_id, "newRole": "ATTENDEE"},
    ).status_code == 200
