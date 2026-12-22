"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/ui/Link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BellRing,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Edit2,
  Lock,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Ticket,
  User,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AlponaRosette, CornerQuarterMandalas, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { computeTotals, MAX_TICKETS_PER_ORDER, type PublicTicketType } from "@/lib/public-events-shared";
import { cn, formatBDT } from "@/lib/ui/cn";
import { useAuth } from "@/lib/firebase/auth-context";
import { isLocalDevHost, isPreviewTunnelHost } from "@/lib/domain-routing";
import {
  getEffectivePlatformPaymentAccounts,
  formatReceivingAccountSummary,
} from "@/lib/commission";
import type { PlatformPaymentAccountsMap, ReceivingAccount } from "@/lib/types";
import {
  clientCreateTicketOrder,
  clientGetMyOrders,
  clientRegisterFreeEvent,
  clientSandboxConfirmPayment,
  clientSubmitPaymentProof,
  fetchDatabaseState,
  subscribeToDbChanges,
} from "@/lib/client-api";

function isStaticHostingFallback(res: Response): boolean {
  const ct = res.headers.get("content-type") || "";
  return res.status === 404 || res.status === 405 || (res.ok && !ct.includes("application/json"));
}

const STEPS = [
  { id: 1, label: "Tickets & Details" },
  { id: 2, label: "Payment" },
  { id: 3, label: "Confirmed Pass" },
] as const;

interface CheckoutEvent {
  id: string;
  slug: string;
  title: string;
  startsAt: string;
  venueName: string;
  city: string;
  isOnline: boolean;
}

type OrderStatus = "PENDING" | "AWAITING_VERIFICATION" | "PAID" | "FAILED" | "REFUNDED" | "CANCELLED";

interface OrderLite {
  id: string;
  status: OrderStatus;
  total_minor: number;
  payment_reference?: string;
  sender_number?: string;
  rejection_reason?: string;
}

type ProviderChoice = "BKASH_SANDBOX" | "NAGAD_SANDBOX" | "SSLCOMMERZ_SANDBOX";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+?88)?01[3-9]\d{8}$/;

async function readError(res: Response): Promise<string> {
  try {
    const json = await res.json();
    return json?.error?.message || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

function sessionNonce(): string {
  try {
    let n = window.sessionStorage.getItem("aayojon:checkout-nonce");
    if (!n) {
      n = crypto.randomUUID();
      window.sessionStorage.setItem("aayojon:checkout-nonce", n);
    }
    return n;
  } catch {
    return "no-storage";
  }
}

export function CheckoutFlow({
  event,
  tickets,
  initialTicketId,
  initialQty,
  ended,
  backToEventHref,
}: {
  event: CheckoutEvent;
  tickets: PublicTicketType[];
  initialTicketId?: string;
  initialQty?: number;
  ended: boolean;
  backToEventHref?: string;
}) {
  const { currentUser: authUser } = useAuth();
  const buyerId = authUser?.uid || "";
  const resolvedEventHref = backToEventHref || `/events/${event.slug}`;

  const canUseSandboxConfirm =
    typeof window !== "undefined" &&
    (isLocalDevHost(window.location.hostname) || isPreviewTunnelHost(window.location.hostname));

  const firstAvailable = tickets.find((t) => t.remaining > 0);
  const preferred = tickets.find((t) => t.id === initialTicketId && t.remaining > 0);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ticketId, setTicketId] = useState((preferred ?? firstAvailable)?.id ?? "");
  const [qty, setQty] = useState(Math.max(1, Math.min(initialQty ?? 1, MAX_TICKETS_PER_ORDER)));
  const [selectedProvider, setSelectedProvider] = useState<ProviderChoice>("BKASH_SANDBOX");

  const [form, setForm] = useState({
    name: authUser?.displayName || "",
    email: authUser?.email || "",
    phone: (authUser as any)?.phone || "",
    institute: (authUser as any)?.organization_label || "",
  });

  useEffect(() => {
    if (authUser) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || authUser.displayName || "",
        email: prev.email || authUser.email || "",
        phone: prev.phone || (authUser as any)?.phone || "",
        institute: prev.institute || (authUser as any)?.organization_label || "",
      }));
    }
  }, [authUser]);

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [verifyingSandbox, setVerifyingSandbox] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderLite | null>(null);
  const [freeDone, setFreeDone] = useState(false);

  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [reservationSecondsLeft, setReservationSecondsLeft] = useState(15 * 60);
  const [trxId, setTrxId] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [submittingProof, setSubmittingProof] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [platformAccounts, setPlatformAccounts] = useState<PlatformPaymentAccountsMap>(
    () => getEffectivePlatformPaymentAccounts()
  );
  const [organizerReceivingAccount, setOrganizerReceivingAccount] = useState<ReceivingAccount | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    let active = true;
    const syncAccounts = () => {
      fetchDatabaseState()
        .then((db) => {
          if (!active) return;
          setPlatformAccounts(getEffectivePlatformPaymentAccounts(db.platform_payment_accounts));
          const ev = db.events.find((e) => e.id === event.id || e.slug === event.slug);
          if (ev) {
            const org = db.organizations.find((o) => o.id === ev.organization_id);
            const owner = org ? db.profiles.find((p) => p.id === org.owner_id) : undefined;
            setOrganizerReceivingAccount(org?.payout_settings || owner?.receiving_account || null);
          }
        })
        .catch(() => {});
    };
    syncAccounts();
    const unsub = subscribeToDbChanges(syncAccounts);
    return () => {
      active = false;
      unsub();
    };
  }, [event.id, event.slug]);

  const selected = tickets.find((t) => t.id === ticketId);
  const maxQty = selected ? Math.max(1, Math.min(MAX_TICKETS_PER_ORDER, selected.remaining)) : 1;
  const isFree = selected?.priceMinor === 0;
  const safeQty = isFree ? 1 : Math.min(qty, maxQty);
  const baseTotals = selected ? computeTotals(selected.priceMinor, safeQty) : null;
  const discountMinor =
    baseTotals && appliedPromo === "HALF50" ? Math.round(baseTotals.subtotalMinor * 0.5) : 0;
  const discountedSubtotal = baseTotals ? Math.max(0, baseTotals.subtotalMinor - discountMinor) : 0;
  const effectiveFeeMinor = 0;
  const totals = baseTotals
    ? {
        subtotalMinor: baseTotals.subtotalMinor,
        discountMinor,
        feeMinor: effectiveFeeMinor,
        totalMinor: isFree ? 0 : discountedSubtotal,
      }
    : null;

  const applyPromoCode = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoError(null);
    if (!code) {
      setAppliedPromo(null);
      return;
    }
    if (code === "HALF50") {
      setAppliedPromo("HALF50");
    } else {
      setAppliedPromo(null);
      setPromoError("Invalid or expired promo code. Try HALF50 for 50% off.");
    }
  };

  // Live 15:00 seat-hold countdown during checkout (resets when an order is locked)
  useEffect(() => {
    if (step === 3 && (freeDone || order?.status === "PAID")) return;
    const timer = window.setInterval(() => {
      setReservationSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, freeDone, order?.status]);

  useEffect(() => {
    if (order?.id && order.status === "PENDING") {
      setReservationSecondsLeft(15 * 60);
    }
  }, [order?.id, order?.status]);

  // Auto-advance to Step 3 once payment is verified, submitted for verification, or failed
  useEffect(() => {
    if (
      freeDone ||
      order?.status === "PAID" ||
      order?.status === "AWAITING_VERIFICATION" ||
      order?.status === "FAILED" ||
      order?.status === "CANCELLED"
    ) {
      setStep(3);
    }
  }, [freeDone, order?.status]);

  const errors = {
    name: form.name.trim().length < 2 ? "Please enter your full name" : "",
    email: EMAIL_RE.test(form.email.trim()) ? "" : "Please enter a valid email address",
    phone:
      !form.phone.trim() || PHONE_RE.test(form.phone.trim().replace(/[\s-]/g, ""))
        ? ""
        : "Please enter a valid Bangladesh mobile number (e.g. 01712345678)",
  };
  const detailsValid = !errors.name && !errors.email && !errors.phone;
  const showErr = (k: keyof typeof errors) => (touched[k] ? errors[k] : "");

  const buildHeaders = useCallback(
    (extra?: Record<string, string>) => ({
      "Content-Type": "application/json",
      "x-user-id": buyerId,
      ...extra,
    }),
    [buyerId]
  );

  // Poll order status while pending or awaiting verification
  const orderId = order?.id;
  const orderStatus = order?.status;
  useEffect(() => {
    if (!orderId || (orderStatus !== "PENDING" && orderStatus !== "AWAITING_VERIFICATION")) return;
    let cancelled = false;
    const tick = async () => {
      try {
        let ordersList: OrderLite[] = [];
        try {
          const res = await fetch("/api/v1/me/orders", { headers: buildHeaders(), cache: "no-store" });
          if (res.ok && !isStaticHostingFallback(res)) {
            const json = (await res.json()) as { data: OrderLite[] };
            ordersList = json.data;
          } else {
            ordersList = (await clientGetMyOrders(buyerId)) as OrderLite[];
          }
        } catch {
          ordersList = (await clientGetMyOrders(buyerId)) as OrderLite[];
        }
        const fresh = ordersList.find((o) => o.id === orderId);
        if (fresh && !cancelled) {
          setOrder({
            id: fresh.id,
            status: fresh.status,
            total_minor: fresh.total_minor,
            payment_reference: fresh.payment_reference,
            sender_number: fresh.sender_number,
            rejection_reason: fresh.rejection_reason,
          });
        }
      } catch {
        /* keep waiting */
      }
    };
    const id = window.setInterval(tick, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [orderId, orderStatus, buildHeaders, buyerId]);

  const refreshNow = async () => {
    if (!orderId) return;
    try {
      let ordersList: OrderLite[] = [];
      try {
        const res = await fetch("/api/v1/me/orders", { headers: buildHeaders(), cache: "no-store" });
        if (res.ok && !isStaticHostingFallback(res)) {
          const json = (await res.json()) as { data: OrderLite[] };
          ordersList = json.data;
        } else {
          ordersList = (await clientGetMyOrders(buyerId)) as OrderLite[];
        }
      } catch {
        ordersList = (await clientGetMyOrders(buyerId)) as OrderLite[];
      }
      const fresh = ordersList.find((o) => o.id === orderId);
      if (fresh) {
        setOrder({
          id: fresh.id,
          status: fresh.status,
          total_minor: fresh.total_minor,
          payment_reference: fresh.payment_reference,
          sender_number: fresh.sender_number,
          rejection_reason: fresh.rejection_reason,
        });
      }
    } catch {
      setError("Couldn't check payment status right now. Please try again.");
    }
  };

  const submitPaymentProof = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!orderId || submittingProof) return;
    if (!authUser) {
      setError("Please sign in to submit payment verification.");
      return;
    }
    const cleanTrx = trxId.trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(cleanTrx)) {
      setError("Transaction ID (TrxID) must be 6–24 alphanumeric characters (e.g. BKA9X2M7Q4).");
      return;
    }
    const effectivePhone = (senderPhone || form.phone).trim();
    if (
      (selectedProvider === "BKASH_SANDBOX" || selectedProvider === "NAGAD_SANDBOX") &&
      !PHONE_RE.test(effectivePhone)
    ) {
      setError("Please enter a valid Bangladeshi sender mobile number (e.g. 017XXXXXXXX).");
      return;
    }
    setError(null);
    setSubmittingProof(true);
    try {
      const updated = await clientSubmitPaymentProof({
        orderId,
        provider: selectedProvider,
        trxId: cleanTrx,
        senderNumber: effectivePhone,
      });
      setOrder({
        id: updated.id,
        status: updated.status,
        total_minor: updated.total_minor,
        payment_reference: updated.payment_reference,
        sender_number: updated.sender_number,
      });
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit payment proof.");
    } finally {
      setSubmittingProof(false);
    }
  };

  const simulateSandboxPayment = async () => {
    if (!orderId || verifyingSandbox) return;
    setError(null);
    setVerifyingSandbox(true);
    try {
      let handledViaApi = false;
      try {
        const res = await fetch("/api/v1/payments/sandbox-confirm", {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify({ orderId, provider: selectedProvider }),
        });
        if (!isStaticHostingFallback(res)) {
          if (!res.ok) throw new Error(await readError(res));
          handledViaApi = true;
        }
      } catch (apiErr) {
        if (apiErr instanceof Error && !apiErr.message.includes("Failed to fetch")) {
          throw apiErr;
        }
      }
      if (!handledViaApi) {
        await clientSandboxConfirmPayment({ orderId, provider: selectedProvider });
      }
      await refreshNow();
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Instant test confirmation failed.");
    } finally {
      setVerifyingSandbox(false);
    }
  };

  const submit = async () => {
    if (!selected || inFlight.current || submitting) return;
    if (freeDone || order?.status === "PAID") {
      setStep(3);
      return;
    }
    if (order?.status === "PENDING") {
      setStep(2);
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    const attendee = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim().replace(/[\s-]/g, ""),
      instituteOrCompany: form.institute.trim(),
    };
    try {
      if (isFree) {
        let handledViaApi = false;
        try {
          const res = await fetch(`/api/v1/events/${encodeURIComponent(event.slug)}/registrations`, {
            method: "POST",
            headers: buildHeaders(),
            body: JSON.stringify({
              ticketTypeId: selected.id,
              attendeeName: attendee.name,
              attendeeEmail: attendee.email,
              attendeePhone: attendee.phone,
              instituteOrCompany: attendee.instituteOrCompany,
            }),
          });
          if (!isStaticHostingFallback(res)) {
            if (!res.ok) throw new Error(await readError(res));
            handledViaApi = true;
          }
        } catch (apiErr) {
          if (apiErr instanceof Error && !apiErr.message.includes("Failed to fetch")) {
            throw apiErr;
          }
        }
        if (!handledViaApi) {
          await clientRegisterFreeEvent({
            eventSlugOrId: event.slug,
            buyerUserId: buyerId,
            ticketTypeId: selected.id,
            attendeeName: attendee.name,
            attendeeEmail: attendee.email,
            attendeePhone: attendee.phone,
            instituteOrCompany: attendee.instituteOrCompany,
          });
        }
        setFreeDone(true);
        setStep(3);
      } else {
        const key = `ui-ord-${event.id}-${selected.id}-${safeQty}-${attendee.email}-${sessionNonce()}`;
        let createdOrder: OrderLite | null = null;
        try {
          const res = await fetch("/api/v1/orders", {
            method: "POST",
            headers: buildHeaders({ "Idempotency-Key": key }),
            body: JSON.stringify({
              eventId: event.id,
              items: [{ ticketTypeId: selected.id, quantity: safeQty }],
              attendee,
              promoCode: appliedPromo || undefined,
            }),
          });
          if (!isStaticHostingFallback(res)) {
            if (!res.ok) throw new Error(await readError(res));
            const json = (await res.json()) as { data: OrderLite };
            createdOrder = json.data;
          }
        } catch (apiErr) {
          if (apiErr instanceof Error && !apiErr.message.includes("Failed to fetch")) {
            throw apiErr;
          }
        }
        if (!createdOrder) {
          const localOrd = await clientCreateTicketOrder({
            eventId: event.id,
            buyerUserId: buyerId,
            items: [{ ticketTypeId: selected.id, quantity: safeQty }],
            attendee,
            promoCode: appliedPromo || undefined,
            idempotencyKey: key,
          });
          createdOrder = {
            id: localOrd.id,
            status: localOrd.status,
            total_minor: localOrd.total_minor,
          };
        }
        setOrder(createdOrder);
        setStep(2);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete checkout. Please try again.");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const handleStep1Continue = async () => {
    setError(null);
    if (!selected) {
      setError("Please select an available ticket tier.");
      return;
    }
    setTouched({ name: true, email: true, phone: true });
    if (!detailsValid) {
      setError("Please fill in your name and a valid email address.");
      return;
    }
    if (isFree) {
      await submit();
      return;
    }
    setStep(2);
  };

  if (ended) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-8 text-center shadow-card space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
            <Clock className="size-7" />
          </div>
          <h2 className="text-2xl font-bold text-ink">Sales Have Ended</h2>
          <p className="text-sm text-ink-muted">
            This event has already taken place. Explore upcoming events across Bangladesh.
          </p>
          <div className="pt-2">
            <Link
              href="/events"
              className="btn-aurora inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold text-white transition"
            >
              Browse Upcoming Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (tickets.length === 0 || !firstAvailable) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-8 text-center shadow-card space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
            <Ticket className="size-7" />
          </div>
          <h2 className="text-2xl font-bold text-ink">Sold Out</h2>
          <p className="text-sm text-ink-muted">
            All ticket tiers for this event are currently sold out.
          </p>
          <div className="pt-2">
            <Link
              href="/events"
              className="btn-aurora inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold text-white transition"
            >
              Explore Other Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mm = String(Math.floor(reservationSecondsLeft / 60)).padStart(2, "0");
  const ss = String(reservationSecondsLeft % 60).padStart(2, "0");

  const providerOptions: Array<{
    id: ProviderChoice;
    name: string;
    subtitle: string;
    dotColor: string;
    badge: string;
  }> = [
    {
      id: "BKASH_SANDBOX",
      name: "bKash",
      subtitle: "Instant mobile wallet payment",
      dotColor: "bg-[#E2136E]",
      badge: "Popular",
    },
    {
      id: "NAGAD_SANDBOX",
      name: "Nagad",
      subtitle: "Fast digital wallet transfer",
      dotColor: "bg-[#F26522]",
      badge: "Instant",
    },
    {
      id: "SSLCOMMERZ_SANDBOX",
      name: "Cards / Bank",
      subtitle: "Visa, Mastercard, Nexus & NetBanking",
      dotColor: "bg-[#3B82F6]",
      badge: "SSLCommerz",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Unified Checkout Header + Express 3-Step Stepper */}
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-card">
        <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={resolvedEventHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Event</span>
            </Link>

            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50/90 dark:bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-700 dark:text-brand-300 tabular-nums">
              <Clock className="size-3.5 shrink-0" />
              <span>Seat hold: {mm}:{ss}</span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">{event.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-brand-500" />
                {new Date(event.startsAt).toLocaleString("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Dhaka",
                })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-brand-500" />
                {event.isOnline ? "Online Live Stream" : `${event.venueName}, ${event.city}`}
              </span>
            </div>
          </div>

          {/* Express 3-Step Indicator */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-1" role="list" aria-label="Checkout progress">
            {STEPS.map((s) => {
              const isCurrent = step === s.id;
              const isDone = step > s.id || (s.id === 3 && (freeDone || order?.status === "PAID"));
              return (
                <div
                  key={s.id}
                  role="listitem"
                  className={cn(
                    "min-w-0 flex items-center gap-1.5 sm:gap-2 rounded-xl border px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-semibold transition",
                    isCurrent
                      ? "border-brand-500 bg-brand-50/80 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300"
                      : isDone
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-line bg-canvas-alt/50 dark:bg-white/[0.02] text-ink-muted"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums",
                      isCurrent
                        ? "bg-brand-600 text-white"
                        : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-line text-ink-muted"
                    )}
                  >
                    {isDone ? <Check className="size-3" /> : s.id}
                  </span>
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 mt-5 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 text-brand-600/25 dark:text-brand-400/30">
          <JamdaniBorderStrip />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main 2-Col Checkout Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-5 min-w-0">
          {/* ========================================================
              STEP 1: TICKETS & ATTENDEE DETAILS
             ======================================================== */}
          {step === 1 && (
            <>
              {/* 1A. Ticket Tier & Quantity */}
              <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-ink">1. Select Ticket Tier</h2>
                    <p className="text-xs text-ink-muted">Choose your admission category and quantity</p>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    ৳0 Attendee Fee
                  </span>
                </div>

                <div className="space-y-2.5">
                  {tickets.map((t) => {
                    const soldOut = t.remaining <= 0;
                    const active = ticketId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={soldOut}
                        onClick={() => {
                          setTicketId(t.id);
                          setQty((q) => Math.min(q, Math.max(1, Math.min(MAX_TICKETS_PER_ORDER, t.remaining))));
                        }}
                        className={cn(
                          "w-full text-left rounded-2xl border p-4 transition flex items-center justify-between gap-4 cursor-pointer",
                          soldOut && "opacity-50 cursor-not-allowed",
                          active
                            ? "border-brand-500 bg-brand-50/70 dark:bg-brand-500/10 ring-1 ring-brand-500/40"
                            : "border-line bg-canvas-alt/40 dark:bg-white/[0.02] hover:border-brand-300 dark:hover:border-brand-500/40"
                        )}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-ink">{t.name}</span>
                            {soldOut ? (
                              <Badge tone="danger">Sold Out</Badge>
                            ) : t.remaining <= 10 ? (
                              <Badge tone="warning">{t.remaining} left</Badge>
                            ) : (
                              <span className="text-[11px] text-ink-muted tabular-nums">
                                {t.remaining} available
                              </span>
                            )}
                          </div>
                          {t.description && (
                            <p className="text-xs text-ink-muted line-clamp-1">{t.description}</p>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="text-base font-extrabold text-ink tabular-nums">
                            {t.priceMinor === 0 ? "Free" : formatBDT(t.priceMinor)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quantity Stepper */}
                {selected && !isFree && (
                  <div className="flex items-center justify-between rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-4 py-3">
                    <div>
                      <p className="text-xs font-bold text-ink">Quantity</p>
                      <p className="text-[11px] text-ink-muted">Up to {maxQty} passes per order</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={safeQty <= 1}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-canvas-alt disabled:opacity-40"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-extrabold text-ink tabular-nums">{safeQty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={safeQty >= maxQty}
                        onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-canvas-alt disabled:opacity-40"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 1B. Attendee Details */}
              <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-ink">2. Attendee Details</h2>
                  <p className="text-xs text-ink-muted">Your encrypted QR pass will be issued to this identity</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-name" className="block text-xs font-semibold text-ink mb-1.5">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-3 size-4 text-ink-muted" />
                      <input
                        id="chk-name"
                        type="text"
                        required
                        value={form.name}
                        onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g., Rafiqul Islam"
                        className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] pl-9 pr-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                    {showErr("name") && <p className="mt-1 text-[11px] text-rose-500">{showErr("name")}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-email" className="block text-xs font-semibold text-ink mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-ink-muted" />
                      <input
                        id="chk-email"
                        type="email"
                        required
                        value={form.email}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] pl-9 pr-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                    {showErr("email") && <p className="mt-1 text-[11px] text-rose-500">{showErr("email")}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-semibold text-ink mb-1.5">
                      Bangladesh Mobile
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-3 size-4 text-ink-muted" />
                      <input
                        id="chk-phone"
                        type="tel"
                        value={form.phone}
                        onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="017XXXXXXXX"
                        className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] pl-9 pr-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                    {showErr("phone") && <p className="mt-1 text-[11px] text-rose-500">{showErr("phone")}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-org" className="block text-xs font-semibold text-ink mb-1.5">
                      University / Organization
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-3 size-4 text-ink-muted" />
                      <input
                        id="chk-org"
                        type="text"
                        value={form.institute}
                        onChange={(e) => setForm({ ...form, institute: e.target.value })}
                        placeholder="e.g., DIU, BUET, NSU"
                        className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] pl-9 pr-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleStep1Continue}
                    className="btn-aurora inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-7 text-sm font-semibold text-white disabled:opacity-50 transition"
                  >
                    {isFree ? (
                      <>
                        <CheckCircle2 className="size-4" />
                        <span>{submitting ? "Registering..." : "Confirm Free Registration"}</span>
                      </>
                    ) : (
                      <>
                        <span>Continue to Payment</span>
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ========================================================
              STEP 2: PAYMENT (bKash / Nagad / SSLCommerz + TrxID + Instant Test)
             ======================================================== */}
          {step === 2 && (
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-xs space-y-5">
              {/* Compact Attendee Review Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-4 py-2.5 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-ink">{form.name}</span>{" "}
                  <span className="text-ink-muted">· {form.email}</span>
                </div>
                {!order && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    <Edit2 className="size-3" /> Edit Details
                  </button>
                )}
              </div>

              {/* Payment Method Tiles */}
              <div className="space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-ink">Choose Payment Method</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {providerOptions.map((prov) => {
                    const active = selectedProvider === prov.id;
                    return (
                      <button
                        key={prov.id}
                        type="button"
                        onClick={() => setSelectedProvider(prov.id)}
                        className={cn(
                          "flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition cursor-pointer",
                          active
                            ? "border-brand-500 bg-brand-50/70 dark:bg-brand-500/10 ring-1 ring-brand-500/40"
                            : "border-line bg-canvas-alt/40 dark:bg-white/[0.02] hover:border-brand-300 dark:hover:border-brand-500/40"
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="inline-flex items-center gap-2 font-bold text-sm text-ink">
                            <span className={`size-2.5 rounded-full ${prov.dotColor}`} aria-hidden />
                            {prov.name}
                          </span>
                          <span className="rounded-full border border-line bg-surface dark:bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                            {prov.badge}
                          </span>
                        </div>
                        <span className="text-[11px] text-ink-muted leading-snug">{prov.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Before Order Lock: Lock Seats & Show Instructions */}
              {!order ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line px-5 text-xs font-semibold text-ink-muted hover:bg-canvas-alt hover:text-ink transition"
                  >
                    <ArrowLeft className="size-3.5" /> Back
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submit}
                    className="btn-aurora inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-7 text-sm font-semibold text-white disabled:opacity-50 transition"
                  >
                    <Lock className="size-4" />
                    <span>
                      {submitting
                        ? "Reserving Seats..."
                        : `Lock Seats & Pay ${formatBDT(totals?.totalMinor ?? 0)}`}
                    </span>
                  </button>
                </div>
              ) : (
                /* Order Created (PENDING): Merchant Account + 1-Tap Copy + TrxID + Instant Test Confirm */
                <div className="space-y-4 border-t border-line pt-4">
                  <div className="rounded-2xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
                      <div className="space-y-1">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          {platformAccounts[selectedProvider].accountLabel} (
                          {platformAccounts[selectedProvider].accountType || "MERCHANT"})
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-extrabold text-ink">
                            {platformAccounts[selectedProvider].accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(platformAccounts[selectedProvider].accountNumber);
                              setCopiedAccount(true);
                              setTimeout(() => setCopiedAccount(false), 1800);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-surface dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:border-brand-400"
                          >
                            <Copy className="size-3" /> {copiedAccount ? "Copied!" : "Copy Number"}
                          </button>
                        </div>
                        <p className="text-[11px] text-ink-muted">
                          {platformAccounts[selectedProvider].instructions}
                        </p>
                        {organizerReceivingAccount?.account_number && (
                          <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            Organizer Payout: {organizerReceivingAccount.account_name} (
                            {formatReceivingAccountSummary(organizerReceivingAccount)})
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(order.id);
                          setCopiedRef(true);
                          setTimeout(() => setCopiedRef(false), 1800);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border border-line bg-surface dark:bg-white/[0.06] px-3 py-1 text-[11px] font-mono font-semibold text-ink hover:border-brand-400 shrink-0"
                      >
                        <Copy className="size-3" /> {copiedRef ? "Copied!" : `Ref: ${order.id}`}
                      </button>
                    </div>

                    <form onSubmit={submitPaymentProof} className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="sender-phone" className="block text-xs font-semibold text-ink mb-1">
                            Sender Mobile Number
                          </label>
                          <input
                            id="sender-phone"
                            type="tel"
                            value={senderPhone || form.phone}
                            onChange={(e) => setSenderPhone(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="trx-id-input" className="block text-xs font-semibold text-ink mb-1">
                            Transaction ID (TrxID) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="trx-id-input"
                            type="text"
                            required
                            minLength={6}
                            maxLength={24}
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                            placeholder="e.g. BKA9X2M7Q4"
                            className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 font-mono text-xs sm:text-sm uppercase text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submittingProof}
                        className="btn-aurora w-full inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold text-white disabled:opacity-50 transition"
                      >
                        <Check className="size-4" />
                        <span>
                          {submittingProof
                            ? "Submitting Proof..."
                            : `Submit TrxID for Verification (${formatBDT(order.total_minor)})`}
                        </span>
                      </button>
                    </form>
                  </div>

                  {/* Preview / Dev Instant Test Confirm */}
                  {canUseSandboxConfirm && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-brand-200 dark:border-brand-500/30 bg-brand-50/70 dark:bg-brand-500/10 p-4">
                      <div className="space-y-0.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-brand-700 dark:text-brand-300">
                          <Sparkles className="size-3.5" /> Preview &amp; Dev Instant Confirm
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Skip manual TrxID review and mint your QR admission pass immediately for testing.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={verifyingSandbox}
                        onClick={simulateSandboxPayment}
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-brand-500 bg-surface dark:bg-[#09090B] px-4 text-xs font-bold text-brand-600 dark:text-brand-300 hover:bg-brand-500 hover:text-white disabled:opacity-50 transition"
                      >
                        <CreditCard className="size-3.5" />
                        <span>{verifyingSandbox ? "Confirming..." : "Instant Test Confirm"}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              STEP 3: CONFIRMED PASS / VERIFICATION STATUS
             ======================================================== */}
          {step === 3 && (
            <div
              aria-live="polite"
              className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-7 sm:p-8 text-center shadow-card space-y-5"
            >
              <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />

              <div className="relative z-10 space-y-5">
                {freeDone || order?.status === "PAID" ? (
                  <>
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                      <CheckCircle2 className="size-10" aria-hidden />
                    </div>
                    <div>
                      <Badge tone="success">
                        {freeDone ? "Registration Confirmed" : "Payment Verified"}
                      </Badge>
                      <h2 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">
                        {freeDone ? "You're All Set!" : "Pass Issued to Wallet!"}
                      </h2>
                      <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                        {freeDone ? (
                          <>
                            Your free admission pass for <strong className="text-ink">{event.title}</strong> has been
                            issued to <strong className="text-ink">{form.email}</strong>.
                          </>
                        ) : (
                          <>
                            Order <strong className="font-mono text-ink">{order?.id}</strong> is verified. Your
                            SHA-256 QR admission pass is ready in your Ticket Wallet.
                          </>
                        )}
                      </p>
                    </div>
                  </>
                ) : order?.status === "AWAITING_VERIFICATION" ? (
                  <>
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                      <BellRing className="size-9 animate-pulse" aria-hidden />
                    </div>
                    <div>
                      <Badge tone="warning">
                        <Clock className="mr-1 size-3.5" aria-hidden /> Awaiting Organizer Verification
                      </Badge>
                      <h2 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">
                        Payment Proof Submitted!
                      </h2>
                      <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                        Transaction <strong className="font-mono text-ink">{order.payment_reference}</strong> for
                        Order <strong className="font-mono text-ink">{order.id}</strong> has been received. Your QR
                        pass will appear automatically once approved.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={refreshNow}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-5 text-xs font-semibold text-ink hover:border-brand-400 transition"
                      >
                        <RefreshCw className="size-3.5" /> Check Status
                      </button>

                      {canUseSandboxConfirm && (
                        <button
                          type="button"
                          disabled={verifyingSandbox}
                          onClick={simulateSandboxPayment}
                          className="btn-aurora inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-white disabled:opacity-50 transition"
                        >
                          <Sparkles className="size-3.5" />
                          <span>{verifyingSandbox ? "Confirming..." : "Instant Test Confirm"}</span>
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
                      <XCircle className="size-10" aria-hidden />
                    </div>
                    <div>
                      <Badge tone="danger">Order {order?.status || "FAILED"}</Badge>
                      <h2 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">Payment Not Completed</h2>
                      <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
                        {order?.rejection_reason ||
                          `Order ${order?.id ?? ""} was not completed. No ticket was issued.`}
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setStep(2);
                        }}
                        className="btn-aurora inline-flex h-10 cursor-pointer items-center rounded-full px-6 text-xs font-semibold text-white"
                      >
                        Try Again
                      </button>
                    </div>
                  </>
                )}

                <div className="flex flex-wrap justify-center gap-3 border-t border-line pt-5">
                  {(freeDone || order?.status === "PAID") && (
                    <Link
                      href="/wallet"
                      className="btn-aurora inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition"
                    >
                      <Ticket className="size-4" /> Open My Ticket Wallet
                    </Link>
                  )}
                  <Link
                    href="/events"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-6 text-sm font-semibold text-ink hover:bg-canvas-alt transition"
                  >
                    Browse More Events
                  </Link>
                </div>
              </div>

              <div className="relative z-10 mt-6 -mx-7 -mb-7 sm:-mx-8 sm:-mb-8 text-brand-600/25 dark:text-brand-400/30">
                <JamdaniBorderStrip />
              </div>
            </div>
          )}
        </div>

        {/* ========================================================
            RIGHT STICKY ORDER SUMMARY RAIL
           ======================================================== */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order Summary">
          <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-card space-y-4">
            <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Order Summary</h2>
                <span className="font-mono text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                  {safeQty} {safeQty === 1 ? "Pass" : "Passes"}
                </span>
              </div>

              {selected && totals && (
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-ink">
                      {safeQty} × {selected.name}
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {isFree ? "Free" : formatBDT(totals.subtotalMinor)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-ink-muted">
                    <span>Attendee Platform Fee</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">৳0</span>
                  </div>

                  {totals.discountMinor > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Promo ({appliedPromo})</span>
                      <span className="tabular-nums">-{formatBDT(totals.discountMinor)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-line pt-3 text-base font-extrabold text-ink">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {totals.totalMinor === 0 ? "Free" : formatBDT(totals.totalMinor)}
                    </span>
                  </div>
                </div>
              )}

              {/* Collapsible Promo Code Toggle (only for paid tickets before order creation) */}
              {!isFree && !order && (
                <div className="border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => setPromoOpen((v) => !v)}
                    aria-expanded={promoOpen}
                    className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Tag className="size-3.5" />
                      {appliedPromo ? `Promo applied: ${appliedPromo}` : "Have a promo code?"}
                    </span>
                    <ChevronDown className={`size-3.5 transition-transform ${promoOpen ? "rotate-180" : ""}`} />
                  </button>

                  {promoOpen && (
                    <div className="mt-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder="Enter code (e.g. HALF50)"
                          className="h-9 flex-1 rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 font-mono text-xs uppercase text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={applyPromoCode}
                          className="cursor-pointer rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
                        >
                          Apply
                        </button>
                      </div>
                      {promoError && <p className="text-[11px] text-rose-500">{promoError}</p>}
                      {appliedPromo && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput("");
                            setPromoError(null);
                          }}
                          className="cursor-pointer text-[11px] font-medium text-ink-muted hover:text-rose-500"
                        >
                          Remove promo code
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] p-3 flex items-start gap-2 text-[11px] text-ink-muted">
                <ShieldCheck className="size-4 text-brand-500 shrink-0 mt-0.5" />
                <span>Encrypted SHA-256 QR pass delivered straight to your Ticket Wallet.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
