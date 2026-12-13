"""Client for ticket orders, sandbox payments, wallet, and gate scanner endpoints."""

from __future__ import annotations

from typing import Any

import requests

from api_clients.base_client import BaseApiClient


class CommerceClient(BaseApiClient):
    """Handles /api/v1/orders, /api/v1/payments/sandbox-confirm, and ticket/scanner calls."""

    def create_order(
        self,
        actor_user_id: str,
        payload: dict[str, Any],
        *,
        idempotency_key: str | None = None,
    ) -> requests.Response:
        """Create a paid ticket order."""
        headers = {"Idempotency-Key": idempotency_key} if idempotency_key else None
        return self.post("/api/v1/orders", json=payload, actor_user_id=actor_user_id, headers=headers)

    def sandbox_confirm_payment(
        self,
        order_id: str,
        *,
        provider: str = "BKASH_SANDBOX",
    ) -> requests.Response:
        """Trigger sandbox payment confirmation webhook for an order."""
        return self.post(
            "/api/v1/payments/sandbox-confirm",
            json={"orderId": order_id, "provider": provider},
        )

    def get_my_tickets(self, actor_user_id: str) -> requests.Response:
        """Fetch tickets owned by actorUserId."""
        return self.get("/api/v1/me/tickets", actor_user_id=actor_user_id)

    def get_my_orders(self, actor_user_id: str) -> requests.Response:
        """Fetch orders visible in local API state."""
        return self.get("/api/v1/me/orders", actor_user_id=actor_user_id)

    def validate_ticket_qr(
        self,
        *,
        qr_payload: str | None,
        staff_user_id: str | None,
        event_id: str | None,
    ) -> requests.Response:
        """Validate a ticket QR token at the event gate."""
        body: dict[str, Any] = {}
        if qr_payload is not None:
            body["qrPayload"] = qr_payload
        if staff_user_id is not None:
            body["staffUserId"] = staff_user_id
        if event_id is not None:
            body["eventId"] = event_id
        return self.post("/api/v1/tickets/validate", json=body)
