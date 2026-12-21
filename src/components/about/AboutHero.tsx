import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Layers, QrCode, Sparkles, Ticket } from "lucide-react";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

const LIFECYCLE_ROWS = [
  {
    icon: Ticket,
    title: "Discover & MFS Checkout",
    detail: "Instant bKash, Nagad, Rocket & card ticketing in BDT.",
    status: "Verified",
    statusCls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  {
    icon: QrCode,
    title: "Offline Gate QR Pass",
    detail: "Single-scan anti-duplicate credentials ready offline.",
    status: "Instant",
    statusCls: "bg-brand-50 text-brand-700 border-brand-200 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD] dark:border-[#60A5FA]/35",
  },
  {
    icon: Layers,
    title: "Managed Event Firm RFQs",
    detail: "One itemized quote for decor, lighting, security, seating & printings.",
    status: "Managed",
    statusCls: "bg-brand-50 text-brand-700 border-brand-200 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD] dark:border-[#60A5FA]/35",
  },
];

const HIGHLIGHTS = [
  {
    icon: Ticket,
    label: "BDT Native",
    detail: "bKash, Nagad, Rocket & cards",
  },
  {
    icon: QrCode,
    label: "Offline QR",
    detail: "Single-scan anti-duplicate passes",
  },
  {
    icon: Layers,
    label: "Managed RFQs",
    detail: "End-to-end production quotes",
  },
  {
    icon: Sparkles,
    label: "৳0 to Start",
    detail: "Free drafts, pay when publishing",
  },
];

export function AboutHero() {
  return (
    <section className="relative overflow-hidden bg-festive-wash border-b border-line">
      <CornerQuarterMandalas className="text-[#1E40AF]/22 dark:text-[#93C5FD]/36" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Narrative Column */}
          <div className="lg:col-span-7">
            <h1 className="text-[clamp(2rem,1.25rem+2.6vw,3.35rem)] font-bold tracking-tight leading-[1.1] text-ink text-balance">
              The modern platform for{" "}
              <span className="text-festive-gradient">events, tickets, and managed production</span>{" "}
              in Bangladesh.
            </h1>

            <p className="mt-5 max-w-[58ch] text-base sm:text-lg leading-relaxed text-ink-muted text-pretty">
              Ayojon connects attendees, university clubs, and organizers on one transparent platform — offering self-serve BDT ticketing alongside full-service event management (decor, lighting, security, furniture, printings, and gate operations) under one itemized quotation.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/events"
                className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold"
              >
                <span>Explore Events</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/organizer"
                className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-200 hover:bg-canvas-alt transition-colors"
              >
                Host an Event
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-600 dark:text-[#93C5FD] transition-colors"
              >
                <span>Host Hub</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Ecosystem Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-line bg-surface shadow-pop overflow-hidden">
              <div aria-hidden className="h-[3px] w-full bg-festive-ribbon" />

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">Platform Overview</p>
                    <h2 className="text-lg font-bold text-ink">One Connected Lifecycle</h2>
                  </div>
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                    BDT Native
                  </span>
                </div>

                <div className="space-y-3">
                  {LIFECYCLE_ROWS.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.title}
                        className="flex items-start gap-3 rounded-xl border border-line bg-canvas/70 p-3.5"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                          <Icon className="size-4" aria-hidden />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-ink truncate">{row.title}</p>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${row.statusCls}`}
                            >
                              {row.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted text-pretty">
                            {row.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href="/ai-event-assistant"
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-brand-200/80 bg-brand-50/70 px-4 py-2.5 text-xs font-semibold text-brand-700 hover:bg-brand-100/70 transition-colors group"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="size-4 shrink-0" aria-hidden />
                    <span>Plan budgets &amp; RFQs with Ayojon AI</span>
                  </span>
                  <ArrowRight className="size-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Highlight Strip */}
        <dl className="mt-14 pt-8 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-6">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-surface text-brand-700">
                  <Icon className="size-4" aria-hidden />
                </div>
                <div>
                  <dt className="text-sm font-bold text-ink">{item.label}</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-ink-muted text-pretty">
                    {item.detail}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
      <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
    </section>
  );
}
