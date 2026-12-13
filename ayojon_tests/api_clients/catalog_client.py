"""Client for public event and venue catalog REST endpoints."""

from __future__ import annotations

import requests

from api_clients.base_client import BaseApiClient


class CatalogClient(BaseApiClient):
    """Handles /api/v1/events and /api/v1/venues calls."""

    def list_events(self, *, category: str | None = None, search: str | None = None) -> requests.Response:
        """List published public events with optional filters."""
        params: dict[str, str] = {}
        if category:
            params["category"] = category
        if search:
            params["search"] = search
        return self.get("/api/v1/events", params=params)

    def get_event(self, slug_or_id: str) -> requests.Response:
        """Fetch single event details by slug or ID."""
        return self.get(f"/api/v1/events/{slug_or_id}")

    def get_event_attendees(
        self,
        slug_or_id: str,
        actor_user_id: str | None,
        *,
        fmt: str | None = None,
    ) -> requests.Response:
        """Fetch event attendee roster (JSON or CSV) for authorized organizer."""
        params = {"format": fmt} if fmt else None
        return self.get(
            f"/api/v1/events/{slug_or_id}/attendees",
            params=params,
            actor_user_id=actor_user_id,
        )

    def list_venues(self) -> requests.Response:
        """List partner venues."""
        return self.get("/api/v1/venues")

    def get_venue(self, slug_or_id: str) -> requests.Response:
        """Fetch single venue profile by slug or ID."""
        return self.get(f"/api/v1/venues/{slug_or_id}")
