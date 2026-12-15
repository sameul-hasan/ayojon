import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "@/components/ui/Link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  Focus,
  Lightbulb,
  ListChecks,
  MapPin,
  Maximize2,
  Mic,
  Minimize2,
  Presentation,
  Printer,
  QrCode,
  Receipt,
  Rocket,
  Smartphone,
  Target,
  Ticket,
  X,
} from "lucide-react";
import { PresentNavBar } from "@/components/present/PresentNavBar";
import { ProposalFlowGraphic } from "@/components/present/PresentationGraphics";
import { cn } from "@/lib/ui/cn";

type PairId = "fraud" | "mfs" | "gate" | "rfq";

const PROBLEM_POINTS: Array<{
  pairId: PairId;
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}> = [
  { pairId: "fraud", icon: Ticket, text: "Counterfeit screenshots & oversold event capacity" },
  { pairId: "mfs", icon: CreditCard, text: "Manual bKash / Nagad transaction checks in sheets" },
  { pairId: "gate", icon: QrCode, text: "Slow paper gate entry allowing duplicate reuse" },
  { pairId: "rfq", icon: Building2, text: "Scattered phone/chat quotes for venues & vendors" },
];

const SOLUTION_PILLARS: Array<{ pairId: PairId; label: string }> = [
  { pairId: "fraud", label: "Role-Isolated Auth RBAC" },
  { pairId: "gate", label: "Atomic QR Gate Check-In" },
  { pairId: "mfs", label: "Auto-CNAME & BDT Rails" },
  { pairId: "rfq", label: "Live-DB AI Assistant" },
];

interface TaskModule {
  num: string;
  badge: string;
  title: string;
  sub: string;
  detail: string;
  deliverable: string;
  deckSlide: number;
  diagramSrc: string;
  diagramCaption: string;
}

const TASKS: TaskModule[] = [
  {
    num: "01",
    badge: "bg-brand-600",
    title: "Auth & 5 Role Portals",
    sub: "Secure RBAC across all user roles",
    detail:
      "Multi-role cloud authentication paired with declarative security rules and cross-subdomain SSO separating Participant, Organization Owner, Check-In Staff, Venue & Vendor, and Admin workspaces.",
    deliverable: "9 roles · 35 guarded permissions",
    deckSlide: 4,
    diagramSrc: "/present/diagrams/07a-seq-user-registration-login.svg",
    diagramCaption: "Fig. 9.7.1: Auth & Cross-Domain SSO Sequence Diagram",
  },
  {
    num: "02",
    badge: "bg-brand-500",
    title: "Event & Venue Discovery",
    sub: "City, category & GPS search",
    detail:
      "Unified public marketplace with division/city filtering, category chips, GPS proximity sorting, and curated branded event microsites.",
    deliverable: "Live event catalog & Near-You sort",
    deckSlide: 6,
    diagramSrc: "/present/diagrams/03-use-case-diagram.svg",
    diagramCaption: "Fig. 9.3: UML 2.5 Use Case Diagram",
  },
  {
    num: "03",
    badge: "bg-[#ec4899]",
    title: "Ticketing & BDT Payments",
    sub: "Promo tiers, bKash, Nagad & cards",
    detail:
      "Multi-tier ticket checkout supporting promo codes, TrxID proof submission, dynamic admin receiving numbers, and capacity lock validation.",
    deliverable: "Automated MFS & SSLCommerz flow",
    deckSlide: 9,
    diagramSrc: "/present/diagrams/07c-seq-event-browsing-selection.svg",
    diagramCaption: "Fig. 9.7.3: Ticket Booking & TrxID Payment Verification",
  },
  {
    num: "04",
    badge: "bg-[#16a34a]",
    title: "QR Gate Check-In",
    sub: "Single-scan anti-duplicate entry",
    detail:
      "Dedicated staff scanner that atomically marks digital wallet QR passes as USED on the first scan and immediately flags duplicates or wrong-event tickets.",
    deliverable: "0% duplicate gate entry guarantee",
    deckSlide: 7,
    diagramSrc: "/present/diagrams/05c-state-machine-lifecycle.svg",
    diagramCaption: "Fig. 9.5.4: One-Way Atomic QR Ticket State Machine",
  },
  {
    num: "05",
    badge: "bg-[#ff8c1a]",
    title: "Organizer Studio & RFQs",
    sub: "Event builder, CNAME & vendor quotes",
    detail:
      "Full event lifecycle studio with wildcard subdomains, Google DoH CNAME verification, UTM analytics, and itemized venue/vendor RFQ quotation workflows.",
    deliverable: "Auto subdomain + custom CNAME + RFQ chat",
    deckSlide: 9,
    diagramSrc: "/present/diagrams/06c-activity-onboarding-governance.svg",
    diagramCaption: "Fig. 9.6.3: Role KYC & Google DoH CNAME Activity Flow",
  },
  {
    num: "06",
    badge: "bg-[#24143b]",
    title: "Live-DB AI & Admin QA",
    sub: "Smart budget planner, KYC & E2E tests",
    detail:
      "Catalog-grounded AI planner locked to live venues/budgets with 1-click RFQ prefill, backed by admin KYC verification, payout logs, and automated E2E QA suites.",
    deliverable: "Live-DB RAG + 87 automated Pytest checks",
    deckSlide: 8,
    diagramSrc: "/present/diagrams/05b-ai-pipeline.svg",
    diagramCaption: "Fig. 9.5.3: Live-DB AI & Guarded RAG Pipeline",
  },
];

const OUTCOME_BADGES = [
  { metric: "0%", label: "Duplicate Gate Entry", cls: "text-brand-700" },
  { metric: "BDT", label: "Automated MFS & Card", cls: "text-[#be185d]" },
  { metric: "87/87", label: "Automated QA Passed", cls: "text-[#16a34a]" },
  { metric: "5 Portals", label: "Unified Role Access", cls: "text-brand-600" },
];

const FUTURE_ITEMS = [
  { icon: Smartphone, title: "Native iOS & Android Apps" },
  { icon: MapPin, title: "Interactive Seat-Map Pricing" },
  { icon: Receipt, title: "Auto Escrow & VAT Invoices" },
  { icon: Mic, title: "Bangla Voice AI & Insights" },
];

const WALKTHROUGH_LABELS: Record<number, string> = {
  1: "Real-Life Problem",
  2: "Proposed Solution",
  3: "Tasks / Work",
  4: "Expected Outcome",
  5: "Future Scope",
};

const PITCH_SUMMARY_TEXT = `Aayojon (আয়োজন) — Unified Event Discovery, Ticketing, Vendor RFQ & AI Planning Platform
Capstone Team (Section B1): Sameul Hasan (232-35-334) & Jannatul Ferdous Achol (232-35-587)

1. Real-Life Problem:
- Counterfeit screenshots & oversold event capacity
- Manual bKash / Nagad transaction checks in sheets
- Slow paper gate entry allowing duplicate reuse
- Scattered phone/chat quotes for venues & vendors

2. Proposed Solution:
Unified 5-portal platform (Participant, Org Owner, Check-In Staff, Venue & Vendor, Admin) powered by Firebase Auth RBAC, Atomic QR Gate Check-In, Auto-CNAME & BDT Rails, and Gemini / Groq Live RAG.

3. Core Tasks / Work:
- 01 Auth & 5 Role Portals
- 02 Event & Venue Discovery
- 03 Ticketing & BDT Payments
- 04 QR Gate Check-In
- 05 Organizer Studio & RFQs
- 06 Live-DB AI & Admin QA

4. Expected Outcome:
- 0% Duplicate Gate Entry · Automated BDT MFS & Card · 1-Click AI-to-RFQ Flow · 5 Unified Role Portals

5. Future Scope:
- Native iOS & Android Apps, Interactive Seat-Map Pricing, Auto Escrow & VAT Invoices, Bangla Voice AI & Insights`;

export function PresentStartPage() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [spotlightStep, setSpotlightStep] = useState<number | null>(null);
  const [hoveredPair, setHoveredPair] = useState<PairId | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskModule | null>(null);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handlePrint = useCallback(() => {
    setSpotlightStep(null);
    setSelectedTask(null);
    if (typeof window !== "undefined") window.print();
  }, []);

  const handleCopyPitch = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(PITCH_SUMMARY_TEXT);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      // Ignore clipboard write errors in restricted contexts.
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenElement) {
        const target = stageRef.current || document.documentElement;
        if (target?.requestFullscreen) await target.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted browsers.
    }
  }, []);

  const toggleSpotlightSection = useCallback((step: number) => {
    setSpotlightStep((prev) => (prev === step ? null : step));
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onFs = () => {
      try {
        setIsFullscreen(Boolean(document.fullscreenElement));
      } catch {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

      if (e.key === "Escape") {
        if (selectedTask) {
          setSelectedTask(null);
          return;
        }
        if (spotlightStep !== null) {
          setSpotlightStep(null);
          return;
        }
      }

      if (selectedTask) return;

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
        return;
      }

      if (e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        toggleSpotlightSection(Number(e.key));
        return;
      }

      if (e.key === "0") {
        e.preventDefault();
        setSpotlightStep(null);
        return;
      }

      if (spotlightStep !== null) {
        if (e.key === "ArrowRight" || e.key === " ") {
          e.preventDefault();
          setSpotlightStep((prev) => (prev && prev < 5 ? prev + 1 : null));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setSpotlightStep((prev) => (prev && prev > 1 ? prev - 1 : null));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedTask, spotlightStep, toggleFullscreen, toggleSpotlightSection]);

  const sectionSpotlightClass = (step: number, highlightBorder = "ring-2 ring-brand-500/75 shadow-lg") => {
    if (spotlightStep === null) return "";
    if (spotlightStep === step) {
      return cn("relative z-20 transition-all duration-200 print:ring-0", highlightBorder);
    }
    return "opacity-35 saturate-75 transition-all duration-200 print:opacity-100 print:saturate-100";
  };

  return (
    <div
      ref={stageRef}
      className="present-stage-mesh flex min-h-screen flex-col text-ink print:min-h-0 print:bg-white"
    >
      {!isFullscreen && (
        <PresentNavBar
          active="start"
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleSpotlightSection(1)}
                title="Guided section walkthrough (keys 1–5)"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                  spotlightStep !== null
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-line bg-canvas text-ink hover:border-brand-200 hover:bg-brand-50"
                )}
              >
                <Focus className="size-3.5 text-brand-700" />
                <span className="hidden sm:inline">
                  {spotlightStep !== null ? `Step ${spotlightStep}/5` : "Walkthrough"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyPitch()}
                title="Copy structured proposal pitch summary"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
              >
                {copiedPitch ? (
                  <Check className="size-3.5 text-[#16a34a]" />
                ) : (
                  <Copy className="size-3.5 text-brand-700" />
                )}
                <span className="hidden sm:inline">{copiedPitch ? "Copied" : "Copy Pitch"}</span>
              </button>

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                title="Toggle fullscreen stage (F)"
              >
                <Maximize2 className="size-3.5" />
                <span className="hidden md:inline">Stage</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-xl bg-festive-cta px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95 cursor-pointer"
              >
                <Printer className="size-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
            </div>
          }
        />
      )}

      {/* Floating Stage Controls when Fullscreen */}
      {isFullscreen && (
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => toggleSpotlightSection(1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-card backdrop-blur-xs hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
          >
            <Focus className="size-3.5 text-brand-700" />
            <span>{spotlightStep !== null ? `Step ${spotlightStep}/5` : "Walkthrough"}</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-card backdrop-blur-xs hover:bg-brand-600 hover:text-white cursor-pointer"
          >
            <Minimize2 className="size-3.5" />
            <span>Exit Stage (F)</span>
          </button>
        </div>
      )}

      {/* Clean Single-Page Interactive Proposal Poster */}
      <main className="flex flex-1 items-center justify-center px-4 py-2.5 sm:px-6 sm:py-3 print:p-0">
        <motion.article
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="present-print-slide glass-surface relative flex w-full max-w-[1400px] flex-col overflow-hidden rounded-3xl xl:h-[calc(100dvh-76px)] xl:max-h-[820px] print:h-auto print:max-w-none print:rounded-none print:border-none print:bg-white print:shadow-none"
        >
          <div className="bg-festive-ribbon animate-ribbon-sheen h-1.5 w-full shrink-0" />

          {/* CLEAN MASTHEAD */}
          <header className="flex flex-col gap-3 border-b border-[#EFEAF7] px-6 py-3 sm:px-8 md:flex-row md:items-center md:justify-between">
            <img src="/logo.png" alt="Aayojon" className="h-10 w-auto shrink-0 self-start object-contain sm:h-11 md:self-center" />

            <div className="min-w-0 flex-1 md:pl-3">
              <h1 className="font-display text-xl leading-tight font-extrabold tracking-tight text-[#111827] sm:text-2xl">
                Unified Event Discovery, Ticketing, Vendor RFQ &amp; AI Planning
              </h1>
              <p className="mt-0.5 text-xs leading-snug text-[#4B5563] sm:text-sm">
                Multi-tenant event platform for Bangladesh uniting Participants, Organization Owners, Gate Staff, Venues &amp; Vendors, and Admins.
              </p>
            </div>
            <p className="shrink-0 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-3 py-1.5 font-mono text-[11px] font-bold text-brand-700">
              Section B1 · 232-35-334 &amp; 232-35-587
            </p>
          </header>

          {/* 3-TIER EDITORIAL BODY */}
          <div className="flex flex-1 flex-col justify-between gap-2.5 px-6 py-3 sm:px-8">
            {/* TOP ROW: Problem & Proposed Solution */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Real-Life Problem */}
              <section
                className={cn(
                  "flex flex-col justify-between rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-4 lg:col-span-6",
                  sectionSpotlightClass(1, "ring-2 ring-[#be185d]/55 shadow-md")
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSpotlightSection(1)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <AlertTriangle className="size-4 text-[#DC2626]" />
                      <h2 className="font-display text-base font-bold text-[#111827]">
                        Real-Life Problem
                      </h2>
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    Manual event coordination relies on scattered social posts, spreadsheets, and payment screenshots—causing fraud and gate bottlenecks.
                  </p>
                </div>

                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PROBLEM_POINTS.map((pt) => {
                    const Icon = pt.icon;
                    const isMatched = hoveredPair === pt.pairId;
                    return (
                      <li
                        key={pt.text}
                        onMouseEnter={() => setHoveredPair(pt.pairId)}
                        onMouseLeave={() => setHoveredPair(null)}
                        className={cn(
                          "flex items-start gap-2 rounded-lg border px-3 py-2 text-[12px] font-medium leading-snug text-[#111827] transition",
                          isMatched
                            ? "border-[#be185d] bg-white"
                            : "border-[#EFEAF7] bg-white/85"
                        )}
                      >
                        <Icon className="mt-0.5 size-3.5 shrink-0 text-[#DC2626]" />
                        <span>{pt.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Proposed Solution */}
              <section
                className={cn(
                  "flex flex-col justify-between rounded-xl border border-[#EFEAF7] bg-white p-4 lg:col-span-6",
                  sectionSpotlightClass(2, "ring-2 ring-brand-600/60 shadow-md")
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSpotlightSection(2)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <Lightbulb className="size-4 text-brand-700" />
                      <h2 className="font-display text-base font-bold text-ink">
                        Proposed Solution
                      </h2>
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#554b66]">
                    One unified platform connecting <strong>Participant</strong>, <strong>Org Owner</strong>, <strong>Check-In Staff</strong>, <strong>Venue &amp; Vendor</strong>, and <strong>Admin</strong> portals.
                  </p>
                  <ul className="mt-3 grid grid-cols-2 gap-2">
                    {SOLUTION_PILLARS.map((item) => {
                      const isMatched = hoveredPair === item.pairId;
                      return (
                        <li
                          key={item.label}
                          onMouseEnter={() => setHoveredPair(item.pairId)}
                          onMouseLeave={() => setHoveredPair(null)}
                          className={cn(
                            "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[12px] font-semibold text-ink transition",
                            isMatched
                              ? "border-brand-600 bg-brand-50/50"
                              : "border-[#EFEAF7] bg-[#FBF8FF]"
                          )}
                        >
                          <CheckCircle2 className="size-3.5 shrink-0 text-brand-600" />
                          <span>{item.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            </div>

            {/* VISUAL FLOW ARCHITECTURE BANNER */}
            <div className="glass-card rounded-2xl p-1.5">
              <ProposalFlowGraphic />
            </div>

            {/* MIDDLE ROW: Core Work & Expected Outcome */}
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              {/* Tasks / Work (Clean 6 Modules, Click to Inspect) */}
              <section
                className={cn(
                  "glass-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7",
                  sectionSpotlightClass(3, "ring-2 ring-brand-600/60 shadow-md")
                )}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#EFEAF7] pb-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSpotlightSection(3)}
                    className="flex items-center gap-2 text-left cursor-pointer"
                  >
                    <ListChecks className="size-4 text-brand-700" />
                    <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
                      Tasks / Work
                    </h2>
                  </button>
                  <span className="font-mono text-[11px] font-bold text-brand-700 uppercase">
                    6 Core Modules
                  </span>
                </div>

                <ol className="mt-3 grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {TASKS.map((t) => (
                    <li key={t.num}>
                      <button
                        type="button"
                        onClick={() => setSelectedTask(t)}
                        className="group flex h-full w-full items-start gap-3 rounded-xl border border-[#EFEAF7] bg-white/85 px-3.5 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-brand-400 hover:bg-white hover:shadow-xs cursor-pointer"
                      >
                        <span className="mt-0.5 shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-brand-700">
                          {t.num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-sm font-extrabold text-ink group-hover:text-brand-700 sm:text-[15px]">
                              {t.title}
                            </h3>
                            <ChevronRight className="size-3.5 shrink-0 text-[#9CA3AF] opacity-0 transition group-hover:opacity-100 group-hover:text-brand-700 print:hidden" />
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-[#554b66] sm:text-[13px]">{t.sub}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Expected Outcome */}
              <section
                className={cn(
                  "glass-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5",
                  sectionSpotlightClass(4, "ring-2 ring-brand-600/60 shadow-md")
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSpotlightSection(4)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <Target className="size-4 text-brand-700" />
                      <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
                        Expected Outcome
                      </h2>
                    </button>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#554b66] sm:text-sm">
                    A fraud-proof event ecosystem that prevents duplicate gate entry, automates BDT payouts, and streamlines itemized venue &amp; vendor quotes.
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {OUTCOME_BADGES.map((b) => (
                    <div key={b.label} className="rounded-xl border border-[#EFEAF7] bg-white/95 px-4 py-3">
                      <p className={cn("font-display text-2xl font-extrabold sm:text-3xl", b.cls)}>{b.metric}</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#554b66]">{b.label}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* BOTTOM ROW: Quiet Future Scope */}
            <section
              className={cn(
                "flex flex-col gap-2.5 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2.5 lg:flex-row lg:items-center lg:gap-5",
                sectionSpotlightClass(5, "ring-2 ring-brand-600/60 shadow-md")
              )}
            >
              <button
                type="button"
                onClick={() => toggleSpotlightSection(5)}
                className="flex shrink-0 items-center gap-2 cursor-pointer"
              >
                <Rocket className="size-3.5 text-brand-700" />
                <h2 className="font-display text-xs font-bold tracking-wide text-brand-700 uppercase">
                  Future Scope
                </h2>
              </button>

              <ul className="grid flex-1 grid-cols-2 gap-2.5 lg:grid-cols-4">
                {FUTURE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.title}
                      className="flex items-center gap-2 text-[11.5px] font-medium text-[#554b66]"
                    >
                      <Icon className="size-3.5 shrink-0 text-brand-600" />
                      <span className="truncate">{item.title}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* Clean Slide Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAF7]/90 bg-white/65 px-6 py-2 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-[#FBF8FF] px-3 py-1 text-[11px] font-bold text-brand-700">
                Unified BDT Payments &amp; Atomic QR Gate
              </span>
              <span className="text-[#554b66]">5 Role Portals · 0% Duplicate Entry</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://app.notion.com/p/Aayojon-Project-Journal-42dbd55cfa0180629babc31fd4dd1991?source=copy_link"
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#EFEAF7] bg-white px-3 py-1.5 text-[11px] font-bold text-ink transition hover:border-brand-300 hover:bg-brand-50 print:hidden"
              >
                Project Journal (Notion) ↗
              </a>
              <Link
                href="/present/qa"
                className="rounded-xl border border-brand-200 bg-[#FBF8FF] px-3 py-1.5 text-[11px] font-bold text-brand-700 transition hover:bg-brand-100 print:hidden"
              >
                6-Sheet QA &amp; Excel →
              </Link>
            </div>
          </footer>
        </motion.article>
      </main>

      {/* Guided Presenter Walkthrough Floating Control Bar */}
      {spotlightStep !== null && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-brand-200 bg-white/95 px-3 py-1.5 shadow-pop backdrop-blur-xs print:hidden">
          <button
            type="button"
            onClick={() => setSpotlightStep((s) => (s && s > 1 ? s - 1 : null))}
            aria-label="Previous proposal section"
            className="rounded-full p-1 text-ink transition hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="px-2 font-mono text-xs font-bold text-ink">
            {spotlightStep} / 5 ·{" "}
            <span className="font-sans text-brand-700">{WALKTHROUGH_LABELS[spotlightStep]}</span>
          </span>

          <button
            type="button"
            onClick={() => setSpotlightStep((s) => (s && s < 5 ? s + 1 : null))}
            aria-label="Next proposal section"
            className="rounded-full p-1 text-ink transition hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </button>

          <span className="h-4 w-px bg-line" />

          <button
            type="button"
            onClick={() => setSpotlightStep(null)}
            className="rounded-full px-2.5 py-1 text-[11px] font-bold text-ink-muted hover:bg-brand-50 hover:text-ink cursor-pointer"
          >
            Overview (Esc)
          </button>
        </div>
      )}

      {/* Click-to-Inspect Task Module Modal */}
      {selectedTask && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedTask.title}
          onClick={() => setSelectedTask(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-line bg-white p-5 shadow-pop"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-mono text-xs font-bold text-white",
                    selectedTask.badge
                  )}
                >
                  {selectedTask.num}
                </span>
                <h3 className="font-display text-base font-extrabold text-ink">
                  {selectedTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                aria-label="Close module details"
                className="rounded-xl border border-line bg-canvas p-1 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
              {selectedTask.detail}
            </p>

            <div className="mt-3 overflow-hidden rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-2.5">
              <img
                src={selectedTask.diagramSrc}
                alt={selectedTask.diagramCaption}
                className="max-h-[260px] w-full rounded-lg bg-white object-contain"
              />
              <p className="mt-1.5 text-center font-mono text-[11px] font-bold text-brand-700">
                {selectedTask.diagramCaption}
              </p>
            </div>

            <div className="mt-3 rounded-xl border border-brand-200/80 bg-brand-50/70 px-3.5 py-2 text-xs font-semibold text-brand-700">
              Deliverable: {selectedTask.deliverable}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
              <Link
                href="/present/srs"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50"
              >
                <BookOpen className="size-3.5 text-brand-700" />
                <span>Read SRS</span>
              </Link>
              <Link
                href={`/present/final?slide=${selectedTask.deckSlide}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700"
              >
                <Presentation className="size-3.5" />
                <span>Open Slide {selectedTask.deckSlide}</span>
                <ExternalLink className="size-3" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
