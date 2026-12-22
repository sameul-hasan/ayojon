"use client";

import React from "react";
import Link from "@/components/ui/Link";
import { RefreshCw, Receipt } from "lucide-react";
import type { DatabaseState, Order } from "@/lib/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { formatBDT } from "@/lib/ui/cn";

function orderTone(status: Order["status"]): BadgeTone {
  switch (status) {
    case "PAID":
      return "success";
    case "PENDING":
    case "AWAITING_VERIFICATION":
      return "warning";
    case "FAILED":
    case "CANCELLED":
      return "danger";
    case "REFUNDED":
      return "info";
  }
}

export function BookingHistory({
  orders,
  db,
  onVerifyPendingOrder,
}: {
  orders: Order[];
  db: DatabaseState;
  onVerifyPendingOrder?: (orderId: string) => Promise<void>;
}) {
  const [verifyingId, setVerifyingId] = React.useState<string | null>(null);

  const handleVerify = async (orderId: string) => {
    if (!onVerifyPendingOrder) return;
    setVerifyingId(orderId);
    try {
      await onVerifyPendingOrder(orderId);
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {orders.map((ord) => {
        const event = db.events.find((e) => e.id === ord.event_id);
        const items = db.order_items.filter((i) => i.order_id === ord.id);
        const payment = db.payments.find((p) => p.order_id === ord.id);

        return (
          <div
            key={ord.id}
            className="rounded-2xl border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-4 sm:p-5 shadow-xs transition-colors hover:border-brand-300 dark:hover:border-brand-500/40"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={orderTone(ord.status)}>{ord.status}</Badge>
                  <span className="font-mono text-xs text-ink-muted">#{ord.id}</span>
                  <span className="text-xs text-ink-muted">
                    {new Date(ord.created_at).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Dhaka",
                    })}
                  </span>
                </div>

                <h4 className="text-base font-bold text-ink">
                  {event ? (
                    <Link href={`/events/${event.slug}`} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                      {event.title}
                    </Link>
                  ) : (
                    ord.order_type
                  )}
                </h4>

                <p className="text-xs text-ink-muted">
                  Buyer: <span className="text-ink font-medium">{ord.attendee_name}</span> ({ord.attendee_email})
                  {ord.attendee_phone && ` · ${ord.attendee_phone}`}
                </p>

                {items.length > 0 && (
                  <ul className="pt-1 text-xs text-ink-muted space-y-0.5 tabular-nums">
                    {items.map((it) => (
                      <li key={it.id} className="flex items-center gap-1.5">
                        <Receipt className="size-3 text-brand-500 shrink-0" />
                        <span>
                          {it.quantity} × {it.description} — <strong className="text-ink">{formatBDT(it.line_total_minor)}</strong>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex shrink-0 flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 border-t border-line pt-3 sm:border-t-0 sm:pt-0">
                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Total</p>
                  <p className="text-lg font-extrabold text-ink tabular-nums">{formatBDT(ord.total_minor)}</p>
                </div>

                {ord.status === "PENDING" && onVerifyPendingOrder && (
                  <button
                    type="button"
                    disabled={verifyingId === ord.id}
                    onClick={() => handleVerify(ord.id)}
                    className="btn-aurora inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    <RefreshCw className={`size-3.5 ${verifyingId === ord.id ? "animate-spin" : ""}`} />
                    <span>{verifyingId === ord.id ? "Verifying..." : "Verify Payment"}</span>
                  </button>
                )}

                {payment && (
                  <span className="rounded-full border border-line bg-canvas-alt/80 dark:bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-mono font-semibold text-ink-muted">
                    {payment.provider.replace("_SANDBOX", "")}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
