"use client";

import React, { useState } from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/ui/cn";

export interface PackageTier {
  code: string;
  name: string;
  price: string;
  priceBDT: number;
  commissionPct: string;
  summary: string;
  badge?: string;
  popular?: boolean;
  features: string[];
}

export const ORGANIZER_PACKAGES: PackageTier[] = [
  {
    code: "BASIC",
    name: "Basic",
    price: "৳799",
    priceBDT: 799,
    commissionPct: "2.5%",
    summary: "Essential publishing and ticketing for campus clubs and single-track events.",
    features: [
      "1 public event publication",
      "2.5% organizer cut · ৳0 attendee fee",
      "bKash, Nagad & card checkout",
      "QR passes & gate scanner",
    ],
  },
  {
    code: "PROMOTED",
    name: "Promoted",
    price: "৳1,499",
    priceBDT: 1499,
    commissionPct: "1.5%",
    summary: "Boosted discovery and UTM tracking for workshops and conferences.",
    popular: true,
    badge: "Most Popular",
    features: [
      "Everything in Basic",
      "1.5% organizer cut · ৳0 attendee fee",
      "Boosted category placement",
      "Campaign UTM tracking links",
    ],
  },
  {
    code: "PLUS",
    name: "Plus",
    price: "৳2,699",
    priceBDT: 2699,
    commissionPct: "1.0%",
    summary: "Custom branding, scanner teams, and RFQ bidding for growing summits.",
    features: [
      "Everything in Promoted",
      "1.0% organizer cut · ৳0 attendee fee",
      "Custom domain & CNAME routing",
      "Multi-staff scanner accounts",
    ],
  },
  {
    code: "PREMIUM",
    name: "Premium",
    price: "৳4,999",
    priceBDT: 4999,
    commissionPct: "0.5%",
    summary: "Full-scale event operations for major festivals, expos, and tech summits.",
    features: [
      "Everything in Plus",
      "0.5% lowest organizer cut · ৳0 attendee fee",
      "Homepage carousel spotlight",
      "Multi-gate attendance analytics",
    ],
  },
];

const UNIFIED_PRICING_MATRIX = [
  {
    aspect: "Paid Ticketing Commission",
    selfServe: "5% Pay-As-You-Go · 0.5%–2.5% on Hosting Plans",
    managed: "10% flat per paid ticket",
  },
  {
    aspect: "Free Events",
    selfServe: "0% (৳0 commission)",
    managed: "0% (৳0 commission)",
  },
  {
    aspect: "Attendee Platform Fee",
    selfServe: "৳0 (never charged to buyers)",
    managed: "৳0 (never charged to buyers)",
  },
  {
    aspect: "Production Management Fee",
    selfServe: "None (self-managed)",
    managed: "12% standard · 8% Campus & Enterprise",
  },
  {
    aspect: "Optional Extra Charges",
    selfServe: "None",
    managed: "Overtime >10h +৳12,000 · Urgent <48h +15% · Out-of-Dhaka +৳18,000",
  },
  {
    aspect: "Settlement & Milestones",
    selfServe: "Direct BDT organizer payout",
    managed: "30% Lock Date → 50% 7d Pre-Event → 20% Post-Event",
  },
];

export function AboutPackagesSection() {
  const [includeSpotlight, setIncludeSpotlight] = useState(false);

  return (
    <section id="pricing" className="scroll-mt-24 py-16 sm:py-22 bg-transparent">
      <div id="packages" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-[#60A5FA] block mb-2">
              Unified Pricing &amp; Hosting Plans
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              Hosting plans &amp; managed production rates.
            </h2>
            <p className="mt-2.5 max-w-[64ch] text-base leading-relaxed text-ink-muted text-pretty">
              Start with free drafts or Pay-As-You-Go at <strong>5% flat</strong> (<strong>0%</strong> on free events), lock lower ticket cuts with one-time hosting plans below, or request a full Managed Event Firm quotation.
            </p>
          </div>

          <div className="inline-flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-xs self-start lg:self-auto">
            <Sparkles className="size-4 text-brand-600 shrink-0" aria-hidden />
            <span id="spotlight-addon-label" className="text-xs font-semibold text-ink">
              Include 14-day Homepage Spotlight (+৳500)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={includeSpotlight}
              aria-labelledby="spotlight-addon-label"
              onClick={() => setIncludeSpotlight((prev) => !prev)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors",
                includeSpotlight
                  ? "border-brand-600 bg-brand-600"
                  : "border-line bg-canvas-alt"
              )}
            >
              <span
                className={cn(
                  "inline-block size-4 rounded-full bg-surface shadow-xs transition-transform",
                  includeSpotlight ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ORGANIZER_PACKAGES.map((pkg) => {
            const effectiveBDT = pkg.priceBDT + (includeSpotlight ? 500 : 0);
            return (
              <div
                key={pkg.code}
                className={cn(
                  "rounded-2xl border bg-surface shadow-card overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-pop",
                  pkg.popular ? "border-brand-300 ring-1 ring-brand-500/20" : "border-line"
                )}
              >
                <div>
                  {pkg.popular && (
                    <div aria-hidden className="h-[3px] w-full bg-festive-ribbon" />
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">{pkg.name}</h3>
                      {pkg.badge && (
                        <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-700">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5 whitespace-nowrap">
                      <span className="font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
                        ৳{effectiveBDT.toLocaleString("en-US")}
                      </span>
                      <span className="text-xs text-ink-muted">/ event</span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-brand-200/70 bg-canvas-alt px-3 py-1.5 text-[11px]">
                      <span className="font-medium text-ink-muted">Organizer cut</span>
                      <span className="font-mono font-bold text-brand-700 whitespace-nowrap">
                        {pkg.commissionPct} / ticket
                      </span>
                    </div>

                    {includeSpotlight && (
                      <p className="mt-1 text-[11px] font-medium text-brand-700">
                        Includes +৳500 spotlight
                      </p>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-ink-muted text-pretty">
                      {pkg.summary}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-line pt-4">
                      {pkg.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs leading-relaxed text-ink"
                        >
                          <Check className="size-3.5 text-brand-600 shrink-0 mt-0.5" aria-hidden />
                          <span className="text-pretty">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Link
                    href="/organizer"
                    className={cn(
                      "inline-flex w-full min-h-11 items-center justify-center gap-1.5 rounded-btn px-4 py-2 text-xs font-semibold transition-all",
                      pkg.popular
                        ? "btn-aurora"
                        : "border border-line bg-canvas-alt text-ink hover:border-brand-200 hover:bg-brand-50/60"
                    )}
                  >
                    <span>Select {pkg.name}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* UNIFIED SELF-SERVE VS. MANAGED EVENT FIRM PRICING MATRIX */}
        <div className="mt-10 overflow-x-auto rounded-2xl border border-line bg-surface/95 shadow-card dark:border-[#60A5FA]/25 dark:bg-[#18181B]/95">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas-alt/70 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3.5">Pricing Dimension</th>
                <th className="px-5 py-3.5 text-ink">Self-Serve Host</th>
                <th className="px-5 py-3.5 text-brand-700 dark:text-[#93C5FD]">Managed Event Firm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {UNIFIED_PRICING_MATRIX.map((row) => (
                <tr key={row.aspect} className="hover:bg-canvas-alt/40">
                  <td className="px-5 py-3.5 font-semibold text-ink">{row.aspect}</td>
                  <td className="px-5 py-3.5 text-ink-muted">{row.selfServe}</td>
                  <td className="px-5 py-3.5 font-medium text-ink">{row.managed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#EFF6FF] via-surface to-[#DBEAFE]/70 p-6 shadow-xs dark:border-brand-500/25 dark:from-[#0F172A] dark:via-[#18181B] dark:to-[#172554]/60">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
                Need Decor, Lighting, Security, Seating &amp; Printings?
              </p>
              <p className="text-sm leading-relaxed text-ink">
                Use our interactive RFQ Builder on the <strong>Host Hub</strong> to calculate your exact itemized BDT quotation and <strong>30% / 50% / 20%</strong> milestone schedule.
              </p>
            </div>
            <Link
              href="/services#quote-builder"
              className="btn-aurora inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-xs font-semibold"
            >
              <span>Build Live RFQ Quote</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
