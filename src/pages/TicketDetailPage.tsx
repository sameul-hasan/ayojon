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
  X,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";
import { TicketPrintActions } from "@/components/attendee/TicketPrintActions";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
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
            />
          </div>
        </div>

        {/* TICKET CARD PASS */}
        <div className="rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md overflow-hidden shadow-card print:shadow-none print:border-zinc-300">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0B162C] via-[#132952] to-[#1E40AF] p-6 sm:p-8 text-white">
            <CornerQuarterMandalas className="text-brand-300/25" />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white mb-2.5 border border-white/15">
                  <Ticket className="size-3.5 text-brand-300" />
                  <span>Ayojon Official Admission Pass</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{event?.title}</h1>
                {org?.name && <p className="mt-1 text-xs text-brand-200">{org.name}</p>}
              </div>

              <div className="shrink-0 text-right">
                {isValid ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-200">
                    <CheckCircle2 className="size-3.5" /> VALID PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-200">
                    ALREADY USED
                  </span>
                )}
              </div>
            </div>
            <div className="relative z-10 mt-6 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 text-brand-300/35">
              <JamdaniBorderStrip />
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* QR CODE CONTAINER */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-canvas-alt/70 dark:bg-white/[0.03] rounded-2xl border border-line text-center">
              <div className="p-3.5 bg-white rounded-2xl shadow-xs border border-zinc-200">
                <QrMatrixSvg tokenHash={ticket.token_hash || ticket.id} size={180} />
              </div>
              <p className="mt-3 text-xs font-mono text-ink font-bold tracking-wider">{ticket.id}</p>
              {ticket.qr_token && (
                <p className="mt-1 text-[10px] font-mono text-ink-muted break-all">{ticket.qr_token}</p>
              )}
              <p className="text-[11px] text-ink-muted mt-1">Present this QR at the entrance gate</p>
            </div>

            {/* DETAILS */}
            <div className="md:col-span-7 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 border-b border-line pb-4">
                <div>
                  <div className="text-ink-muted font-medium">Attendee</div>
                  <div className="text-sm font-bold text-ink mt-0.5">{reg?.attendee_name || currentUser?.displayName || "Attendee"}</div>
                  <div className="text-ink-muted font-mono">{reg?.attendee_email || currentUser?.email || "attendee@ayojon.select"}</div>
                </div>
                <div>
                  <div className="text-ink-muted font-medium">Ticket Type</div>
                  <div className="text-sm font-bold text-ink mt-0.5">{ticket.ticket_type_name || "General Admission"}</div>
                  <div className="text-ink-muted font-mono">{orderRef}</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="size-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-ink">{fullDate}</div>
                    <div className="text-ink-muted">{timeRange} (Bangladesh Standard Time)</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="size-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-ink">{venue?.name || "Online / TBA"}</div>
                    <div className="text-ink-muted">{venue?.address || "Dhaka, Bangladesh"}</div>
                  </div>
                </div>
              </div>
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
