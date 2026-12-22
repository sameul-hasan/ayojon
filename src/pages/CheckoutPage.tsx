"use client";

import React from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Link } from "@/components/ui/Link";
import { Ticket, ArrowLeft, Loader2 } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutFlow } from "@/components/event/CheckoutFlow";
import { useEventDetail } from "@/lib/client-api";
import type { PublicEventDetail } from "@/lib/public-events-shared";

export function CheckoutPage({
  forcedSlug,
  preloadedEvent,
  isSubdomainMicrosite = false,
}: {
  forcedSlug?: string;
  preloadedEvent?: PublicEventDetail | null;
  isSubdomainMicrosite?: boolean;
} = {}) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const ticketId = searchParams.get("ticket") || undefined;
  const qtyParam = parseInt(searchParams.get("qty") || "1", 10);
  const qty = Number.isFinite(qtyParam) && qtyParam > 0 ? qtyParam : 1;

  const effectiveSlug = forcedSlug || slug || "";
  const { eventDetail: event, loading, error } = useEventDetail(effectiveSlug, preloadedEvent);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-8 text-brand-500 animate-spin" />
            <p className="text-sm font-medium text-ink-muted">Loading checkout session...</p>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="max-w-md w-full text-center rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-8 shadow-card">
            <div className="size-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4">
              <Ticket className="size-8" />
            </div>
            <h1 className="text-2xl font-bold text-ink">Event Not Found</h1>
            <p className="mt-2 text-sm text-ink-muted">
              The event you are trying to book tickets for could not be found or has ended.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/events"
                className="btn-aurora inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition"
              >
                <ArrowLeft className="size-4" />
                <span>Browse All Events</span>
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <PublicNavbar />

        <main className="flex-1">
          <CheckoutFlow
            event={{
              id: event.id,
              slug: event.slug,
              title: event.title,
              startsAt: event.startsAt,
              venueName: event.venueName || (event.isOnline ? "Online Live Stream" : "Dhaka, Bangladesh"),
              city: event.city || "Dhaka",
              isOnline: event.isOnline,
            }}
            tickets={event.tickets}
            initialTicketId={ticketId}
            initialQty={qty}
            ended={event.hasEnded || false}
            backToEventHref={isSubdomainMicrosite ? "/" : `/events/${event.slug}`}
          />
        </main>

        <PublicFooter />
      </div>
    </ProtectedRoute>
  );
}

export default CheckoutPage;

