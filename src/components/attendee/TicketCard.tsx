"use client";

import React, { useState } from "react";
import Link from "@/components/ui/Link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  ScanLine,
  Send,
  ShieldCheck,
  Ticket as TicketIcon,
} from "lucide-react";
import type { DatabaseState, TicketRecord } from "@/lib/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";
import { DiagonalCornerBlooms } from "@/components/ui/AlponaPattern";
import { Logo } from "@/components/layout/Logo";

function ticketTone(status: TicketRecord["status"]): BadgeTone {
  switch (status) {
    case "VALID":
      return "success";
    case "USED":
      return "info";
    case "CANCELLED":
      return "danger";
    case "TRANSFERRED":
      return "neutral";
    default:
      return "neutral";
  }
}

export function TicketCard({
  ticket,
  db,
  onOpenQr,
  onSendToScanner,
  onTransferTicket,
}: {
  ticket: TicketRecord;
  db: DatabaseState;
  onOpenQr: (t: TicketRecord) => void;
  onSendToScanner?: (qrToken: string, eventId: string) => void;
  onTransferTicket?: (t: TicketRecord) => void;
}) {
  const event = db.events.find((e) => e.id === ticket.event_id);
  const venue = db.venues.find((v) => v.id === event?.venue_id);
  const checkIn = db.check_ins.find((c) => c.ticket_id === ticket.id);
  const isOnline = event?.is_online;
  const location = isOnline ? "Online event" : [venue?.name, venue?.city].filter(Boolean).join(", ");
  const dateStr = event
    ? new Date(event.starts_at).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Dhaka",
      })
    : "";

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md shadow-card transition-all duration-200 hover:border-brand-300 dark:hover:border-brand-500/40">
      {/* Sapphire top hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF]" />

      {/* Subtle corner Alpona bloom (A3) */}
      <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />

      <div className="relative z-10 flex flex-col sm:flex-row">
        {/* Left Boarding-Pass Details */}
        <div className="min-w-0 flex-1 p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={ticketTone(ticket.status)}>
              {ticket.status === "VALID" ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}
              {ticket.status}
            </Badge>
            <span className="rounded-full border border-brand-200/80 dark:border-brand-500/30 bg-brand-50/80 dark:bg-brand-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
              {ticket.ticket_type_name}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">#{ticket.id.slice(0, 12)}</span>
          </div>

          <h3 className="text-base sm:text-lg font-bold leading-snug text-ink">
            {event ? (
              <Link href={`/events/${event.slug}`} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                {event.title}
              </Link>
            ) : (
              ticket.ticket_type_name
            )}
          </h3>

          <div className="space-y-1.5 text-xs text-ink-muted">
            {dateStr && (
              <p className="flex items-center gap-2">
                <CalendarDays className="size-3.5 shrink-0 text-brand-500" aria-hidden />
                <span>{dateStr}</span>
              </p>
            )}
            {location && (
              <p className="flex items-center gap-2">
                <MapPin className="size-3.5 shrink-0 text-brand-500" aria-hidden />
                <span className="truncate">{location}</span>
              </p>
            )}
            <p className="pt-1 text-ink-muted">
              Holder: <strong className="font-semibold text-ink">{ticket.attendee_name}</strong>{" "}
              <span className="text-[11px]">({ticket.attendee_email})</span>
            </p>
          </div>

          {checkIn && (
            <div className="rounded-xl border border-line bg-canvas-alt/80 dark:bg-white/[0.03] px-3 py-2 text-[11px] text-ink-muted">
              Checked in: {new Date(checkIn.checked_in_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })} · Staff:{" "}
              <span className="font-semibold text-ink">{checkIn.staff_name}</span>
            </div>
          )}
        </div>

        {/* Right Perforated QR Stub */}
        <div className="relative flex shrink-0 flex-col items-center justify-between gap-2.5 border-t border-dashed border-line sm:border-t-0 sm:border-l p-5 sm:w-44 bg-canvas-alt/40 dark:bg-white/[0.02]">
          <span
            aria-hidden
            className="hidden sm:block absolute -left-2.5 -top-2.5 size-5 rounded-full bg-canvas dark:bg-[#09090B] border border-line"
          />
          <span
            aria-hidden
            className="hidden sm:block absolute -left-2.5 -bottom-2.5 size-5 rounded-full bg-canvas dark:bg-[#09090B] border border-line"
          />
          <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
            ADMIT ONE
          </span>
          <button
            type="button"
            onClick={() => onOpenQr(ticket)}
            className="group cursor-pointer rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-xs transition hover:border-brand-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label={`Open QR code for ${ticket.ticket_type_name}`}
          >
            <QrMatrixSvg tokenHash={ticket.token_hash} size={102} />
            <span className="mt-1.5 block text-center text-[10px] font-bold uppercase tracking-wider text-brand-600 group-hover:underline">
              Tap to expand
            </span>
          </button>

          <div className="flex flex-col items-center gap-1.5 w-full">
            <Link
              href={`/tickets/${ticket.id}`}
              className="btn-aurora inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white transition"
            >
              <TicketIcon className="size-3.5" />
              <span>Full Pass</span>
            </Link>

            <div className="flex w-full items-center justify-center gap-1">
              {onTransferTicket && ticket.status === "VALID" && (
                <button
                  type="button"
                  onClick={() => onTransferTicket(ticket)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition"
                >
                  <Send className="size-3" />
                  <span>Transfer</span>
                </button>
              )}

              {onSendToScanner && (
                <button
                  type="button"
                  onClick={() => onSendToScanner(ticket.qr_token, ticket.event_id)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-canvas-alt hover:text-ink transition"
                >
                  <ScanLine className="size-3" />
                  <span>Test</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TicketQrModal({
  ticket,
  db,
  open,
  onClose,
}: {
  ticket: TicketRecord | null;
  db: DatabaseState;
  open: boolean;
  onClose: () => void;
}) {
  const [showToken, setShowToken] = useState(false);
  if (!ticket) return null;
  const event = db.events.find((e) => e.id === ticket.event_id);

  return (
    <Modal open={open} onClose={onClose} title="Admission Pass">
      <div className="space-y-4 text-center">
        <div className="flex justify-center pb-1">
          <Logo size="xs" variant="full" href="" />
        </div>
        <div>
          <Badge tone={ticketTone(ticket.status)}>{ticket.status}</Badge>
          <h3 className="mt-2 text-lg font-bold text-ink">{event?.title ?? "Event Ticket"}</h3>
          <p className="text-xs text-ink-muted">
            {ticket.ticket_type_name} · {ticket.attendee_name}
          </p>
        </div>

        {/* Pure white QR frame so gate scanners read cleanly in Light and Dark modes */}
        <div className="flex justify-center py-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <QrMatrixSvg tokenHash={ticket.token_hash} size={216} />
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="size-4 text-brand-500 shrink-0" />
          <span>Present at the venue gate. Staff scanner verifies the SHA-256 hash.</span>
        </p>

        <div className="flex items-center justify-center gap-2 pt-1">
          <Link
            href={`/tickets/${ticket.id}`}
            onClick={onClose}
            className="btn-aurora inline-flex h-10 items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold text-white transition"
          >
            <TicketIcon className="size-4" />
            <span>Open Dedicated Pass / Print</span>
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] p-3 text-left">
          <button
            type="button"
            onClick={() => setShowToken((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <span>Cryptographic details</span>
            <ChevronDown className={`size-3.5 transition-transform ${showToken ? "rotate-180" : ""}`} />
          </button>
          {showToken && (
            <div className="mt-2 space-y-1 font-mono text-[11px] text-ink-muted">
              <p className="break-all">Hash: {ticket.token_hash}</p>
              <p className="break-all">Token: {ticket.qr_token}</p>
              <p className="pt-1 text-[10px] text-amber-600 dark:text-amber-400">
                Keep the token private. Anyone with it can claim this entry pass.
              </p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
