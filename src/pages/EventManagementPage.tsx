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
  Building2,
  X,
  Trash2,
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

interface RfqRecord {
  id: string;
  eventTitle: string;
  city: string;
  attendees: string;
  totalBDT: number;
  deposit30: number;
  preEvent50: number;
  settlement20: number;
  tier: "standard" | "enterprise";
  createdAt: string;
}

const RFQ_STORAGE_KEY = "ayojon_rfq_history_v1";

const SELF_SERVE_STEPS = [
  { step: "01", title: "Apply & Verify", desc: "Upgrade in Profile" },
  { step: "02", title: "Create BDT Tiers", desc: "Free or paid tickets" },
  { step: "03", title: "Sell via bKash/Nagad", desc: "Verified webhooks" },
  { step: "04", title: "Offline QR Scan", desc: "Anti-fraud gate check" },
  { step: "05", title: "95% Instant Payout", desc: "5% cut · 0% free" },
];

const MANAGED_STEPS = [
  { step: "01", title: "Submit Live RFQ", desc: "Pick pillars & extras" },
  { step: "02", title: "Itemized BDT Quote", desc: "12% or 8% campus fee" },
  { step: "03", title: "30% Date Lock", desc: "Reserve crew & gear" },
  { step: "04", title: "50% Pre-Event Setup", desc: "7 days before event" },
  { step: "05", title: "Execute & 20% Settle", desc: "On-site ops & wrap" },
];

const PRICING_COMPARISON = [
  {
    aspect: "Paid Ticketing Commission",
    selfServe: "5% flat per paid ticket",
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
    selfServe: "None (you manage logistics)",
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

export function EventManagementPage() {
  const [searchParams] = useSearchParams();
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
  const [rfqHistory, setRfqHistory] = useState<RfqRecord[]>(() => {
    try {
      const raw = localStorage.getItem(RFQ_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RfqRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Optional Supply Partner Modal (Venue Owner / Manager / Broker / Crew)
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerRole, setPartnerRole] = useState("Venue Owner");
  const [partnerName, setPartnerName] = useState("");
  const [partnerCity, setPartnerCity] = useState("Dhaka");
  const [partnerContact, setPartnerContact] = useState("");
  const [partnerRef, setPartnerRef] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Host with Ayojon | Self-Serve & Managed Event Firm";
    if (searchParams.get("role")?.toLowerCase() === "hosts") {
      document.getElementById("workflows")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [searchParams]);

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
      setFormError("Please enter your event name to generate a live RFQ.");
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
    const code = `AYJ-RFQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: RfqRecord = {
      id: code,
      eventTitle: eventTitle.trim(),
      city,
      attendees,
      totalBDT: pricing.grandTotal,
      deposit30: pricing.deposit30,
      preEvent50: pricing.preEvent50,
      settlement20: pricing.settlement20,
      tier,
      createdAt: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    };
    const next = [record, ...rfqHistory].slice(0, 5);
    setRfqHistory(next);
    try {
      localStorage.setItem(RFQ_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setSubmittedRef(code);
  };

  const clearRfqHistory = () => {
    setRfqHistory([]);
    setSubmittedRef(null);
    try {
      localStorage.removeItem(RFQ_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !partnerContact.trim()) return;
    setPartnerRef(`AYJ-PTR-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const activeRfq = submittedRef ? rfqHistory.find((r) => r.id === submittedRef) || rfqHistory[0] : rfqHistory[0];

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-ink">
      <PublicNavbar activeHref="/services" />

      <main className="flex-1">
        {/* 1. PARALLEL SPLIT GATEWAY HERO (BOTH TRACKS SIDE-BY-SIDE) */}
        <section className="relative overflow-hidden border-b border-line bg-festive-wash">
          <CornerQuarterMandalas className="text-[#1E40AF]/24 dark:text-[#93C5FD]/38" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8 space-y-7">
            <div className="max-w-3xl space-y-2.5">
              <h1 className="text-[clamp(2rem,1.25rem+2.5vw,3.25rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
                Host &amp; Produce Any Gathering{" "}
                <span className="bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] bg-clip-text text-transparent">
                  Your Way.
                </span>
              </h1>
              <p className="max-w-[64ch] text-sm leading-relaxed text-ink-muted sm:text-base text-pretty">
                Apply as a Self-Serve Organizer to sell tickets in BDT with instant QR passes, or request our Managed Event Firm to handle decor, lighting, security, seating, printings, and gate operations under one live RFQ.
              </p>
            </div>

            {/* Parallel Dual-Track Cards */}
            <div className="grid gap-5 lg:grid-cols-2">
              {/* TRACK 1: SELF-SERVE ORGANIZER */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-brand-200/80 bg-surface/95 p-6 shadow-card backdrop-blur-md dark:border-[#60A5FA]/30 dark:bg-[#18181B]/90 sm:p-7">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-10 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600 dark:border-brand-500/35 dark:bg-[#1E3A8A]/45 dark:text-[#60A5FA]">
                        <Ticket className="size-5" aria-hidden />
                      </div>
                      <h2 className="text-lg font-extrabold text-ink sm:text-xl">Apply as an Organizer</h2>
                    </div>
                    <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
                      5% Paid · 0% Free
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                    Best for campus clubs, tech communities, and independent hosts managing their own venue &amp; crew while using Ayojon for ticketing, payments, and gate verification.
                  </p>

                  <ul className="space-y-2 text-xs font-medium text-ink">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>Free event drafts, custom CNAME microsites &amp; BDT ticket tiers</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>Instant bKash, Nagad &amp; Cards checkout with ৳0 attendee fee</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>Encrypted offline QR passes &amp; live gate check-in scanner</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
                  <Link
                    to="/organizer"
                    className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-xs font-semibold sm:text-sm"
                  >
                    <span>Launch Organizer Studio</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link
                    to="/profile"
                    className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-canvas-alt px-4 py-2.5 text-xs font-semibold text-ink hover:border-brand-300 dark:border-[#60A5FA]/30 dark:bg-[#1E293B]/80 dark:text-white"
                  >
                    Apply in Profile
                  </Link>
                  <a
                    href="#workflows"
                    className="ml-auto text-xs font-semibold text-brand-600 hover:underline dark:text-[#93C5FD]"
                  >
                    Workflow ↓
                  </a>
                </div>
              </div>

              {/* TRACK 2: MANAGED EVENT FIRM & LIVE RFQ */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-brand-300/80 bg-gradient-to-br from-surface/95 via-surface/95 to-[#EFF6FF]/95 p-6 shadow-card backdrop-blur-md dark:border-[#60A5FA]/40 dark:from-[#0B1224]/95 dark:via-[#0F172A]/95 dark:to-[#1E3A8A]/80 sm:p-7">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-10 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600 dark:border-brand-500/35 dark:bg-[#1E3A8A]/45 dark:text-[#60A5FA]">
                        <Layers className="size-5" aria-hidden />
                      </div>
                      <h2 className="text-lg font-extrabold text-ink sm:text-xl">Request Managed Event</h2>
                    </div>
                    <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
                      12% Fee · 8% Campus
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                    Hand full production to Ayojon&apos;s Managed Event Firm. Submit one live RFQ for decor, lighting, security, seating, printings, and gate operations with milestone billing.
                  </p>

                  <ul className="space-y-2 text-xs font-medium text-ink">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>6 production pillars under one itemized BDT quotation</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>10% flat ticketing cut · 12% management fee (8% Campus/Enterprise)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                      <span>Tracked RFQ pipeline with 30% / 50% / 20% deposit milestones</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
                  <a
                    href="#quote-builder"
                    className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-xs font-semibold sm:text-sm"
                  >
                    <span>Build Live RFQ Quote</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </a>
                  <a
                    href="#pricing-matrix"
                    className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-canvas-alt px-4 py-2.5 text-xs font-semibold text-ink hover:border-brand-300 dark:border-[#60A5FA]/30 dark:bg-[#1E293B]/80 dark:text-white"
                  >
                    Pricing Matrix
                  </a>
                  <a
                    href="#workflows"
                    className="ml-auto text-xs font-semibold text-brand-600 hover:underline dark:text-[#93C5FD]"
                  >
                    Workflow ↓
                  </a>
                </div>
              </div>
            </div>
          </div>
          <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
        </section>

        {/* 2. ANIMATED DUAL-WORKFLOW VISUALIZER */}
        <section id="workflows" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
              Parallel Operating Workflows
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Two Clear Paths From Idea to Live Gate
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {[
              {
                title: "Workflow A · Self-Serve Organizer",
                badge: "5% Paid · 0% Free",
                steps: SELF_SERVE_STEPS,
              },
              {
                title: "Workflow B · Managed Event & RFQ Firm",
                badge: "12% Fee (8% Campus)",
                steps: MANAGED_STEPS,
              },
            ].map((wf) => (
              <div
                key={wf.title}
                className="relative overflow-hidden rounded-2xl border border-line bg-surface/95 p-5 sm:p-6 shadow-card dark:border-[#60A5FA]/25 dark:bg-[#18181B]/90"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">{wf.title}</h3>
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
                    {wf.badge}
                  </span>
                </div>

                {/* Animated SVG Connector Line + 5 Step Nodes */}
                <div className="relative mt-5">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 600 12"
                    className="pointer-events-none absolute top-4 left-6 right-6 hidden h-3 w-[calc(100%-3rem)] sm:block"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="0"
                      y1="6"
                      x2="600"
                      y2="6"
                      stroke="#3B82F6"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      className="flow-dash opacity-65"
                    />
                  </svg>

                  <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2">
                    {wf.steps.map((st) => (
                      <div
                        key={st.step}
                        className="flex items-center gap-3 rounded-xl border border-line/80 bg-canvas-alt/70 p-2.5 sm:flex-col sm:items-center sm:text-center sm:bg-transparent sm:border-0 sm:p-0 dark:border-white/10"
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#60A5FA]/60 bg-gradient-to-br from-[#60A5FA] to-[#1E40AF] font-mono text-[11px] font-extrabold text-white shadow-xs">
                          {st.step}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink leading-tight">{st.title}</p>
                          <p className="mt-0.5 text-[10px] text-ink-muted leading-snug">{st.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. COMPACT 3x2 MANAGED PILLARS BENTO */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                6 Managed Production Pillars
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                No juggling 6 separate contractors — combine any pillar into one itemized RFQ below.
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

        {/* 4. INTERACTIVE ITEMIZED RFQ SYSTEM + LIVE TRACKER */}
        <section id="quote-builder" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
              Live RFQ &amp; Extra Charges Calculator
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Build &amp; Track Your Managed Event RFQ
            </h2>
            <p className="text-sm text-ink-muted">
              Click a package preset or customize pillars and extra logistics below to generate a tracked BDT RFQ.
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
                      className="h-11 w-full rounded-btn border border-line bg-canvas px-3.5 text-sm text-ink focus:border-brand-600 focus:outline-none"
                    >
                      <option value="Dhaka">Dhaka</option>
                      <option value="Chattogram">Chattogram</option>
                      <option value="Sylhet">Sylhet</option>
                      <option value="Rajshahi">Rajshahi</option>
                      <option value="Khulna">Khulna</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qm-attendees" className="block text-xs font-semibold text-ink mb-1.5">
                      Expected Attendees
                    </label>
                    <input
                      id="qm-attendees"
                      type="number"
                      min={50}
                      max={20000}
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

                <div className="pt-2">
                  <span className="block text-xs font-semibold text-ink mb-2">Management Fee Tier</span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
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
                      <p className="text-xs font-bold text-ink">Standard Event (12% Fee)</p>
                      <p className="text-[11px] text-ink-muted">Concerts, summits &amp; brand launches</p>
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
                      <p className="text-xs font-bold text-ink">Enterprise &amp; Campus (8% Fee)</p>
                      <p className="text-[11px] text-ink-muted">University fests &amp; multi-day conferences</p>
                    </button>
                  </div>
                </div>
              </div>

              {/* Service Checkboxes */}
              <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-3">
                <h3 className="text-base font-bold text-ink">2. Select Production Pillars</h3>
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

            {/* Right Sticky Quotation Summary + Live RFQ Tracker */}
            <div className="space-y-5 lg:col-span-5">
              <div className="sticky top-24 space-y-5">
                <div className="relative overflow-hidden rounded-[20px] border border-brand-200/80 bg-gradient-to-br from-surface via-surface to-[#EFF6FF]/95 p-6 text-ink shadow-pop space-y-5 dark:border-[#60A5FA]/35 dark:from-[#09090B] dark:via-[#0F172A] dark:to-[#1E3A8A]/90 dark:text-white">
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

                  {formError && (
                    <p role="alert" className="relative z-10 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-aurora relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-btn px-5 py-3 text-sm font-semibold"
                  >
                    <span>{submittedRef ? "Submit Another RFQ" : "Submit Live RFQ Request"}</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>

                {/* Tracked Live RFQ Status Card */}
                {activeRfq && (
                  <div
                    data-testid="live-rfq-tracker"
                    className="rounded-2xl border border-brand-300/80 bg-surface/95 p-5 shadow-card space-y-4 dark:border-[#60A5FA]/35 dark:bg-[#18181B]/95"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
                          ● Live RFQ Tracked · {activeRfq.id}
                        </span>
                        <h4 className="mt-1.5 text-sm font-extrabold text-ink">
                          {activeRfq.eventTitle} ({activeRfq.city})
                        </h4>
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          {activeRfq.attendees} guests · {formatTaka(activeRfq.totalBDT)} total · Submitted {activeRfq.createdAt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearRfqHistory}
                        title="Clear saved RFQ history"
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
                      {[
                        { label: "Submitted", done: true, active: false },
                        { label: "Scope Review", done: false, active: true },
                        { label: "Quote Ready", done: false, active: false },
                        { label: "30% Lock", done: false, active: false },
                      ].map((stage) => (
                        <div
                          key={stage.label}
                          className={cn(
                            "rounded-lg border px-1.5 py-2",
                            stage.done
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : stage.active
                                ? "border-brand-400 bg-brand-50 text-brand-700 dark:border-[#60A5FA]/50 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]"
                                : "border-line bg-canvas-alt/60 text-ink-muted"
                          )}
                        >
                          {stage.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </form>
        </section>

        {/* 5. TRANSPARENT BUSINESS & PRICING COMPARISON MATRIX */}
        <section id="pricing-matrix" className="scroll-mt-24 border-t border-line bg-canvas-alt/30 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
                Business &amp; Pricing Model
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Self-Serve Organizer vs. Managed Event Firm
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-line bg-surface/95 shadow-card dark:border-[#60A5FA]/25 dark:bg-[#18181B]/95">
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas-alt/70 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Pricing Dimension</th>
                    <th className="px-5 py-3.5 text-ink">Self-Serve Organizer</th>
                    <th className="px-5 py-3.5 text-brand-700 dark:text-[#93C5FD]">Managed Event Firm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {PRICING_COMPARISON.map((row) => (
                    <tr key={row.aspect} className="hover:bg-canvas-alt/40">
                      <td className="px-5 py-3.5 font-semibold text-ink">{row.aspect}</td>
                      <td className="px-5 py-3.5 text-ink-muted">{row.selfServe}</td>
                      <td className="px-5 py-3.5 font-medium text-ink">{row.managed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 6. OPTIONAL SECONDARY SUPPLY PARTNER STRIP (VENUE OWNERS, MANAGERS & BROKERS) */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#EFF6FF] via-surface to-[#DBEAFE]/70 p-6 shadow-card dark:border-[#60A5FA]/30 dark:from-[#0F172A] dark:via-[#18181B] dark:to-[#172554]/60 sm:flex-row sm:items-center sm:justify-between">
            <SideEdgeFloralRosette className="text-[#1E40AF]/18 dark:text-[#93C5FD]/30" />
            <div className="relative z-10 flex items-start gap-3.5 max-w-2xl">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand-200 bg-surface text-brand-600 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#60A5FA]">
                <Building2 className="size-5" aria-hidden />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-ink">
                  Own, manage, or broker a venue or production crew?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                  Partner with Ayojon&apos;s managed supply network so our production team can book your auditorium, convention hall, or AV gear for verified events.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPartnerRef(null);
                setPartnerModalOpen(true);
              }}
              className="btn-aurora relative z-10 inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-xs font-semibold sm:text-sm"
            >
              <span>Apply as Supply Partner</span>
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </section>
      </main>

      {/* OPTIONAL SUPPLY PARTNER INQUIRY MODAL */}
      {partnerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-pop space-y-4 dark:border-[#60A5FA]/35 dark:bg-[#18181B]">
            <button
              type="button"
              onClick={() => setPartnerModalOpen(false)}
              aria-label="Close partner modal"
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
            >
              <X className="size-4" />
            </button>

            <div>
              <h3 id="partner-modal-title" className="text-lg font-extrabold text-ink">
                Partner with Ayojon Supply Network
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                For Venue Owners, Venue Managers, Venue Brokers, and Production/AV Crews.
              </p>
            </div>

            {partnerRef ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 dark:border-emerald-500/35 dark:bg-emerald-950/40">
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  Partner Application Received ({partnerRef})
                </p>
                <p className="text-xs text-ink-muted">
                  Our partnerships team will review <strong className="text-ink">{partnerName}</strong> ({partnerRole} · {partnerCity}) within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="btn-aurora rounded-btn px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-ink mb-1">Partner Role</label>
                  <select
                    value={partnerRole}
                    onChange={(e) => setPartnerRole(e.target.value)}
                    className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                  >
                    <option>Venue Owner</option>
                    <option>Venue Manager</option>
                    <option>Venue Broker</option>
                    <option>Production / AV Crew</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink mb-1">Venue / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="e.g., Gulshan Convention Hall"
                    className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-ink mb-1">City</label>
                    <input
                      type="text"
                      value={partnerCity}
                      onChange={(e) => setPartnerCity(e.target.value)}
                      className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-ink mb-1">Phone / Email *</label>
                    <input
                      type="text"
                      required
                      value={partnerContact}
                      onChange={(e) => setPartnerContact(e.target.value)}
                      placeholder="+880 17XX..."
                      className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-aurora w-full rounded-btn py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Submit Partner Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}
