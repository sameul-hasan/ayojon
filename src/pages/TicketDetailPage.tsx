import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "@/components/ui/Link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  ShieldCheck,
  Ticket,
  User,
  AlertCircle,
  Scissors,
  X,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";
import { TicketPrintActions } from "@/components/attendee/TicketPrintActions";
import { CornerQuarterMandalas, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { isLocalDevHost, isPreviewTunnelHost } from "@/lib/domain-routing";
import { createInitialSeed } from "@/lib/seed";
import { clientTransferTicket, fetchDatabaseState, subscribeToDbChanges } from "@/lib/client-api";
import { useAuth } from "@/lib/firebase/auth-context";

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [ticketData, setTicketData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferName, setTransferName] = useState("");
  const [transferEmail, setTransferEmail] = useState("");
  const [transferErr, setTransferErr] = useState<string | null>(null);
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    document.title = "Admission Pass | Ayojon";
    const canShowDemoPass =
      id === "demo" &&
      typeof window !== "undefined" &&
      (isLocalDevHost(window.location.hostname) || isPreviewTunnelHost(window.location.hostname));

    if (canShowDemoPass) {
      const seed = createInitialSeed();
      const ticket = seed.tickets[0];
      const event = seed.events.find((e) => e.id === ticket?.event_id) || seed.events[0];
      const venue = seed.venues.find((v) => v.id === event?.venue_id) || seed.venues[0];
      const reg = seed.registrations.find((r) => r.id === ticket?.registration_id);
      const order = reg?.order_id ? seed.orders.find((o) => o.id === reg.order_id) : null;
      const org = seed.organizations.find((o) => o.id === event?.organization_id) || seed.organizations[0];
      const phone = reg?.attendee_phone || order?.attendee_phone || "+880 1711-000000";
      const orderRef = order?.id ? `#${order.id}` : `#${ticket?.registration_id || "ORD-DEMO-2027"}`;

      if (event?.title) {
        document.title = `${event.title} — Demo Pass | Ayojon`;
      }
      setTicketData({
        ticket,
        event,
        venue,
        reg,
        order,
        org,
        checkIn: null,
        phone,
        orderRef,
        isDemo: true,
      });
      setError(null);
      setLoading(false);
      return;
    }

    const loadPass = () => {
      fetchDatabaseState()
        .then((db) => {
          const ticket = db.tickets.find((t) => t.id === id);
          if (!ticket) {
            setError("Ticket not found");
            setLoading(false);
            return;
          }

          const event = db.events.find((e) => e.id === ticket.event_id);
          const venue = db.venues.find((v) => v.id === event?.venue_id);
          const reg = db.registrations.find((r) => r.id === ticket.registration_id);
          const order = reg?.order_id ? db.orders.find((o) => o.id === reg.order_id) : null;
          const org = db.organizations.find((o) => o.id === event?.organization_id);
          const checkIn = db.check_ins.find((c) => c.ticket_id === ticket.id);
          const phone = reg?.attendee_phone || order?.attendee_phone || "";
          const orderRef = order?.id ? `#${order.id}` : `#${ticket.registration_id}`;

          if (event?.title) {
            document.title = `${event.title} — Admission Pass | Ayojon`;
          }

          setTicketData({
            ticket,
            event,
            venue,
            reg,
            order,
            org,
            checkIn,
            phone,
            orderRef,
          });
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    };
    loadPass();
    return subscribeToDbChanges(loadPass);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <PublicNavbar />
        <div className="flex flex-1 min-h-[500px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 rounded-full border-3 border-brand-500 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-ink-muted">Loading admission ticket...</p>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (error || !ticketData) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <PublicNavbar />
        <div className="mx-auto max-w-md flex-1 px-4 py-20 text-center">
          <AlertCircle className="mx-auto size-12 text-rose-500 mb-3" />
          <h1 className="text-xl font-bold text-ink">Ticket Not Found</h1>
          <p className="mt-2 text-sm text-ink-muted">This ticket does not exist or you do not have permission to view it.</p>
          <div className="mt-6">
            <Link to="/wallet" className="btn-aurora inline-flex items-center rounded-full px-5 py-2.5 text-xs font-semibold text-white">
              Back to My Wallet
            </Link>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const { ticket, event, venue, reg, org, checkIn, phone, orderRef } = ticketData;

  const fullDate = event
    ? new Date(event.start_date || event.starts_at).toLocaleString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      })
    : "TBA";

  const timeRange = event
    ? `${new Date(event.start_date || event.starts_at).toLocaleTimeString("en-GB", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      })} – ${new Date(event.end_date || event.ends_at).toLocaleTimeString("en-GB", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      })}`
    : "TBA";

  const isUsed = !!checkIn || ticket.status === "USED";
  const isValid = ticket.status === "VALID" && !isUsed;

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ink">
      <div className="print:hidden">
        <PublicNavbar />
      </div>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 flex-1 w-full space-y-6 print:py-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to="/wallet"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition"
          >
            <ArrowLeft className="size-3.5" /> Back to My Ticket Wallet
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {isValid && (
              <button
                type="button"
                onClick={() => {
                  setTransferErr(null);
                  setTransferOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 dark:border-brand-500/40 bg-brand-50 dark:bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-500/20 transition cursor-pointer"
              >
                <Send className="size-3.5" />
                <span>Transfer Pass</span>
              </button>
            )}
            <TicketPrintActions
              ticketId={ticket.id}
              eventTitle={event?.title || "Ayojon Event"}
              startsAt={event?.starts_at || ""}
              endsAt={event?.ends_at || ""}
              location={venue?.name || "Dhaka, Bangladesh"}
              passPngData={{
                ticketId: ticket.id,
                qrToken: ticket.qr_token,
                tokenHash: ticket.token_hash || ticket.id,
                eventTitle: event?.title || "Ayojon Event",
                organizerName: org?.name,
                dateText: fullDate,
                timeText: timeRange,
                venueName: venue?.name || (event?.is_online ? "Online Live Stream" : "Dhaka"),
                venueAddress: venue?.address || "Dhaka, Bangladesh",
                attendeeName: reg?.attendee_name || currentUser?.displayName || "Attendee",
                attendeeEmail: reg?.attendee_email || currentUser?.email || "attendee@ayojon.select",
                tierName: ticket.ticket_type_name || "General Admission",
                orderRef,
                isValid,
              }}
            />
          </div>
        </div>

        {/* SIGNATURE BOARDING PASS & PRINTABLE TICKET */}
        <article className="ayojon-print-pass relative rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/95 print:bg-white print:text-[#09090B] backdrop-blur-md overflow-hidden shadow-card print:shadow-none print:border-zinc-300">
          {/* Top Hybrid Sapphire Brand Header Band (Cover Photo on Screen -> Pure Graphic in Print) */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#090D18] via-[#132952] to-[#1E40AF] p-6 sm:p-7 text-white">
            {/* Screen-only atmospheric event cover photo + Sapphire scrim */}
            <img
              src={event?.cover_image_url || demoEventImage(event?.category_id || "")}
              alt=""
              aria-hidden
              className="print:hidden pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
            />
            <div
              aria-hidden
              className="print:hidden pointer-events-none absolute inset-0 bg-gradient-to-br from-[#090D18]/90 via-[#132952]/82 to-[#1E40AF]/78"
            />

            <CornerQuarterMandalas className="text-brand-300/25" />

            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-dark.png"
                    alt="Ayojon"
                    draggable={false}
                    className="h-7 w-auto object-contain"
                  />
                  <span className="hidden sm:inline-block h-4 w-px bg-white/25" aria-hidden />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-blue-100">
                    Official Admission Pass
                  </span>
                </div>

                <div className="shrink-0">
                  {isValid ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-200">
                      <CheckCircle2 className="size-3.5" /> VALID PASS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-200">
                      ALREADY USED
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {event?.title || "Ayojon Event"}
                  </h1>
                  {org?.name && (
                    <p className="mt-1 text-xs font-medium text-blue-100">
                      Hosted by {org.name}
                    </p>
                  )}
                </div>

                {/* Screen-only framed event thumbnail */}
                <div className="print:hidden hidden sm:block shrink-0 w-28 aspect-[16/10] overflow-hidden rounded-xl border border-white/25 shadow-md">
                  <img
                    src={event?.cover_image_url || demoEventImage(event?.category_id || "")}
                    alt={event?.title || "Event cover"}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 -mx-6 -mb-6 sm:-mx-7 sm:-mb-7 text-brand-300/35">
              <JamdaniBorderStrip />
            </div>
          </div>

          {/* 2-Column Boarding Pass Body */}
          <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12">
            {/* Left Main Pass Details */}
            <div className="md:col-span-8 print:col-span-8 p-6 sm:p-7 space-y-5 flex flex-col justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-line print:border-zinc-200 bg-canvas-alt/40 dark:bg-white/[0.02] print:bg-zinc-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted print:text-zinc-500">
                    <CalendarDays className="size-3.5 text-brand-500 print:text-blue-600" />
                    <span>Date &amp; Time</span>
                  </div>
                  <div className="text-sm font-bold text-ink print:text-[#09090B]">{fullDate}</div>
                  <div className="text-[11px] text-ink-muted print:text-zinc-600 tabular-nums">
                    {timeRange} (BST)
                  </div>
                </div>

                <div className="rounded-xl border border-line print:border-zinc-200 bg-canvas-alt/40 dark:bg-white/[0.02] print:bg-zinc-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted print:text-zinc-500">
                    <MapPin className="size-3.5 text-brand-500 print:text-blue-600" />
                    <span>Venue &amp; Location</span>
                  </div>
                  <div className="text-sm font-bold text-ink print:text-[#09090B]">
                    {venue?.name || (event?.is_online ? "Online Live Stream" : "TBA")}
                  </div>
                  <div className="text-[11px] text-ink-muted print:text-zinc-600">
                    {venue?.address || (event?.is_online ? "Join link in calendar invite" : "Dhaka, Bangladesh")}
                  </div>
                </div>

                <div className="rounded-xl border border-line print:border-zinc-200 bg-canvas-alt/40 dark:bg-white/[0.02] print:bg-zinc-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted print:text-zinc-500">
                    <User className="size-3.5 text-brand-500 print:text-blue-600" />
                    <span>Pass Holder</span>
                  </div>
                  <div className="text-sm font-bold text-ink print:text-[#09090B]">
                    {reg?.attendee_name || currentUser?.displayName || "Attendee"}
                  </div>
                  <div className="text-[11px] font-mono text-ink-muted print:text-zinc-600 break-all">
                    {reg?.attendee_email || currentUser?.email || "attendee@ayojon.select"}
                  </div>
                  {phone && (
                    <div className="text-[11px] font-mono text-ink-muted print:text-zinc-600">
                      {phone}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-line print:border-zinc-200 bg-canvas-alt/40 dark:bg-white/[0.02] print:bg-zinc-50 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted print:text-zinc-500">
                    <Ticket className="size-3.5 text-brand-500 print:text-blue-600" />
                    <span>Ticket Tier &amp; Ref</span>
                  </div>
                  <div className="text-sm font-bold text-ink print:text-[#09090B]">
                    {ticket.ticket_type_name || "General Admission"}
                  </div>
                  <div className="text-[11px] font-mono text-ink-muted print:text-zinc-600">
                    Order {orderRef}
                  </div>
                </div>
              </div>

              {/* Gate Verification & Policy Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line print:border-zinc-200 bg-canvas-alt/60 dark:bg-white/[0.03] print:bg-zinc-50 px-4 py-3 text-[11px] text-ink-muted print:text-zinc-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink print:text-[#09090B]">
                  <ShieldCheck className="size-4 text-brand-500 print:text-blue-600 shrink-0" />
                  <span>SHA-256 Tamper-Evident Credential</span>
                </span>
                <span>Single-Use Entry · Arrive 20 mins before doors open</span>
              </div>
            </div>

            {/* Right Perforated Tear-Off QR Stub */}
            <div className="md:col-span-4 print:col-span-4 relative border-t md:border-t-0 md:border-l print:border-t-0 print:border-l border-dashed border-line print:border-zinc-300 p-6 flex flex-col items-center justify-center text-center bg-canvas-alt/40 dark:bg-white/[0.02] print:bg-zinc-50/70">
              {/* Semi-circular ticket punch notches */}
              <span
                aria-hidden
                className="hidden md:block print:hidden absolute -left-3 -top-3 size-6 rounded-full bg-canvas dark:bg-[#09090B] border border-line"
              />
              <span
                aria-hidden
                className="hidden md:block print:hidden absolute -left-3 -bottom-3 size-6 rounded-full bg-canvas dark:bg-[#09090B] border border-line"
              />

              <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20 print:hidden" />

              <div className="relative z-10 flex flex-col items-center">
                <span className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400 print:text-blue-700">
                  ADMIT ONE
                </span>

                <div className="p-3.5 bg-white rounded-2xl shadow-xs border border-zinc-200">
                  <QrMatrixSvg tokenHash={ticket.token_hash || ticket.id} size={164} />
                </div>

                <p className="mt-3 text-xs font-mono text-ink print:text-[#09090B] font-bold tracking-wider">
                  {ticket.id}
                </p>
                {ticket.qr_token && (
                  <p className="mt-1 text-[10px] font-mono text-ink-muted print:text-zinc-500 break-all max-w-[190px]">
                    {ticket.qr_token}
                  </p>
                )}
                <p className="text-[11px] text-ink-muted print:text-zinc-600 mt-1.5">
                  Scan at Entrance Gate
                </p>
              </div>
            </div>
          </div>

          {/* Print-Only Footer Receipt Strip */}
          <div className="hidden print:flex items-center justify-between border-t border-zinc-200 px-7 py-3 text-[10px] text-zinc-500">
            <span>
              Issued by Ayojon (ayojon.select) · Order {orderRef} · Verified SHA-256 Pass
            </span>
            <span>Keep this pass flat &amp; dry for optical gate scanning</span>
          </div>
        </article>

        {/* A4 Print-Only Cut Line + Gate Guidelines & Official Order Receipt */}
        <div className="hidden print:block space-y-4 pt-3">
          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            <Scissors className="size-3.5 shrink-0" />
            <div className="flex-1 border-t border-dashed border-zinc-300" />
            <span>Cut along this dotted line</span>
            <div className="flex-1 border-t border-dashed border-zinc-300" />
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-[11px] text-zinc-700">
            <div className="space-y-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900">
                Gate &amp; Entry Guidelines
              </h2>
              <ul className="list-disc pl-4 space-y-1 text-zinc-600">
                <li>Arrive at least 20 minutes before doors open for smooth check-in.</li>
                <li>Carry a valid Photo ID or University Student ID if required by your tier.</li>
                <li>This SHA-256 QR credential is strictly single-use; do not share copies.</li>
              </ul>
            </div>

            <div className="space-y-1.5 border-l border-zinc-200 pl-4">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900">
                Official Order Receipt
              </h2>
              <dl className="space-y-1 text-zinc-600">
                <div className="flex justify-between gap-2">
                  <dt>Order Reference:</dt>
                  <dd className="font-mono font-bold text-zinc-900">{orderRef}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Pass Holder:</dt>
                  <dd className="font-semibold text-zinc-900">
                    {reg?.attendee_name || currentUser?.displayName || "Attendee"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Admission Tier:</dt>
                  <dd className="font-semibold text-zinc-900">
                    {ticket.ticket_type_name || "General Admission"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Verification:</dt>
                  <dd className="font-semibold text-emerald-700">
                    {isValid ? "Valid · Ready for Gate" : "Checked In"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>

      {transferOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs print:hidden"
        >
          <div className="relative w-full max-w-md rounded-[24px] border border-line bg-surface dark:bg-[#111318] p-6 shadow-pop space-y-4">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
              aria-label="Close transfer dialog"
            >
              <X className="size-4" />
            </button>
            <div>
              <h3 className="text-lg font-bold text-ink">Transfer Admission Pass</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Revokes this QR credential and issues a new pass to your recipient.
              </p>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setTransferring(true);
                setTransferErr(null);
                try {
                  const res = await clientTransferTicket({
                    ticketId: ticket.id,
                    actorUserId: currentUser?.uid || reg?.user_id || "",
                    actorEmail: currentUser?.email || ticket.attendee_email,
                    recipientName: transferName,
                    recipientEmail: transferEmail,
                  });
                  setTransferOpen(false);
                  navigate(`/tickets/${res.newTicket.id}`);
                } catch (err: any) {
                  setTransferErr(err?.message || "Transfer failed.");
                } finally {
                  setTransferring(false);
                }
              }}
              className="space-y-3 text-xs"
            >
              <input
                type="text"
                required
                value={transferName}
                onChange={(e) => setTransferName(e.target.value)}
                placeholder="Recipient full name"
                className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 py-2.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
              />
              <input
                type="email"
                required
                value={transferEmail}
                onChange={(e) => setTransferEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 py-2.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
              />
              {transferErr && (
                <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-2.5 text-rose-700 dark:text-rose-300 font-medium">
                  {transferErr}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTransferOpen(false)}
                  className="rounded-full border border-line px-4 py-2 font-semibold text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferring}
                  className="btn-aurora rounded-full px-5 py-2 font-semibold text-white disabled:opacity-50 cursor-pointer transition"
                >
                  {transferring ? "Transferring..." : "Confirm Transfer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="print:hidden">
        <PublicFooter />
      </div>
    </div>
  );
}
