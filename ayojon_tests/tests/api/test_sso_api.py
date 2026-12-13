"""API tests for /api/sso cross-subdomain CSRF and session lifecycle (TC-05, TC-06)."""

from __future__ import annotations

import pytest

from api_clients.services_client import ServicesClient


@pytest.mark.api
@pytest.mark.smoke
@pytest.mark.tc("TC-05")
@pytest.mark.parametrize(
    "method,headers",
    [
        ("POST", {"Origin": "https://evil.com"}),
        ("GET", {"Origin": "https://ayojon.select.evil.com"}),
        ("DELETE", {"Origin": "http://ayojon.select"}),
        ("POST", {"Origin": "https://ayojon.select", "Sec-Fetch-Site": "cross-site"}),
        ("GET", {"Sec-Fetch-Site": "cross-site"}),
        ("POST", {"Referer": "https://evil.com/csrf"}),
    ],
)
def test_sso_rejects_untrusted_origin_and_cross_site_requests(
    services_client: ServicesClient,
    method: str,
    headers: dict[str, str],
) -> None:
    """Verify /api/sso enforces Origin and Sec-Fetch-Site guards returning HTTP 403."""
    if method == "GET":
        resp = services_client.sso_get(headers=headers)
    elif method == "POST":
        resp = services_client.sso_post(json={"idToken": "dummy"}, headers=headers)
    else:
        resp = services_client.sso_delete(headers=headers)

    assert resp.status_code == 403
    assert resp.json().get("ok") is False


@pytest.mark.api
@pytest.mark.regression
@pytest.mark.tc("TC-06")
def test_sso_trusted_localhost_lifecycle(services_client: ServicesClient) -> None:
    """Verify GET, invalid POST, and DELETE /api/sso behavior from trusted localhost."""
    trusted = {"Origin": "http://localhost:5173", "Sec-Fetch-Site": "same-origin"}

    get_resp = services_client.sso_get(headers=trusted)
    assert get_resp.status_code == 200
    assert get_resp.json().get("ok") is True

    post_missing = services_client.sso_post(json={}, headers=trusted)
    if post_missing.json().get("configured") is False:
        assert post_missing.status_code == 200
    else:
        assert post_missing.status_code == 400

    del_resp = services_client.sso_delete(headers=trusted)
    assert del_resp.status_code == 200
    assert del_resp.json().get("ok") is True
