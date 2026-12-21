"use client";

import React, { useState, useEffect } from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, BellRing, CheckCircle2, CreditCard, Minus, Plus, ShieldCheck, Ticket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { computeTotals, MAX_TICKETS_PER_ORDER, type PublicTicketType } from "@/lib/public-events-shared";
import { clientJoinEventWaitlist } from "@/lib/client-api";
import { useAuth } from "@/lib/firebase/auth-context";
import { cn, formatBDT } from "@/lib/ui/cn";
import { DiagonalCornerBlooms } from "@/components/ui/AlponaPattern";

/**
 * Ticket selection and price preview. Availability and prices come from the backend;
 * the backend re-validates inventory and recomputes totals at order time.
 */
export function BookingPanel({
  tickets,
  checkoutHref,
  ended,
  eventId,
}: {
  tickets: PublicTicketType[];
  checkoutHref: string;
  ended: boolean;
  eventId?: string;
}) {
  const { currentUser } = useAuth();
  const firstAvailable = tickets.find((t) => t.remaining > 0);
  const [ticketId, setTicketId] = useState(firstAvailable?.id ?? "");
  const [qty, setQty] = useState(1);

  const [waitlistTier, setWaitlistTier] = useState<PublicTicketType | null>(null);
  const [wlName, setWlName] = useState(currentUser?.displayName || "");
  const [wlEmail, setWlEmail] = useState(currentUser?.email || "");
  const [wlStatus, setWlStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [wlSubmitting, setWlSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.displayName && !wlName) setWlName(currentUser.displayName);
    if (currentUser?.email && !wlEmail) setWlEmail(currentUser.email);
  }, [currentUser?.displayName, currentUser?.email]);

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !waitlistTier) return;
    setWlSubmitting(true);
    setWlStatus(null);
    try {
      await clientJoinEventWaitlist({
        eventId,
        ticketTypeId: waitlistTier.id,
        userId: currentUser?.uid || null,
        attendeeName: wlName,
        attendeeEmail: wlEmail,
      });
      setWlStatus({
        type: "success",
        text: `Added to waitlist for ${waitlistTier.name}! We will notify ${wlEmail} if seats open.`,
      });
      setWaitlistTier(null);
    } catch (err: any) {
      setWlStatus({ type: "error", text: err?.message || "Could not join waitlist." });
    } finally {
      setWlSubmitting(false);
    }
  };

  const selected = tickets.find((t) => t.id === ticketId);
  const maxQty = selected ? Math.max(1, Math.min(MAX_TICKETS_PER_ORDER, selected.remaining)) : 1;
  const isFree = selected?.priceMinor === 0;
  // Free registration issues exactly one ticket per registration
  const safeQty = isFree ? 1 : Math.min(qty, maxQty);
  const totals = selected ? computeTotals(selected.priceMinor, safeQty) : null;

  const pick = (t: PublicTicketType) => {
    if (t.remaining <= 0) return;
    setTicketId(t.id);
    const limit = Math.max(1, Math.min(MAX_TICKETS_PER_ORDER, t.remaining));
    setQty((q) => Math.min(q, limit));
  };

  const href = selected
    ? `${checkoutHref}${checkoutHref.includes("?") ? "&" : "?"}ticket=${encodeURIComponent(selected.id)}&qty=${safeQty}`
    : checkoutHref;

  return (
    <Card
      id="booking"
      className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface/95 p-5 shadow-card backdrop-blur-md dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 sm:p-6"
    >
      <DiagonalCornerBlooms className="text-[#1E40AF]/18 dark:text-[#93C5FD]/32" />
      <div className="relative z-10">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
          <Ticket className="size-5 text-brand-600" aria-hidden /> Select Tickets
        </h2>
        {ended ? (
          <Badge tone="neutral">Event Ended</Badge>
        ) : selected?.priceMinor === 0 ? (
          <Badge tone="success">Free Entry</Badge>
        ) : (
          <Badge tone="brand">Official Ticketing</Badge>
        )}
      </div>

      {tickets.length === 0 ? (
        <div className="py-6 text-center">
          <Ticket className="mx-auto size-8 text-ink-muted/40" />
          <p className="mt-2 text-sm text-ink-muted">Tickets are not available for this event yet.</p>
        </div>
      ) : (
        <>
          <fieldset className="mt-4 space-y-2.5">
            <legend className="sr-only">Choose a ticket type</legend>
            {tickets.map((t) => {
              const soldOut = t.remaining <= 0;
              const active = t.id === ticketId;
              const isUrgent = !soldOut && t.remaining > 0 && t.remaining <= 10;

              return (
                <label
                  key={t.id}
                  className={cn(
                    "relative flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-150",
                    active
                      ? "border-brand-600 bg-brand-50/70 shadow-sm ring-1 ring-brand-500/20 dark:border-[#60A5FA] dark:bg-[#1E3A8A]/35"
                      : "border-line bg-surface/90 hover:border-brand-300 hover:bg-canvas-alt dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-[#60A5FA]/45",
                    soldOut && "cursor-not-allowed opacity-55 hover:border-line hover:bg-surface"
                  )}
                >
                  <input
                    type="radio"
                    name="ticket"
                    value={t.id}
                    checked={active}
                    disabled={soldOut}
                    onChange={() => pick(t)}
                    className="mt-1 size-4 accent-brand-600 focus:ring-brand-500"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{t.name}</span>
                      <span className="shrink-0 text-sm font-bold text-brand-700 tabular-nums">
                        {t.priceMinor === 0 ? "Free" : formatBDT(t.priceMinor)}
                      </span>
                    </span>
                    {t.description && <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{t.description}</span>}
                    <span className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      {soldOut ? (
                        <>
                          <Badge tone="danger">Sold out</Badge>
                          {eventId && !ended && (
                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.preventDefault();
                                setWlStatus(null);
                                setWaitlistTier(t);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 cursor-pointer"
                            >
                              <BellRing className="size-3" />
                              <span>Join Waitlist</span>
                            </button>
                          )}
                        </>
                      ) : isUrgent ? (
                        <Badge tone="warning">Only {t.remaining} left</Badge>
                      ) : (
                        <span className="text-xs font-medium text-ink-muted">{t.remaining} seats available</span>
                      )}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          {selected && totals && !ended && (
            <>
              {!isFree && (
                <div className="mt-5 flex items-center justify-between rounded-xl bg-canvas-alt/70 p-3">
                  <div>
                    <span id="qty-label" className="text-sm font-semibold text-ink">
                      Quantity
                    </span>
                    <p className="text-xs text-ink-muted">Max {maxQty} per order</p>
                  </div>
                  <div className="flex items-center gap-1.5" role="group" aria-labelledby="qty-label">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={safeQty <= 1}
                      onClick={() => setQty(safeQty - 1)}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink transition hover:bg-canvas-alt disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="size-4" />
                    </button>
                    <output aria-live="polite" className="w-9 text-center text-sm font-bold text-ink tabular-nums">
                      {safeQty}
                    </output>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={safeQty >= maxQty}
                      onClick={() => setQty(safeQty + 1)}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink transition hover:bg-canvas-alt disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="mt-5 rounded-xl border border-line/80 bg-surface/90 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Order Breakdown</p>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
                    ৳0 Attendee Fee
                  </span>
                </div>
                <dl className="mt-2.5 space-y-1.5 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <dt>
                      {safeQty} × {selected.name}
                    </dt>
                    <dd className="font-medium text-ink tabular-nums">{isFree ? "৳0" : formatBDT(totals.subtotalMinor)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink">
                    <dt>Subtotal</dt>
                    <dd className="text-brand-700 dark:text-[#93C5FD] tabular-nums">
                      {totals.totalMinor === 0 ? "Free" : formatBDT(totals.totalMinor)}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}

          {ended ? (
            <div className="mt-4 rounded-xl bg-canvas-alt p-3.5 text-center text-sm font-medium text-ink-muted">
              This event has ended.
            </div>
          ) : selected ? (
            <Link
              href={href}
              className="btn-aurora mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-btn px-5 text-sm font-semibold transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <span>
                {isFree
                  ? "Register for Free"
                  : `Continue to Checkout · ${formatBDT(totals?.totalMinor ?? selected.priceMinor * safeQty)}`}
              </span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <div className="mt-4 rounded-xl bg-red-50 p-3.5 text-center text-sm font-medium text-danger">
              All tickets for this event are sold out.
            </div>
          )}

          {waitlistTier && eventId && !ended && (
            <form
              onSubmit={handleJoinWaitlist}
              className="mt-4 rounded-xl border border-brand-200 bg-brand-50/70 p-3.5 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <p className="font-bold text-ink">Waitlist: {waitlistTier.name}</p>
                <button
                  type="button"
                  onClick={() => setWaitlistTier(null)}
                  className="text-ink-muted hover:text-ink underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <input
                type="text"
                required
                value={wlName}
                onChange={(e) => setWlName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
              />
              <input
                type="email"
                required
                value={wlEmail}
                onChange={(e) => setWlEmail(e.target.value)}
                placeholder="Email for priority seat alert"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={wlSubmitting}
                className="btn-aurora w-full rounded-btn py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {wlSubmitting ? "Joining..." : "Confirm Priority Waitlist"}
              </button>
            </form>
          )}

          {wlStatus && (
            <div
              className={cn(
                "mt-3 rounded-xl border p-3 text-xs font-medium",
                wlStatus.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              )}
            >
              {wlStatus.text}
            </div>
          )}

          {/* Reassurance & Bangladeshi MFS Trust */}
          <div className="mt-4 space-y-2.5 border-t border-line/80 pt-4 text-xs text-ink-muted">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              <span>Instant tamper-proof QR pass issued to your wallet (works offline at the gate).</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <CreditCard className="size-3.5 shrink-0 text-ink-muted mr-0.5" aria-hidden />
              <span className="rounded-md border border-pink-200 bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-pink-700 dark:border-pink-500/30 dark:bg-pink-950/40 dark:text-pink-300">
                bKash
              </span>
              <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-950/40 dark:text-orange-300">
                Nagad
              </span>
              <span className="rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:border-purple-500/30 dark:bg-purple-950/40 dark:text-purple-300">
                Rocket
              </span>
              <span className="rounded-md border border-line bg-canvas-alt px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                Cards
              </span>
            </div>
          </div>
        </>
      )}
      </div>
    </Card>
  );
}
