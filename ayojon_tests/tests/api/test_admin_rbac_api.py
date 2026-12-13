"""API tests for Admin Console, RBAC permissions, privilege escalation, and suspension."""

from __future__ import annotations

import pytest

from api_clients.state_client import StateClient


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-33")
def test_cross_user_private_resource_access_blocked_403(
    reset_api_db: None,
    state_client: StateClient,
    competitor_organizer_id: str,
) -> None:
    """Verify CHECK_RESOURCE_ACCESS blocks cross-user private ticket inspection with 403."""
    db_state = state_client.get_state().json()
    tickets = db_state.get("tickets", [])
    assert len(tickets) >= 1
    target_ticket_id = tickets[0]["id"]

    resp = state_client.dispatch_action(
        "CHECK_RESOURCE_ACCESS",
        competitor_organizer_id,
        {"resourceType": "TICKET", "resourceId": target_ticket_id},
    )
    assert resp.status_code == 403


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.admin
@pytest.mark.tc("TC-34")
def test_roles_endpoint_and_non_admin_mutation_blocked(
    reset_api_db: None,
    state_client: StateClient,
    attendee_actor_id: str,
) -> None:
    """Verify GET /api/v1/roles succeeds while unauthenticated/non-admin POST is blocked."""
    get_resp = state_client.get_roles()
    assert get_resp.status_code == 200
    assert len(get_resp.json().get("roles", [])) >= 1

    unauth = state_client.update_admin_role(None, {"roleCode": "ATTENDEE", "permissions": []})
    assert unauth.status_code == 401

    non_admin = state_client.update_admin_role(
        attendee_actor_id, {"roleCode": "ATTENDEE", "permissions": []}
    )
    assert non_admin.status_code == 403


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.admin
@pytest.mark.tc("TC-35")
def test_admin_updates_role_permissions_and_missing_fields_return_400(
    reset_api_db: None,
    state_client: StateClient,
    admin_actor_id: str,
) -> None:
    """Verify admin role permission updates succeed (200) and missing fields return 400."""
    bad = state_client.update_admin_role(admin_actor_id, {"roleCode": "ATTENDEE"})
    assert bad.status_code == 400

    roles = state_client.get_roles().json()["roles"]
    attendee_role = next(r for r in roles if r["code"].upper() == "ATTENDEE")
    ok = state_client.update_admin_role(
        admin_actor_id,
        {
            "roleCode": attendee_role["code"],
            "permissions": attendee_role["permissions"],
        },
    )
    assert ok.status_code == 200
    assert ok.json().get("success") is True


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.admin
@pytest.mark.tc("TC-36")
def test_privilege_escalation_blocked_and_admin_update_succeeds(
    reset_api_db: None,
    state_client: StateClient,
    attendee_actor_id: str,
    admin_actor_id: str,
) -> None:
    """Verify non-admin UPDATE_USER_ROLE is rejected (403) while admin update succeeds (200)."""
    esc = state_client.dispatch_action(
        "UPDATE_USER_ROLE",
        attendee_actor_id,
        {"targetUserId": attendee_actor_id, "newRole": "SUPER_ADMIN"},
    )
    assert esc.status_code == 403

    ok = state_client.dispatch_action(
        "UPDATE_USER_ROLE",
        admin_actor_id,
        {"targetUserId": attendee_actor_id, "newRole": "ORGANIZER_OWNER"},
    )
    assert ok.status_code == 200
    assert ok.json()["result"]["platform_role"] == "ORGANIZER_OWNER"


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.admin
@pytest.mark.tc("TC-37")
def test_admin_suspends_user_blocking_subsequent_mutations(
    reset_api_db: None,
    state_client: StateClient,
    attendee_actor_id: str,
    admin_actor_id: str,
) -> None:
    """Verify SUSPEND_USER blocks subsequent mutations from the suspended user with 403."""
    susp = state_client.dispatch_action(
        "SUSPEND_USER",
        admin_actor_id,
        {"targetUserId": attendee_actor_id, "reason": "Automated QA test"},
    )
    assert susp.status_code == 200
    assert susp.json()["result"]["status"] == "SUSPENDED"

    blocked = state_client.dispatch_action(
        "REGISTER_FREE",
        attendee_actor_id,
        {"eventId": "evt-online-nextjs-clinic"},
    )
    assert blocked.status_code == 403
