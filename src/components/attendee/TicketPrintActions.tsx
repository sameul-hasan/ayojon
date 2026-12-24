"use client";

import React, { useState } from "react";
import { Calendar, Check, Copy, Download, Printer } from "lucide-react";
import { buildGoogleCalendarUrl, downloadEventIcs } from "@/lib/calendar";

export function TicketPrintActions({
  ticketId,
  eventTitle,
  startsAt,
  endsAt,
  location,
}: {
  ticketId: string;
  eventTitle: string;
  startsAt: string;
  endsAt: string;
  location: string;
}) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleCopyLink = async () => {
    try {
      if (typeof window !== "undefined") {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // fallback
    }
  };

  const calendarPayload = {
    uid: ticketId,
    title: eventTitle,
    startsAt,
    endsAt,
    location,
    description: `Ayojon Official Admission Pass (${ticketId})`,
  };
  const gCalUrl = buildGoogleCalendarUrl(calendarPayload);

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={handlePrint}
        className="btn-aurora inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition"
      >
        <Printer className="size-3.5" />
        <span>Print / Save PDF</span>
      </button>

      <button
        type="button"
        onClick={() => downloadEventIcs(calendarPayload, `${ticketId}.ics`)}
        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-3.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
      >
        <Download className="size-3.5 text-brand-500" />
        <span>.ics</span>
      </button>

      <a
        href={gCalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-3.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
      >
        <Calendar className="size-3.5 text-brand-500" />
        <span>Google Calendar</span>
      </a>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-3.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-500" />
        ) : (
          <Copy className="size-3.5 text-ink-muted" />
        )}
        <span>{copied ? "Copied!" : "Copy Link"}</span>
      </button>
    </div>
  );
}
