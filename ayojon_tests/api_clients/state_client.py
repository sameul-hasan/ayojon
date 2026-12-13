"""Client for /api/v1/state and /api/v1/roles governance endpoints."""

from __future__ import annotations

from typing import Any

import requests

from api_clients.base_client import BaseApiClient


class StateClient(BaseApiClient):
    """Dispatches domain state mutations and RBAC queries against local API middleware."""

    def get_roles(self) -> requests.Response:
        """Fetch dynamic database RBAC roles."""
        return self.get("/api/v1/roles")

    def update_admin_role(
        self,
        actor_user_id: str | None,
        payload: dict[str, Any],
    ) -> requests.Response:
        """Update role permissions via /api/v1/admin/roles."""
        return self.post("/api/v1/admin/roles", json=payload, actor_user_id=actor_user_id)

    def get_state(self) -> requests.Response:
        """Retrieve complete database state snapshot."""
        return self.get("/api/v1/state")

    def reset_seed(self) -> requests.Response:
        """Restore deterministic Bangladesh pilot seed state."""
        return self.post("/api/v1/state", json={"action": "RESET_SEED"})

    def dispatch_action(
        self,
        action: str,
        actor_user_id: str | None,
        payload: dict[str, Any] | None = None,
    ) -> requests.Response:
        """Invoke a named action on POST /api/v1/state."""
        body: dict[str, Any] = {
            "action": action,
            "payload": payload or {},
        }
        if actor_user_id is not None:
            body["actorUserId"] = actor_user_id
        return self.post("/api/v1/state", json=body, actor_user_id=actor_user_id)
