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

export function AboutPackagesSection() {
  const [includeSpotlight, setIncludeSpotlight] = useState(false);

  return (
    <section id="packages" className="scroll-mt-24 py-16 sm:py-22 bg-canvas">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 block mb-2">
              Pricing
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              Transparent hosting packages.
            </h2>
            <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-ink-muted text-pretty">
              Start with free drafts and pay once when you publish. Clear BDT rates built for Bangladesh&apos;s university clubs and organizers.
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
                        ? "bg-festive-cta text-white shadow-sm hover:brightness-[1.06]"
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

        <div className="mt-6 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#EFF6FF] via-surface to-[#DBEAFE]/70 p-6 shadow-xs dark:border-brand-500/25 dark:from-[#0F172A] dark:via-[#18181B] dark:to-[#172554]/60">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Updated Commission &amp; Managed Event Pricing
              </p>
              <p className="text-sm leading-relaxed text-ink">
                <strong>Self-Serve Ticketing:</strong> <strong>5% flat</strong> commission on paid tickets (<strong>0%</strong> on free events, <strong>৳0</strong> attendee fee).{" "}
                <strong>Managed Event Firm:</strong> <strong>10% flat</strong> ticketing commission plus a <strong>12% management fee</strong> (reduced to <strong>8%</strong> for Enterprise &amp; Campus packages) on itemized decor, lighting, security, seating, printings, and gate maintenance — billed in <strong>30% / 50% / 20%</strong> milestones with transparent extra charges.
              </p>
            </div>
            <Link
              href="/services#quote-builder"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 transition"
            >
              <span>Build Managed Quote</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
