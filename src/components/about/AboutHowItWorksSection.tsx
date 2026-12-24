"use client";

import React, { useState } from "react";
import Link from "@/components/ui/Link";
import { AlponaRosette } from "@/components/ui/AlponaPattern";
import {
  ArrowRight,
  Calendar,
  Compass,
  CreditCard,
  Layers,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type RoleTabId = "attendees" | "hosts" | "managed";

const ROLE_TABS: Array<{
  id: RoleTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "attendees", label: "Attendees", icon: Compass },
  { id: "hosts", label: "Self-Serve Hosts", icon: Calendar },
  { id: "managed", label: "Managed Firm", icon: Layers },
];

const ROLE_CONTENT: Record<
  RoleTabId,
  {
    tagline: string;
    ctaLabel: string;
    ctaHref: string;
    steps: Array<{ num: string; title: string; desc: string }>;
  }
> = {
  attendees: {
    tagline: "From discovery to gate check-in in seconds, with instant BDT checkout.",
    ctaLabel: "Explore Events",
    ctaHref: "/events",
    steps: [
      {
        num: "01",
        title: "Discover Events",
        desc: "Browse curated concerts, workshops, tech talks, and campus fests by city or category.",
      },
      {
        num: "02",
        title: "Pick Your Tier",
        desc: "Compare free passes, student tiers, or VIP seating with live capacity guards.",
      },
      {
        num: "03",
        title: "Pay Locally in BDT",
        desc: "Check out smoothly via bKash, Nagad, Rocket, or local cards with instant confirmation.",
      },
      {
        num: "04",
        title: "Scan & Enter Offline",
        desc: "Present your cryptographic QR pass from your Digital Wallet—even on weak venue Wi-Fi.",
      },
    ],
  },
  hosts: {
    tagline: "Start free drafts, launch ticketing cleanly at 5% flat (or lower on plans), and scan doors from one studio.",
    ctaLabel: "Open Organizer Studio",
    ctaHref: "/organizer",
    steps: [
      {
        num: "01",
        title: "Create a Free Draft",
        desc: "Set event schedule, location, and poster details without any upfront setup fee.",
      },
      {
        num: "02",
        title: "Configure Ticket Tiers",
        desc: "Launch free RSVPs or paid BDT tiers with promo codes and duplicate-proof inventory.",
      },
      {
        num: "03",
        title: "Sell via bKash & Nagad",
        desc: "Accept verified local payments with ৳0 attendee fee and instant digital wallet passes.",
      },
      {
        num: "04",
        title: "Scan & Export Rosters",
        desc: "Assign gate staff scanners, monitor live attendance, and export verified CSV rosters.",
      },
    ],
  },
  managed: {
    tagline: "Hand full event production to Ayojon under one itemized BDT RFQ — decor, lighting, security, seating & printings.",
    ctaLabel: "Build Live RFQ Quote",
    ctaHref: "/services#quote-builder",
    steps: [
      {
        num: "01",
        title: "Submit Live RFQ",
        desc: "Pick your production pillars, guest count, and optional logistics in our Host Hub.",
      },
      {
        num: "02",
        title: "Approve Itemized Quote",
        desc: "Review transparent BDT breakdown with 12% management fee (8% Campus/Enterprise).",
      },
      {
        num: "03",
        title: "30% Date Lock & Prep",
        desc: "Reserve certified decor, AV lighting, security marshals, seating, and printings.",
      },
      {
        num: "04",
        title: "Execute & 20% Settle",
        desc: "Ayojon runs gate keeping and on-site ops, settling the final 20% post-event.",
      },
    ],
  },
};

const RELIABILITY_CARDS = [
  {
    icon: ShieldCheck,
    title: "Zero Duplicate Entry",
    detail: "Scanned QR passes lock immediately at the gate to stop screenshot sharing.",
  },
  {
    icon: CreditCard,
    title: "Verified MFS Webhooks",
    detail: "Paid tickets mint strictly after confirmed bKash, Nagad, or card settlement.",
  },
  {
    icon: Smartphone,
    title: "Offline Wallet Access",
    detail: "Digital passes stay cached on your device for fast entry even offline.",
  },
];

export function AboutHowItWorksSection() {
  const [activeRole, setActiveRole] = useState<RoleTabId>("attendees");
  const current = ROLE_CONTENT[activeRole];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-line bg-festive-wash py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400 block mb-2">
              How it works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              Explore the flow for your role.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="How Ayojon works by role"
            className="inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full border border-line bg-surface/90 p-1 shadow-xs dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {ROLE_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const active = activeRole === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveRole(tab.id)}
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] text-white shadow-xs dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {active && (
                    <AlponaRosette
                      variant={(idx % 4) as 0 | 1 | 2 | 3}
                      className="absolute -right-1.5 top-1/2 size-8 -translate-y-1/2 text-[#93C5FD] opacity-30 dark:text-white"
                    />
                  )}
                  <Icon className="relative z-10 size-3.5" aria-hidden />
                  <span className="relative z-10">{tab.label}</span>
                  {active && (
                    <span aria-hidden="true" className="relative z-10 text-[9px] text-[#93C5FD] dark:text-white/90">
                      ✦
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div role="tabpanel" className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 px-5 py-4 shadow-xs dark:border-white/10 dark:bg-[#18181B]/90">
            <p className="text-sm text-ink-muted text-pretty">{current.tagline}</p>
            <Link
              href={current.ctaHref}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-600 dark:text-[#93C5FD] transition-colors"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 12"
              className="pointer-events-none absolute top-8 left-12 right-12 hidden h-3 w-[calc(100%-6rem)] lg:block"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1="6"
                x2="900"
                y2="6"
                stroke="#3B82F6"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="flow-dash opacity-55"
              />
            </svg>
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {current.steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-line bg-surface/95 p-5 shadow-card hover:border-brand-300 hover:-translate-y-0.5 transition-all duration-200 motion-reduce:transform-none dark:border-[#60A5FA]/25 dark:bg-[#18181B]/95"
                >
                  <span className="inline-flex size-8 items-center justify-center rounded-full border border-[#60A5FA]/60 bg-gradient-to-br from-[#60A5FA] to-[#1E40AF] font-mono text-xs font-extrabold text-white tabular-nums shadow-xs">
                    {step.num}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted text-pretty">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {RELIABILITY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-5 shadow-xs"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700">
                  <Icon className="size-4" aria-hidden />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-ink">{card.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted text-pretty">
                    {card.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
