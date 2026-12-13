"""Base HTTP client wrapper around requests.Session for Ayojon API tests."""

from __future__ import annotations

from typing import Any

import requests


class BaseApiClient:
    """Reusable HTTP client supporting base URL, timeouts, and actor headers."""

    def __init__(self, base_url: str, timeout: float = 15.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.session = requests.Session()
        if "localhost" in self.base_url or "127.0.0.1" in self.base_url:
            self.session.trust_env = False

    def _headers(
        self,
        actor_user_id: str | None = None,
        extra_headers: dict[str, str] | None = None,
    ) -> dict[str, str]:
        headers: dict[str, str] = {"Content-Type": "application/json"}
        if actor_user_id:
            headers["X-Actor-User-Id"] = actor_user_id
        if extra_headers:
            headers.update(extra_headers)
        return headers

    def get(
        self,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        actor_user_id: str | None = None,
        headers: dict[str, str] | None = None,
    ) -> requests.Response:
        """Send an HTTP GET request."""
        return self.session.get(
            f"{self.base_url}{path}",
            params=params,
            headers=self._headers(actor_user_id, headers),
            timeout=self.timeout,
        )

    def post(
        self,
        path: str,
        *,
        json: dict[str, Any] | None = None,
        actor_user_id: str | None = None,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
    ) -> requests.Response:
        """Send an HTTP POST request."""
        return self.session.post(
            f"{self.base_url}{path}",
            json=json,
            headers=self._headers(actor_user_id, headers),
            timeout=timeout if timeout is not None else self.timeout,
        )

    def delete(
        self,
        path: str,
        *,
        actor_user_id: str | None = None,
        headers: dict[str, str] | None = None,
    ) -> requests.Response:
        """Send an HTTP DELETE request."""
        return self.session.delete(
            f"{self.base_url}{path}",
            headers=self._headers(actor_user_id, headers),
            timeout=self.timeout,
        )
