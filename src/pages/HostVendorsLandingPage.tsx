import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Link from "@/components/ui/Link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  Globe,
  Layers,
  MessageSquare,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";

type PersonaMode = "hosts" | "vendors";

const HOST_FEATURES = [
  {
    icon: Layers,
    title: "6-Step Event Studio",
    desc: "Configure schedules, ticket tiers, and cover visuals in minutes with free unlimited drafts.",
  },
  {
    icon: Ticket,
    title: "bKash, Nagad & Card Ticketing",
    desc: "Collect instant payments in BDT with automated verification and net payout tracking.",
  },
  {
    icon: QrCode,
    title: "Offline Anti-Fraud QR Gate",
    desc: "Single-use cryptographic passes with instant staff scanning — even on weak venue Wi-Fi.",
  },
  {
    icon: Globe,
    title: "Custom Subdomains & CNAMEs",
    desc: "Launch dedicated event microsites on your own domain or an instant Ayojon subdomain.",
  },
  {
    icon: BarChart3,
    title: "UTM & Revenue Analytics",
    desc: "Track campus ambassadors, referral links, and real-time conversion funnels.",
  },
  {
    icon: Sparkles,
    title: "Ayojon AI Event Architect",
    desc: "Generate event budgets, timelines, and venue RFQ briefs in seconds.",
  },
];

const VENDOR_FEATURES = [
  {
    icon: Building2,
    title: "Verified Partner Directory",
    desc: "Showcase your auditorium, convention hall, sound rig, catering, or stage production across Bangladesh.",
  },
  {
    icon: FileText,
    title: "Structured Organizer RFQs",
    desc: "Receive complete briefs with dates, headcount, city, and technical requirements — zero guesswork.",
  },
  {
    icon: Wallet,
    title: "Itemized Quotation Builder",
    desc: "Send transparent BDT line-item quotes, revise terms, and convert bids into confirmed bookings.",
  },
  {
    icon: ShieldCheck,
    title: "Date Locking & Deposit Protection",
    desc: "Eliminate double-bookings with verified deposit milestones and locked event dates.",
  },
  {
    icon: MessageSquare,
    title: "Direct Organizer Chat",
    desc: "Keep every negotiation, floorplan note, and schedule update inside one RFQ thread.",
  },
  {
    icon: Users,
    title: "Repeat Institutional Demand",
    desc: "Connect directly with university clubs, tech summits, concerts, and corporate organizers.",
  },
];

const PRICING_TIERS = [
  {
    name: "Free Draft & Partner Listing",
    price: "৳0",
    cadence: "Forever free to start",
    desc: "Build full event drafts, plan budgets with AI, or list your venue and vendor services in the public directory.",
    points: [
      "Unlimited event drafts & schedules",
      "Public venue & vendor directory listing",
      "Receive & respond to organizer RFQs",
    ],
    ctaLabel: "Start Free",
    ctaHref: "/login",
    highlighted: false,
  },
  {
    name: "Pay-As-You-Sell",
    price: "5%",
    cadence: "Per paid ticket sold",
    desc: "Zero upfront cost when publishing paid events. Ideal for university fests, workshops, and community concerts.",
    points: [
      "bKash, Nagad, Rocket & Card checkout",
      "Single-use cryptographic QR passes",
      "Direct net payout settlement",
    ],
    ctaLabel: "Open Organizer Studio",
    ctaHref: "/organizer",
    highlighted: true,
  },
  {
    name: "Pro Hosting Packages",
    price: "Fixed BDT",
    cadence: "Flat-rate event plans",
    desc: "Predictable flat-fee packages for high-volume summits, festivals, and multi-day conferences.",
    points: [
      "Custom CNAME event microsite",
      "Multi-staff QR gate check-in roles",
      "Priority moderation & sponsor matching",
    ],
    ctaLabel: "Explore Packages",
    ctaHref: "/about#packages",
    highlighted: false,
  },
];

export function HostVendorsLandingPage() {
  const [searchParams] = useSearchParams();
  const [persona, setPersona] = useState<PersonaMode>(() =>
    searchParams.get("role") === "vendors" ? "vendors" : "hosts"
  );

  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "vendors" || roleParam === "hosts") {
      setPersona(roleParam);
    }
  }, [searchParams]);

  useEffect(() => {
    document.title = "For Hosts & Vendors | Ayojon";
  }, []);

  const isHosts = persona === "hosts";

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <PublicNavbar activeHref="/partners" />

      <main className="flex-1">
        {/* 1. EDITORIAL HERO WITH INTERACTIVE PERSONA TOGGLE */}
        <section className="relative overflow-hidden border-b border-line bg-festive-wash">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left Copy Column */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-brand-200 bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-xs">
                  <span>Ayojon for Hosts &amp; Partners ·</span>
                  <span lang="bn">আয়োজন</span>
                </div>

                {/* Interactive Persona Switcher */}
                <div
                  role="tablist"
                  aria-label="Choose partner role"
                  className="inline-flex rounded-btn border border-line bg-surface p-1 shadow-xs"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isHosts}
                    onClick={() => setPersona("hosts")}
                    className={`rounded-[10px] px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      isHosts
                        ? "bg-festive-cta text-white shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Event Hosts &amp; Organizers
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isHosts}
                    onClick={() => setPersona("vendors")}
                    className={`rounded-[10px] px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      !isHosts
                        ? "bg-festive-cta text-white shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Venues &amp; Event Vendors
                  </button>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-ink text-balance">
                  {isHosts ? (
                    <>
                      Launch events, sell tickets in BDT, and{" "}
                      <span className="text-brand-600">run every gate seamlessly.</span>
                    </>
                  ) : (
                    <>
                      Turn empty hall dates and production gear into{" "}
                      <span className="text-brand-600">verified bookings.</span>
                    </>
                  )}
                </h1>

                <p className="max-w-[58ch] text-base sm:text-lg text-ink-muted leading-relaxed text-pretty">
                  {isHosts
                    ? "One studio for Dhaka, Chattogram, Sylhet, and campus organizers. Draft for free, accept bKash/Nagad & Cards, hire verified venues via RFQs, and scan anti-fraud QR passes."
                    : "List your auditorium, convention hall, AV setup, or catering team in Bangladesh's curated directory. Receive structured RFQs, send itemized quotes, and lock dates."}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={isHosts ? "/organizer" : "/provider"}
                    className="inline-flex min-h-12 items-center gap-2 rounded-btn bg-festive-cta px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.22)] hover:brightness-105 transition"
                  >
                    <span>{isHosts ? "Open Organizer Studio" : "Open Provider Studio"}</span>
                    <ArrowRight className="size-4" />
                  </Link>

                  <Link
                    href={isHosts ? "/provider" : "/organizer"}
                    className="inline-flex min-h-12 items-center gap-2 rounded-btn border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:border-brand-200 hover:bg-canvas-alt transition"
                  >
                    <span>{isHosts ? "I'm a Venue / Vendor" : "I'm an Event Host"}</span>
                  </Link>
                </div>
              </div>

              {/* Right Dark Sapphire Studio Snapshot Card */}
              <div className="lg:col-span-5">
                <div className="rounded-[20px] border border-[#27272A] bg-sapphire-dark p-6 text-white shadow-pop space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                        {isHosts ? "Organizer Studio Preview" : "Provider Portal Preview"}
                      </p>
                      <h2 className="mt-0.5 text-lg font-bold text-white">
                        {isHosts ? "Dhaka Tech & Campus Summits" : "KIB Auditorium & AV Partners"}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="size-3.5" />
                      <span>Live</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {isHosts ? (
                      <>
                        <div className="rounded-card border border-white/10 bg-white/5 p-3.5">
                          <p className="text-[11px] text-[#A1A1AA]">Draft &amp; Setup</p>
                          <p className="mt-1 text-xl font-extrabold tabular-nums">৳0</p>
                          <p className="mt-0.5 text-[11px] text-[#60A5FA]">Pay when publishing</p>
                        </div>
                        <div className="rounded-card border border-white/10 bg-white/5 p-3.5">
                          <p className="text-[11px] text-[#A1A1AA]">Gate Check-In</p>
                          <p className="mt-1 text-xl font-extrabold tabular-nums">Offline QR</p>
                          <p className="mt-0.5 text-[11px] text-emerald-300">Anti-duplicate pass</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="rounded-card border border-white/10 bg-white/5 p-3.5">
                          <p className="text-[11px] text-[#A1A1AA]">Listing Fee</p>
                          <p className="mt-1 text-xl font-extrabold tabular-nums">৳0</p>
                          <p className="mt-0.5 text-[11px] text-[#60A5FA]">Verified Partner badge</p>
                        </div>
                        <div className="rounded-card border border-white/10 bg-white/5 p-3.5">
                          <p className="text-[11px] text-[#A1A1AA]">RFQ Workflow</p>
                          <p className="mt-1 text-xl font-extrabold tabular-nums">Itemized</p>
                          <p className="mt-0.5 text-[11px] text-emerald-300">Direct date locking</p>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {(isHosts
                      ? [
                          "Instant bKash, Nagad, Rocket & Card checkout",
                          "Direct venue & catering RFQs from your dashboard",
                          "Real-time UTM tracking & CSV attendee exports",
                        ]
                      : [
                          "Structured RFQs with city, date & capacity",
                          "Interactive itemized quotation builder in BDT",
                          "Direct organizer chat & confirmed booking calendar",
                        ]
                    ).map((line) => (
                      <div
                        key={line}
                        className="flex items-center gap-2.5 rounded-[12px] border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white/90"
                      >
                        <CheckCircle2 className="size-4 shrink-0 text-[#60A5FA]" />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 4-METRIC TRUST STRIP */}
        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: "৳0", label: "To draft events & list venues" },
              { value: "bKash · Nagad", label: "Instant BD MFS & Card checkout" },
              { value: "Offline QR", label: "Single-scan anti-fraud passes" },
              { value: "Direct RFQs", label: "Zero middleman venue bidding" },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-brand-600 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. DUAL-TRACK FEATURE SHOWCASE */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Built for Both Sides of Every Event
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Everything Hosts &amp; Partners need in one connected workspace
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Hosts Column */}
            <div className="rounded-[20px] border border-line bg-surface p-6 sm:p-8 shadow-card flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-[12px] bg-brand-50 text-brand-600 border border-brand-200">
                      <CalendarDays className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-ink">For Event Hosts &amp; Organizers</h3>
                      <p className="text-xs text-ink-muted">Clubs, summits, concerts &amp; workshops</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {HOST_FEATURES.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.title} className="space-y-1.5 rounded-card border border-line/70 bg-canvas-alt p-4">
                        <Icon className="size-4 text-brand-600" />
                        <p className="text-sm font-bold text-ink">{f.title}</p>
                        <p className="text-xs text-ink-muted leading-relaxed">{f.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/organizer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.18)] hover:brightness-105 transition"
                >
                  <span>Start Hosting Free</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Vendors & Venues Column */}
            <div className="rounded-[20px] border border-line bg-surface p-6 sm:p-8 shadow-card flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-[12px] bg-brand-50 text-brand-600 border border-brand-200">
                      <Building2 className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-ink">For Venues &amp; Event Vendors</h3>
                      <p className="text-xs text-ink-muted">Auditoriums, convention halls &amp; production</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {VENDOR_FEATURES.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.title} className="space-y-1.5 rounded-card border border-line/70 bg-canvas-alt p-4">
                        <Icon className="size-4 text-brand-600" />
                        <p className="text-sm font-bold text-ink">{f.title}</p>
                        <p className="text-xs text-ink-muted leading-relaxed">{f.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/provider"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.18)] hover:brightness-105 transition"
                >
                  <span>Join as a Partner</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/venues"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-btn border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-canvas-alt transition"
                >
                  <span>Browse Directory</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TRANSPARENT BDT PRICING */}
        <section className="border-y border-line bg-canvas-alt">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Transparent BDT Pricing
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                Start free, scale when your event goes live
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {PRICING_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-[20px] border p-6 flex flex-col justify-between space-y-6 ${
                    tier.highlighted
                      ? "border-brand-600 bg-surface shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
                      : "border-line bg-surface shadow-card"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">{tier.name}</h3>
                      {tier.highlighted && (
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 border border-brand-200">
                          Popular
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-3xl font-extrabold text-ink tabular-nums">
                        {tier.price}
                      </span>
                      <span className="ml-2 text-xs text-ink-muted">{tier.cadence}</span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">{tier.desc}</p>
                    <ul className="space-y-2 pt-1">
                      {tier.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-xs text-ink">
                          <CheckCircle2 className="size-3.5 shrink-0 text-brand-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={tier.ctaHref}
                    className={`inline-flex items-center justify-center gap-2 rounded-btn px-4 py-2.5 text-xs font-semibold transition ${
                      tier.highlighted
                        ? "bg-festive-cta text-white shadow-sm hover:brightness-105"
                        : "border border-line bg-canvas-alt text-ink hover:border-brand-200"
                    }`}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. 3-STEP ONBOARDING */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              How Onboarding Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Live in three simple steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create your Ayojon account",
                desc: "Sign in with Google or email in seconds. Every account can upgrade from Profile anytime.",
              },
              {
                step: "02",
                title: "Activate Host or Partner role",
                desc: "Request Organizer, Venue Partner, or Vendor verification and unlock your dedicated Studio.",
              },
              {
                step: "03",
                title: "Publish, quote & get paid in BDT",
                desc: "Sell QR tickets or accept organizer RFQs with transparent payouts and audit trails.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-card border border-line bg-surface p-6 shadow-card space-y-3"
              >
                <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-700">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-ink">{item.title}</h3>
                <p className="text-xs text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* NEW: AYOOJN MANAGED EVENT MANAGEMENT & QUOTATION SYSTEM */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-[24px] border border-brand-200/80 bg-gradient-to-br from-[#EFF6FF] via-surface to-[#DBEAFE]/75 p-7 shadow-card dark:border-brand-500/25 dark:from-[#0F172A] dark:via-[#18181B] dark:to-[#172554]/70 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-3xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-surface px-3 py-1 text-xs font-bold text-brand-700 dark:border-brand-500/30 dark:text-[#93C5FD]">
                  <Sparkles className="size-3.5 text-brand-600" aria-hidden />
                  <span>New · Ayojon Managed Event Management &amp; Quotations</span>
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Hand Full Event Production to Ayojon Under One Quote
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Standalone venue booking has been replaced by Ayojon&apos;s end-to-end Event Management Firm. We handle venue decoration, stage lighting &amp; sound, security &amp; crowd marshals, tables &amp; chairs, printings &amp; supporting materials, plus ticket keeping and gate maintenance.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold text-ink">
                  <span className="rounded-full border border-line bg-surface px-3 py-1">
                    12% Management Fee (8% Campus/Enterprise)
                  </span>
                  <span className="rounded-full border border-line bg-surface px-3 py-1">
                    10% Managed · 5% Self-Serve Ticketing
                  </span>
                  <span className="rounded-full border border-line bg-surface px-3 py-1">
                    30% / 50% / 20% Deposit Milestones
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
                <Link
                  href="/services#quote-builder"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-festive-cta px-6 py-3 text-sm font-semibold text-white shadow-sm hover:brightness-105 transition"
                >
                  <span>Build Itemized Quotation</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface px-5 py-2.5 text-xs font-semibold text-ink hover:border-brand-300 transition"
                >
                  View Packages &amp; Extra Charges
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. DARK SAPPHIRE FINAL CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-[24px] border border-[#27272A] bg-sapphire-dark p-8 sm:p-12 text-white shadow-pop flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                Ready to build on Ayojon?
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Launch your next event or partner space today.
              </h2>
              <p className="text-sm text-[#A1A1AA]">
                Need help estimating venue capacity or ticket pricing? Try our AI Event Planner for instant BDT breakdowns.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/organizer"
                className="inline-flex items-center gap-2 rounded-btn bg-festive-cta px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.28)] hover:brightness-105 transition"
              >
                <span>Organizer Studio</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/provider"
                className="inline-flex items-center gap-2 rounded-btn border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
              >
                <span>Provider Studio</span>
              </Link>
              <Link
                href="/ai-event-assistant"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#60A5FA] hover:underline"
              >
                <Sparkles className="size-3.5" />
                <span>AI Event Planner</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default HostVendorsLandingPage;
