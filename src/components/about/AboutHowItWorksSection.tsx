"use client";

import React, { useState } from "react";
import Link from "@/components/ui/Link";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type RoleTabId = "attendees" | "organizers" | "providers";

const ROLE_TABS: TabItem[] = [
  { id: "attendees", label: "Attendees", icon: <Compass className="size-4" /> },
  { id: "organizers", label: "Organizers", icon: <Calendar className="size-4" /> },
  { id: "providers", label: "Venues & Vendors", icon: <Building2 className="size-4" /> },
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
  organizers: {
    tagline: "Start free drafts, launch ticketing cleanly, and manage doors from one studio.",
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
        desc: "Launch free RSVPs or paid tiers with promo codes and duplicate-proof inventory.",
      },
      {
        num: "03",
        title: "Book Venues & Crews",
        desc: "Send itemized RFQs to partner auditoriums and vendors, or draft budgets with Aayojon AI.",
      },
      {
        num: "04",
        title: "Scan & Export Rosters",
        desc: "Assign gate staff scanners, monitor live attendance, and export verified CSV rosters.",
      },
    ],
  },
  providers: {
    tagline: "Connect directly with qualified event organizers looking for spaces and services.",
    ctaLabel: "Browse Partner Venues",
    ctaHref: "/venues",
    steps: [
      {
        num: "01",
        title: "Publish Your Specs",
        desc: "Showcase hall capacity, AC, generator backup, sound rigs, or catering packages.",
      },
      {
        num: "02",
        title: "Receive Structured RFQs",
        desc: "Review guest count, target budget, dates, and technical requirements up front.",
      },
      {
        num: "03",
        title: "Send Itemized Bids",
        desc: "Reply with transparent line-item quotations and clarify details in real-time threads.",
      },
      {
        num: "04",
        title: "Lock Dates Securely",
        desc: "Confirm bookings with verified escrow holds and issue clean agreement vouchers.",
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
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 block mb-2">
              How it works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              Explore the flow for your role.
            </h2>
          </div>

          <Tabs
            tabs={ROLE_TABS}
            activeId={activeRole}
            onChange={(id) => setActiveRole(id as RoleTabId)}
            variant="pill"
            size="md"
          />
        </div>

        <div role="tabpanel" className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 px-5 py-4 shadow-xs">
            <p className="text-sm text-ink-muted text-pretty">{current.tagline}</p>
            <Link
              href={current.ctaHref}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-600 transition-colors"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {current.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-line bg-surface p-5 shadow-card hover:border-brand-200 hover:-translate-y-0.5 transition-all duration-200 motion-reduce:transform-none"
              >
                <span className="inline-block font-mono text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 rounded-md px-2 py-0.5 tabular-nums">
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
