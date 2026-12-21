import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Link from "@/components/ui/Link";
import {
  ArrowRight,
  Armchair,
  BadgePercent,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe,
  Layers,
  Lightbulb,
  MapPin,
  Palette,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import {
  AlponaRosette,
  CornerQuarterMandalas,
  DiagonalCornerBlooms,
  JamdaniBorderStrip,
  SideEdgeFloralRosette,
} from "@/components/ui/AlponaPattern";
import { cn } from "@/lib/ui/cn";

function formatTaka(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

interface ServiceItem {
  id: string;
  name: string;
  desc: string;
  baseBDT: number;
  icon: React.ComponentType<{ className?: string }>;
}

const MANAGED_PILLARS: ServiceItem[] = [
  {
    id: "decor",
    name: "Venue Decoration & Stage Design",
    desc: "Custom stage backdrop, floral & thematic arches, welcome gate, photo booth, and branding installations.",
    baseBDT: 35000,
    icon: Palette,
  },
  {
    id: "lighting",
    name: "Lighting, Sound & AV Production",
    desc: "Concert/conference line-array sound, truss lighting, LED wall/projector rigs, wireless mics, and AV engineers.",
    baseBDT: 28000,
    icon: Lightbulb,
  },
  {
    id: "security",
    name: "Security, Marshals & Crowd Control",
    desc: "Uniformed security guards, bag-check marshals, VIP escort, emergency protocol, and perimeter access control.",
    baseBDT: 18000,
    icon: ShieldCheck,
  },
  {
    id: "furniture",
    name: "Tables, Chairs, Booths & Seating",
    desc: "Banquet/conference tables, covered chairs, registration desks, sponsor stalls, and VIP lounge seating.",
    baseBDT: 16000,
    icon: Armchair,
  },
  {
    id: "printing",
    name: "Supporting Materials & Printings",
    desc: "PVC banners, X-standees, festoons, event badges, lanyards, wristbands, certificates, and directional signage.",
    baseBDT: 14000,
    icon: Printer,
  },
  {
    id: "ticketing_ops",
    name: "Ticket Keeping, Gate Ops & Maintenance",
    desc: "On-site QR gate check-in staff, helpdesk ticket keeping, housekeeping, power/backup coordination, and wrap-up.",
    baseBDT: 15000,
    icon: Ticket,
  },
];

interface PackagePreset {
  id: "starter" | "pro" | "enterprise";
  name: string;
  badge?: string;
  startingBDT: number;
  guestCap: string;
  feeRate: number;
  summary: string;
  serviceIds: string[];
  features: string[];
}

const PACKAGE_PRESETS: PackagePreset[] = [
  {
    id: "starter",
    name: "Starter Managed",
    startingBDT: 45000,
    guestCap: "Up to 300 guests",
    feeRate: 0.12,
    summary: "Essential decor, sound, printings, and QR gate keeping for workshops, seminars & club meetups.",
    serviceIds: ["lighting", "printing", "ticketing_ops"],
    features: [
      "Stage banner, standees & ID badges",
      "Standard conference PA & lighting",
      "QR ticket keeping & gate support",
      "12% Ayojon Management Fee",
    ],
  },
  {
    id: "pro",
    name: "Pro Production",
    badge: "Most Popular",
    startingBDT: 125000,
    guestCap: "Up to 1,200 guests",
    feeRate: 0.12,
    summary: "Complete end-to-end production including full decor, security marshals, seating, AV & gate maintenance.",
    serviceIds: ["decor", "lighting", "security", "furniture", "printing", "ticketing_ops"],
    features: [
      "Full venue decoration & custom stage",
      "Pro AV lighting, sound & security team",
      "Tables, chairs, stalls & all printings",
      "12% Ayojon Management Fee",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise & Campus",
    badge: "Lowest Fee · 8%",
    startingBDT: 280000,
    guestCap: "1,200+ guests / fests",
    feeRate: 0.08,
    summary: "Multi-zone festival, concert, or national university summit operations with reduced 8% management fee.",
    serviceIds: ["decor", "lighting", "security", "furniture", "printing", "ticketing_ops"],
    features: [
      "Dedicated producer & multi-gate crew",
      "Reduced 8% Management Fee",
      "Full crowd security & maintenance",
      "Auto-settlement from ticket sales",
    ],
  },
];

interface ExtraChargeOption {
  id: string;
  label: string;
  detail: string;
  type: "flat" | "pct";
  value: number;
}

const EXTRA_CHARGES: ExtraChargeOption[] = [
  {
    id: "overtime",
    label: "Extended Event Overtime (> 10 hrs)",
    detail: "+৳12,000 flat crew & generator standby",
    type: "flat",
    value: 12000,
  },
  {
    id: "urgent",
    label: "Urgent Print & Setup (< 48 hours)",
    detail: "+15% rush printing & overnight rigging",
    type: "pct",
    value: 0.15,
  },
  {
    id: "out_dhaka",
    label: "Out-of-Dhaka Logistics & Transport",
    detail: "+৳18,000 crew travel & equipment haulage",
    type: "flat",
    value: 18000,
  },
];

const HOST_CAPABILITIES = [
  {
    icon: Layers,
    title: "6-Step Event Studio",
    desc: "Configure schedules, ticket tiers, and cover visuals in minutes with free unlimited drafts.",
  },
  {
    icon: Ticket,
    title: "bKash, Nagad & Card Ticketing",
    desc: "Collect instant payments in BDT with 5% flat self-serve commission (0% on free events, ৳0 attendee fee).",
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
    desc: "Generate event budgets, timelines, and production scopes in seconds.",
  },
];

export function EventManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("role")?.toLowerCase() === "hosts" ? "hosts" : "managed";
  const [mode, setMode] = useState<"managed" | "hosts">(initialMode);

  useEffect(() => {
    const role = searchParams.get("role")?.toLowerCase();
    setMode(role === "hosts" ? "hosts" : "managed");
  }, [searchParams]);

  const switchMode = (next: "managed" | "hosts") => {
    setMode(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === "hosts") nextParams.set("role", "hosts");
    else nextParams.delete("role");
    setSearchParams(nextParams, { replace: true });
  };

  const [tier, setTier] = useState<"standard" | "enterprise">("standard");
  const [activePresetId, setActivePresetId] = useState<string>("pro");
  const [selectedServices, setSelectedServices] = useState<string[]>([
    "decor",
    "lighting",
    "security",
    "furniture",
    "printing",
    "ticketing_ops",
  ]);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [eventTitle, setEventTitle] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [attendees, setAttendees] = useState("450");
  const [eventDate, setEventDate] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Event Management & Quotations | Ayojon";
  }, []);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (preset: PackagePreset) => {
    setSelectedServices(preset.serviceIds);
    setTier(preset.id === "enterprise" ? "enterprise" : "standard");
  };

  const pricing = useMemo(() => {
    const guestCount = Math.max(50, Number(attendees) || 250);
    const scaleFactor = guestCount > 500 ? 1 + Math.min(2, (guestCount - 500) / 1000) : 1;

    const productionSubtotal = Math.round(
      MANAGED_PILLARS.filter((s) => selectedServices.includes(s.id)).reduce(
        (sum, s) => sum + s.baseBDT * scaleFactor,
        0
      )
    );

    const managementRate = tier === "enterprise" ? 0.08 : 0.12;
    const managementFee = Math.round(productionSubtotal * managementRate);

    const extraTotal = EXTRA_CHARGES.filter((ex) => selectedExtras.includes(ex.id)).reduce(
      (sum, ex) =>
        sum + (ex.type === "flat" ? ex.value : Math.round(productionSubtotal * ex.value)),
      0
    );

    const grandTotal = productionSubtotal + managementFee + extraTotal;
    return {
      productionSubtotal,
      managementRate,
      managementFee,
      extraTotal,
      grandTotal,
      deposit30: Math.round(grandTotal * 0.3),
      preEvent50: Math.round(grandTotal * 0.5),
      settlement20: grandTotal - Math.round(grandTotal * 0.3) - Math.round(grandTotal * 0.5),
    };
  }, [selectedServices, selectedExtras, attendees, tier]);

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) {
      setFormError("Please enter your event name to generate a quotation request.");
      return;
    }
    if (selectedServices.length === 0) {
      setFormError("Please select at least one managed service item.");
      return;
    }
    if (!contactPhone.trim()) {
      setFormError("Please enter a phone number or email so our production lead can reach you.");
      return;
    }
    setFormError(null);
    const code = `AYO-QT-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <PublicNavbar activeHref="/services" />

      <main className="flex-1">
        {/* 1. HERO ANNOUNCEMENT + ALPONA MODE SWITCHER + 3-METRIC TRUST BAR */}
        <section className="relative overflow-hidden border-b border-line bg-festive-wash">
          <CornerQuarterMandalas className="text-[#1E40AF]/24 dark:text-[#93C5FD]/38" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8">
            <div className="max-w-3xl space-y-5">
              {/* Interactive Alpona Mode Switcher */}
              <div
                role="tablist"
                aria-label="Choose Ayojon service mode"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full border border-line bg-surface/90 p-1 shadow-xs backdrop-blur-xs dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {(
                  [
                    { id: "managed", label: "Managed Event Firm" },
                    { id: "hosts", label: "Self-Serve Hosts" },
                  ] as const
                ).map((tab, idx) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchMode(tab.id)}
                      className={cn(
                        "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm",
                        active
                          ? "bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] text-white shadow-xs dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                          : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {active && (
                        <AlponaRosette
                          variant={(idx % 4) as 0 | 1 | 2 | 3}
                          className="absolute -right-1.5 top-1/2 size-8 -translate-y-1/2 text-[#93C5FD] opacity-30 dark:text-white"
                        />
                      )}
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

              {mode === "managed" ? (
                <>
                  <h1 className="text-[clamp(2rem,1.25rem+2.5vw,3.25rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
                    End-to-End Event Management,{" "}
                    <span className="bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] bg-clip-text text-transparent">
                      Built Under One Quote.
                    </span>
                  </h1>

                  <p className="max-w-[62ch] text-base leading-relaxed text-ink-muted sm:text-lg text-pretty">
                    From venue decoration, lighting, security, tables &amp; chairs, and printings to ticket keeping and gate maintenance — Ayojon executes everything with transparent BDT quotations.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="#quote-builder"
                      className="btn-aurora inline-flex min-h-12 items-center justify-center gap-2 rounded-btn px-6 py-3 text-sm font-semibold"
                    >
                      <span>Build Your Quotation</span>
                      <ArrowRight className="size-4" aria-hidden />
                    </a>
                    <a
                      href="#extra-charges"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-line bg-surface/90 px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand-300 dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white"
                    >
                      <span>Fees &amp; Extra Charges</span>
                    </a>
                    <Link
                      to="/organizer"
                      className="inline-flex min-h-12 items-center justify-center px-3 py-3 text-sm font-semibold text-brand-600 hover:underline dark:text-[#93C5FD]"
                    >
                      Organizer Studio →
                    </Link>
                  </div>

                  {/* 3-Metric Trust Bar */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-semibold">
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      6 Managed Pillars
                    </span>
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      ৳0 Attendee Fee
                    </span>
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      30% / 50% / 20% Milestones
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="text-[clamp(2rem,1.25rem+2.5vw,3.25rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
                    Launch events, sell tickets in BDT, and{" "}
                    <span className="bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] bg-clip-text text-transparent">
                      run every gate seamlessly.
                    </span>
                  </h1>

                  <p className="max-w-[62ch] text-base leading-relaxed text-ink-muted sm:text-lg text-pretty">
                    Self-serve publishing for Dhaka, Chattogram, Sylhet, and campus organizers. Draft for free, accept bKash/Nagad &amp; Cards at 5% flat commission (0% on free events), and scan anti-fraud QR passes.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to="/organizer"
                      className="btn-aurora inline-flex min-h-12 items-center justify-center gap-2 rounded-btn px-6 py-3 text-sm font-semibold"
                    >
                      <span>Open Organizer Studio</span>
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                    <button
                      type="button"
                      onClick={() => switchMode("managed")}
                      className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-btn border border-line bg-surface/90 px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand-300 dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white"
                    >
                      <span>Need Full-Service Production?</span>
                    </button>
                  </div>

                  {/* 3-Metric Trust Bar */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-semibold">
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      5% Flat Paid Cut
                    </span>
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      0% Free Events
                    </span>
                    <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                      ৳0 Attendee Fee
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
          <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
        </section>

        {mode === "hosts" ? (
          <>
            {/* SELF-SERVE HOST CAPABILITIES */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
              <div className="mb-8 max-w-2xl space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Organizer Capabilities
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Everything You Need to Publish &amp; Sell Tickets
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {HOST_CAPABILITIES.map((cap) => {
                  const Icon = cap.icon;
                  return (
                    <div
                      key={cap.title}
                      className="rounded-card border border-line bg-surface p-6 shadow-card transition-all hover:border-brand-500/40 hover:shadow-pop"
                    >
                      <div className="flex size-11 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600 dark:border-brand-500/30 dark:bg-brand-600/15 dark:text-[#60A5FA]">
                        <Icon className="size-5" aria-hidden />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-ink">{cap.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{cap.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3-STEP ONBOARDING + MANAGED PRODUCTION CROSS-LINK */}
            <section className="border-t border-line bg-canvas-alt/40 py-14">
              <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                <div className="grid gap-6 md:grid-cols-3">
                  {[
                    {
                      step: "01",
                      title: "Create your Ayojon account",
                      desc: "Sign in with Google or email in seconds. Every account can upgrade from Profile anytime.",
                    },
                    {
                      step: "02",
                      title: "Activate Organizer role",
                      desc: "Launch your Organizer Studio with free drafts, tier pricing, and custom CNAME microsites.",
                    },
                    {
                      step: "03",
                      title: "Publish & get paid in BDT",
                      desc: "Accept bKash, Nagad & Cards (5% flat commission, 0% on free events) with live gate scanning.",
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="space-y-3 rounded-card border border-line bg-surface p-6 shadow-card"
                    >
                      <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-700 dark:bg-brand-600/15 dark:text-[#93C5FD]">
                        STEP {item.step}
                      </span>
                      <h3 className="text-base font-bold text-ink">{item.title}</h3>
                      <p className="text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="relative flex flex-col gap-5 overflow-hidden rounded-[24px] border border-brand-200/80 bg-gradient-to-br from-[#EFF6FF] via-surface to-[#DBEAFE]/75 p-7 shadow-card dark:border-[#60A5FA]/35 dark:from-[#0F172A] dark:via-[#18181B] dark:to-[#172554]/70 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
                  <SideEdgeFloralRosette className="text-[#1E40AF]/20 dark:text-[#93C5FD]/34" />
                  <div className="relative z-10 max-w-2xl space-y-2">
                    <h3 className="text-xl font-extrabold text-ink sm:text-2xl">
                      Want Ayojon to Handle Decor, Lighting, Security &amp; Printings Too?
                    </h3>
                    <p className="text-sm text-ink-muted">
                      Switch to our Managed Event Firm mode to build an itemized BDT quotation with 12% management fee (8% for Campus &amp; Enterprise).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchMode("managed")}
                    className="btn-aurora relative z-10 inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-btn px-6 py-3 text-sm font-semibold"
                  >
                    <span>Switch to Managed Quotation</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>

        {/* 2. COMPACT 3x2 MANAGED PILLARS BENTO */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                6 Managed Production Pillars
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                No juggling 6 separate contractors — combine any pillar into one itemized quotation below.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MANAGED_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="rounded-card border border-line bg-surface/95 p-4 sm:p-5 shadow-card transition-all hover:border-brand-500/40 hover:shadow-pop dark:border-white/10 dark:bg-[#18181B]/90"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600 dark:border-brand-500/30 dark:bg-brand-600/15 dark:text-[#60A5FA]">
                      <Icon className="size-4.5" aria-hidden />
                    </div>
                    <span className="text-xs font-semibold text-ink-muted tabular-nums">
                      From {formatTaka(item.baseBDT)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm sm:text-base font-bold text-ink">{item.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. INTERACTIVE ITEMIZED QUOTATION BUILDER (WITH INTEGRATED PRESET SELECTOR) */}
        <section id="quote-builder" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
              Interactive Quotation &amp; Extra Charges Calculator
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Choose a Package Preset or Customize Item by Item
            </h2>
            <p className="text-sm text-ink-muted">
              Click a preset below to pre-load services and fee tier, then fine-tune items, extra charges, and event details.
            </p>
          </div>

          {/* Integrated Compact Package Preset Selector */}
          <div className="mb-7 grid gap-4 lg:grid-cols-3">
            {PACKAGE_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setActivePresetId(preset.id);
                    applyPreset(preset);
                  }}
                  className={cn(
                    "relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition-all",
                    isActive
                      ? "border-brand-500 bg-gradient-to-br from-[#EFF6FF] via-surface to-[#DBEAFE]/75 shadow-card ring-1 ring-brand-500/25 dark:border-[#60A5FA] dark:from-[#0F1B33] dark:via-[#18181B] dark:to-[#1E3A8A]/60"
                      : "border-line bg-surface/95 hover:border-brand-300 dark:border-white/10 dark:bg-[#18181B]/90"
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-ink">{preset.name}</span>
                      {preset.badge ? (
                        <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
                          {preset.badge}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-ink-muted">{preset.guestCap}</span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xl font-extrabold text-ink tabular-nums">
                        {formatTaka(preset.startingBDT)}
                        <span className="ml-1 text-[11px] font-medium text-ink-muted">starting</span>
                      </span>
                      <span className="text-[11px] font-bold text-brand-600 dark:text-[#93C5FD]">
                        {Math.round(preset.feeRate * 100)}% fee
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted line-clamp-2">{preset.summary}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5 text-[11px] font-semibold">
                    <span className={isActive ? "text-brand-600 dark:text-[#93C5FD]" : "text-ink-muted"}>
                      {isActive ? "✓ Active in calculator" : "Click to load preset"}
                    </span>
                    <ArrowRight className="size-3.5 text-brand-600 dark:text-[#93C5FD]" aria-hidden />
                  </div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmitQuote} className="grid gap-8 lg:grid-cols-12">
            {/* Left Configuration Column */}
            <div className="space-y-6 lg:col-span-7">
              {/* Event Basics */}
              <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-4">
                <h3 className="text-base font-bold text-ink">1. Event Details</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="qm-title" className="block text-xs font-semibold text-ink mb-1.5">
                      Event Name *
                    </label>
                    <input
                      id="qm-title"
                      type="text"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      placeholder="e.g., DIU Tech Fest 2027"
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3.5 text-sm text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="qm-city" className="block text-xs font-semibold text-ink mb-1.5">
                      City / Location
                    </label>
                    <select
                      id="qm-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3 text-sm text-ink focus:border-brand-600 focus:outline-none"
                    >
                      <option value="Dhaka">Dhaka</option>
                      <option value="Chattogram">Chattogram</option>
                      <option value="Sylhet">Sylhet</option>
                      <option value="Rajshahi">Rajshahi</option>
                      <option value="Khulna">Khulna</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qm-guests" className="block text-xs font-semibold text-ink mb-1.5">
                      Expected Attendees
                    </label>
                    <input
                      id="qm-guests"
                      type="number"
                      min={50}
                      max={10000}
                      value={attendees}
                      onChange={(e) => setAttendees(e.target.value)}
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3.5 text-sm text-ink tabular-nums focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="qm-date" className="block text-xs font-semibold text-ink mb-1.5">
                      Tentative Date
                    </label>
                    <input
                      id="qm-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3.5 text-sm text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="qm-contact" className="block text-xs font-semibold text-ink mb-1.5">
                      Phone or Email *
                    </label>
                    <input
                      id="qm-contact"
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3.5 text-sm text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tier Toggle */}
                <div className="pt-2">
                  <span className="block text-xs font-semibold text-ink mb-2">
                    Management Fee Tier
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTier("standard")}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3 text-left transition",
                        tier === "standard"
                          ? "border-brand-600 bg-brand-50/70 dark:bg-brand-600/15"
                          : "border-line bg-canvas hover:border-brand-300"
                      )}
                    >
                      <p className="text-xs font-bold text-ink">Standard Event (12%)</p>
                      <p className="text-[11px] text-ink-muted">Corporate, concerts, private</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTier("enterprise")}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3 text-left transition",
                        tier === "enterprise"
                          ? "border-brand-600 bg-brand-50/70 dark:bg-brand-600/15"
                          : "border-line bg-canvas hover:border-brand-300"
                      )}
                    >
                      <p className="text-xs font-bold text-ink">Enterprise / Campus (8%)</p>
                      <p className="text-[11px] text-ink-muted">University fests &amp; 1,200+ guests</p>
                    </button>
                  </div>
                </div>
              </div>

              {/* Service Checkboxes */}
              <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-3">
                <h3 className="text-base font-bold text-ink">2. Select Production &amp; Support Items</h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {MANAGED_PILLARS.map((s) => {
                    const checked = selectedServices.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleService(s.id)}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition",
                          checked
                            ? "border-brand-600 bg-brand-50/60 dark:bg-brand-600/15"
                            : "border-line bg-canvas hover:border-brand-300"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                            checked
                              ? "border-brand-600 bg-brand-600 text-white"
                              : "border-line bg-surface"
                          )}
                        >
                          {checked && <Check className="size-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-ink">{s.name}</p>
                          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                            Base {formatTaka(s.baseBDT)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extra Charges */}
              <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-3">
                <h3 className="text-base font-bold text-ink">3. Optional Extra Charges &amp; Logistics</h3>
                <div className="space-y-2.5">
                  {EXTRA_CHARGES.map((ex) => {
                    const checked = selectedExtras.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExtra(ex.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition",
                          checked
                            ? "border-brand-600 bg-brand-50/60 dark:bg-brand-600/15"
                            : "border-line bg-canvas hover:border-brand-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded border",
                              checked
                                ? "border-brand-600 bg-brand-600 text-white"
                                : "border-line bg-surface"
                            )}
                          >
                            {checked && <Check className="size-3" />}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-ink">{ex.label}</p>
                            <p className="text-[11px] text-ink-muted">{ex.detail}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <label htmlFor="qm-notes" className="block text-xs font-semibold text-ink mb-1.5">
                    Special Requirements (stage size, printing count, venue address)
                  </label>
                  <textarea
                    id="qm-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any custom decor theme, sound wattage, or printing quantities..."
                    className="w-full rounded-btn border border-line bg-canvas p-3 text-sm text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Sticky Quotation Summary */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 relative overflow-hidden rounded-[20px] border border-brand-200/80 bg-gradient-to-br from-surface via-surface to-[#EFF6FF]/95 p-6 text-ink shadow-pop space-y-5 dark:border-[#60A5FA]/35 dark:from-[#09090B] dark:via-[#0F172A] dark:to-[#1E3A8A]/90 dark:text-white">
                <DiagonalCornerBlooms className="text-[#1E40AF]/20 dark:text-[#93C5FD]/34" />
                <div className="relative z-10 flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
                      Live BDT Estimate
                    </p>
                    <h3 className="text-lg font-bold text-ink dark:text-white">Quotation Breakdown</h3>
                  </div>
                  <ClipboardCheck className="size-5 text-brand-600 dark:text-[#60A5FA]" aria-hidden />
                </div>

                <div className="relative z-10 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-ink-muted dark:text-[#A1A1AA]">
                    <span>Production Subtotal ({selectedServices.length} items)</span>
                    <span className="font-semibold text-ink tabular-nums dark:text-white">
                      {formatTaka(pricing.productionSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted dark:text-[#A1A1AA]">
                    <span>Ayojon Management Fee ({Math.round(pricing.managementRate * 100)}%)</span>
                    <span className="font-semibold text-ink tabular-nums dark:text-white">
                      {formatTaka(pricing.managementFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted dark:text-[#A1A1AA]">
                    <span>Extra Charges ({selectedExtras.length})</span>
                    <span className="font-semibold text-ink tabular-nums dark:text-white">
                      {formatTaka(pricing.extraTotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-3 text-base font-extrabold dark:border-white/10">
                    <span>Estimated Total</span>
                    <span className="text-brand-600 tabular-nums dark:text-[#60A5FA]">
                      {formatTaka(pricing.grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Deposit Milestones */}
                <div className="relative z-10 rounded-xl border border-brand-200/70 bg-brand-50/55 p-4 space-y-2 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-xs font-bold text-ink dark:text-white">Deposit &amp; Settlement Milestones</p>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-lg border border-line/70 bg-surface/90 p-2 dark:border-transparent dark:bg-white/5">
                      <p className="font-bold text-brand-600 tabular-nums dark:text-[#60A5FA]">30%</p>
                      <p className="font-semibold text-ink tabular-nums dark:text-white/85">{formatTaka(pricing.deposit30)}</p>
                      <p className="text-[10px] text-ink-muted dark:text-[#A1A1AA]">Lock Date</p>
                    </div>
                    <div className="rounded-lg border border-line/70 bg-surface/90 p-2 dark:border-transparent dark:bg-white/5">
                      <p className="font-bold text-brand-600 tabular-nums dark:text-[#60A5FA]">50%</p>
                      <p className="font-semibold text-ink tabular-nums dark:text-white/85">{formatTaka(pricing.preEvent50)}</p>
                      <p className="text-[10px] text-ink-muted dark:text-[#A1A1AA]">7d Before</p>
                    </div>
                    <div className="rounded-lg border border-line/70 bg-surface/90 p-2 dark:border-transparent dark:bg-white/5">
                      <p className="font-bold text-brand-600 tabular-nums dark:text-[#60A5FA]">20%</p>
                      <p className="font-semibold text-ink tabular-nums dark:text-white/85">{formatTaka(pricing.settlement20)}</p>
                      <p className="text-[10px] text-ink-muted dark:text-[#A1A1AA]">Post-Event</p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 rounded-xl border border-brand-200 bg-brand-50/80 px-3.5 py-2.5 text-xs text-brand-700 dark:border-brand-500/25 dark:bg-brand-600/15 dark:text-[#93C5FD]">
                  <strong className="text-ink dark:text-white">Ticketing Cut:</strong> 10% flat on managed events · 5% self-serve · ৳0 attendee fee · 0% on free events.
                </div>

                {formError && (
                  <p role="alert" className="relative z-10 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
                    {formError}
                  </p>
                )}

                {submittedRef ? (
                  <div className="relative z-10 rounded-xl border border-emerald-300 bg-emerald-50 p-4 space-y-2 dark:border-emerald-400/35 dark:bg-emerald-500/15">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="size-4 shrink-0" />
                      <span>Quotation Request Received ({submittedRef})</span>
                    </div>
                    <p className="text-xs text-ink-muted dark:text-white/85">
                      Our production lead will send a finalized itemized quote for{" "}
                      <strong className="text-ink dark:text-white">{eventTitle}</strong> ({city}) within 4 business hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="text-xs font-semibold text-brand-600 hover:underline cursor-pointer dark:text-[#60A5FA]"
                    >
                      Edit or submit another request
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="btn-aurora inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-btn px-5 py-3 text-sm font-semibold"
                  >
                    <span>Submit Quotation Request</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>

        {/* 5. TRANSPARENT COMMISSION & EXTRA CHARGES SCHEDULE */}
        <section id="extra-charges" className="scroll-mt-24 border-t border-line bg-canvas-alt/40 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Pricing Policy
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Transparent Commissions &amp; Extra Charges
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-2">
                <BadgePercent className="size-5 text-brand-600" aria-hidden />
                <h3 className="text-sm font-bold text-ink">Ticketing Commission</h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  <strong>10% flat</strong> on managed events · <strong>5%</strong> on self-serve events · <strong>0%</strong> on free events. Attendees always pay <strong>৳0</strong> extra fee.
                </p>
              </div>
              <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-2">
                <Users className="size-5 text-brand-600" aria-hidden />
                <h3 className="text-sm font-bold text-ink">Management Fee</h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  <strong>12%</strong> coordination fee on itemized production cost, reduced to <strong>8%</strong> for Enterprise &amp; Campus festival packages.
                </p>
              </div>
              <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-2">
                <Clock className="size-5 text-brand-600" aria-hidden />
                <h3 className="text-sm font-bold text-ink">Overtime &amp; Rush</h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Overtime (&gt;10h) adds <strong>৳12,000</strong> crew standby. Urgent print &amp; rigging (&lt;48h notice) adds <strong>15%</strong> rush surcharge.
                </p>
              </div>
              <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-2">
                <MapPin className="size-5 text-brand-600" aria-hidden />
                <h3 className="text-sm font-bold text-ink">Milestones &amp; Logistics</h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  <strong>30%</strong> deposit to lock date → <strong>50%</strong> 7 days prior → <strong>20%</strong> post-event (auto-deductible from ticket payout).
                </p>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
