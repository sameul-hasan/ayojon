"""Client for /api/sso and /api/rag-chat serverless endpoints."""

from __future__ import annotations

from typing import Any

import requests

from api_clients.base_client import BaseApiClient


class ServicesClient(BaseApiClient):
    """Handles cross-subdomain SSO and Live-DB AI Event Assistant calls."""

    def sso_get(self, *, headers: dict[str, str] | None = None) -> requests.Response:
        """Probe SSO session state via GET /api/sso."""
        return self.get("/api/sso", headers=headers)

    def sso_post(
        self,
        *,
        json: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> requests.Response:
        """Sync Firebase ID token to SSO cookie via POST /api/sso."""
        return self.post("/api/sso", json=json or {}, headers=headers)

    def sso_delete(self, *, headers: dict[str, str] | None = None) -> requests.Response:
        """Clear cross-subdomain SSO cookie via DELETE /api/sso."""
        return self.delete("/api/sso", headers=headers)

    def rag_chat(
        self,
        *,
        message: str,
        mode: str = "planner",
        history: list[dict[str, str]] | None = None,
    ) -> requests.Response:
        """Query Live-DB AI Event Assistant via POST /api/rag-chat."""
        return self.post(
            "/api/rag-chat",
            json={
                "query": message,
                "mode": mode,
                "history": history or [],
            },
            timeout=30.0,
        )
