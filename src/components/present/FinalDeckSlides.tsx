import React, { useState } from "react";
import Link from "@/components/ui/Link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  CreditCard,
  Database,
  Globe,
  Layers,
  MapPin,
  Mic,
  Printer,
  QrCode,
  Receipt,
  Rocket,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Ticket,
  Users,
  ZoomIn,
} from "lucide-react";
import { DiagramPreviewItem } from "@/components/present/DiagramLightbox";
import {
  HeroEcosystemGraphic,
  PortalsArchitectureSvg,
  ProblemChaosSvg,
  QaVerificationSvg,
  SlideAtmosphere,
  SolutionHubSvg,
} from "@/components/present/PresentationGraphics";
import { cn } from "@/lib/ui/cn";

export interface FinalSlideMeta {
  id: string;
  number: string;
  shortTitle: string;
  sectionTag: string;
  paceLabel: string;
  summary: string;
  speakerNotes: string[];
}

export const FINAL_SLIDES: FinalSlideMeta[] = [
  {
    id: "title",
    number: "01",
    shortTitle: "Title & Overview",
    sectionTag: "EXECUTIVE OVERVIEW",
    paceLabel: "~45s",
    summary: "Executive overview of Aayojon's 5-portal event ecosystem, BDT rails, and Live-DB AI planner.",
    speakerNotes: [
      "Introduce Aayojon (আয়োজন) as Bangladesh's unified event marketplace and SaaS portal ecosystem.",
      "Highlight the 5 isolated workspaces: Participant, Org Owner, Check-In Staff, Venue/Sponsor, and Admin.",
      "Emphasize zero external gate hardware required and local BDT readiness via bKash, Nagad & SSLCommerz.",
    ],
  },
  {
    id: "problem",
    number: "02",
    shortTitle: "Problem & Objectives",
    sectionTag: "PROBLEM & OBJECTIVES",
    paceLabel: "~50s",
    summary: "Real-world friction in screenshot verification, paper lists, and ad-hoc vendor chats.",
    speakerNotes: [
      "Point out how social posts and manual spreadsheets create oversold events and screenshot ticket forgery.",
      "Explain slow gate lines when checking paper sheets and the inability to block duplicate ticket reuse.",
      "Connect those gaps directly to our four engineering objectives including 0% duplicate gate entry.",
    ],
  },
  {
    id: "solution",
    number: "03",
    shortTitle: "Proposed Solution",
    sectionTag: "PROPOSED SOLUTION",
    paceLabel: "~50s",
    summary: "Unified portal architecture connecting Auth RBAC, QR validation, auto-CNAMEs, and RAG.",
    speakerNotes: [
      "Show how every workflow shares one Firebase Auth + Firestore foundation across domains.",
      "Note single-scan atomic Firestore locks at entry gates so valid passes flip to USED immediately.",
      "Mention instant branded event microsites (`<slug>.ayojon.select`) plus custom CNAME verification.",
    ],
  },
  {
    id: "stakeholders",
    number: "04",
    shortTitle: "Stakeholders & Portals",
    sectionTag: "STAKEHOLDERS & PORTALS",
    paceLabel: "~55s",
    summary: "Cross-portal architecture mapping 9 roles and 35 guarded permissions across workspaces.",
    speakerNotes: [
      "Walk through how attendees discover events and carry offline-ready QR passes in their `/wallet`.",
      "Highlight Organizer Studio tools: tiered tickets, commission plans, CNAME setup, and staff assignment.",
      "Explain Admin governance: organization KYC approvals, receiving-account routing, and immutable audit logs.",
    ],
  },
  {
    id: "scope",
    number: "05",
    shortTitle: "Scope & Feasibility",
    sectionTag: "SCOPE & FEASIBILITY",
    paceLabel: "~45s",
    summary: "Delivered production modules alongside technical, operational, and economic feasibility.",
    speakerNotes: [
      "Clarify implemented production scope: ticketing, MFS checkout, QR scanner, RFQ threads, and Live-DB RAG.",
      "Confirm technical feasibility on serverless React 19 + Vercel + Firestore without heavy ops overhead.",
      "Highlight low operational cost via dynamic platform receiving numbers and zero specialized gate hardware.",
    ],
  },
  {
    id: "arch-usecase",
    number: "06",
    shortTitle: "Architecture & Use Case",
    sectionTag: "SYSTEM & USE CASE",
    paceLabel: "~60s",
    summary: "Multi-tenant edge routing, cross-subdomain SSO, and actor use cases (click diagrams to zoom).",
    speakerNotes: [
      "Click either diagram if reviewers want closer inspection of Fig. 9.5.0 System Design or Fig. 9.3 Use Cases.",
      "Explain `/api/sso` RS256 token verification that preserves sign-in across organizer subdomains.",
      "Trace actor paths from public catalog discovery to paid ticket check-in and itemized venue quoting.",
    ],
  },
  {
    id: "dfd",
    number: "07",
    shortTitle: "Data Flow (DFD 0/1/2)",
    sectionTag: "DATA FLOW DIAGRAMS",
    paceLabel: "~60s",
    summary: "Layered DFD Level 0, Level 1 core processes, and atomic checkout/gate Level 2 guards.",
    speakerNotes: [
      "Use the interactive switcher tabs on this slide to step cleanly through DFD Level 0, Level 1, and Level 2.",
      "Show how Level 1 isolates Auth, Event/Ticket Purchase, Venue RFQ, Check-In, and Admin Moderation.",
      "Point out Level 2 atomic capacity decrement and TrxID proof verification before QR issuance.",
    ],
  },
  {
    id: "ai-pipeline",
    number: "08",
    shortTitle: "AI RAG Pipeline",
    sectionTag: "LIVE-DB AI PIPELINE",
    paceLabel: "~55s",
    summary: "City-locked Firestore grounding, deterministic fallback, and 1-click AI-to-RFQ conversion.",
    speakerNotes: [
      "Emphasize zero hallucinated prices: `/api/rag-chat` queries live Firestore events and venues first.",
      "Highlight city-locking and deterministic budget synthesis fallback even if upstream LLM keys throttle.",
      "Showcase the killer UX loop: 1-click AI plan export straight into a prefilled Vendor RFQ form.",
    ],
  },
  {
    id: "uml-erd",
    number: "09",
    shortTitle: "UML & ERD Models",
    sectionTag: "UML & DATABASE ERD",
    paceLabel: "~55s",
    summary: "Activity, Sequence, Class, and Entity-Relationship models governing transactional integrity.",
    speakerNotes: [
      "Toggle between Activity, Sequence, Class, and ERD models directly on the canvas.",
      "Call out the Sequence diagram covering TrxID submission, capacity transaction, and QR gate validation.",
      "Click the ERD diagram to inspect primary foreign-key links (`Organization`, `Event`, `Ticket`, `RFQ`, `AuditLog`).",
    ],
  },
  {
    id: "outcome",
    number: "10",
    shortTitle: "QA, Outcome & Future",
    sectionTag: "QA, OUTCOME & FUTURE",
    paceLabel: "~60s",
    summary: "4-tier QA matrix verification, measurable outcomes, and Phase 2 product roadmap.",
    speakerNotes: [
      "Present verified manual UI and automated E2E QA coverage spanning auth, checkout, scanner, and admin.",
      "Reiterate core impact: 0% duplicate gate entry, automated BDT workflows, and unified role visibility.",
      "Conclude cleanly with Phase 2 roadmap: native apps, interactive seat maps, escrow invoices, and Bangla voice AI.",
    ],
  },
];

interface LightSlideFrameProps {
  meta: FinalSlideMeta;
  isPrint?: boolean;
  warmWash?: boolean;
  children: React.ReactNode;
}

function LightSlideFrame({
  meta,
  isPrint = false,
  warmWash = false,
  children,
}: LightSlideFrameProps) {
  return (
    <section
      aria-label={`Slide ${meta.number}: ${meta.shortTitle}`}
      className={cn(
        "relative flex w-full flex-col overflow-x-hidden rounded-3xl border border-line bg-white text-ink shadow-[0_24px_70px_-20px_rgba(36,20,59,0.14)]",
        isPrint ? "h-[720px] rounded-none border-none shadow-none" : "min-h-[600px] xl:aspect-[16/9]"
      )}
    >
      <SlideAtmosphere variant={warmWash ? "warm" : "light"} />
      <div className="bg-festive-ribbon relative z-10 h-1.5 w-full shrink-0 rounded-t-3xl print:rounded-none" />

      <header className="relative z-10 flex items-center justify-between gap-4 border-b border-line/80 bg-white/90 px-6 py-2.5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <img src="/logo-icon.png" alt="Aayojon" className="size-6 object-contain" />
          <span className="font-display text-sm font-extrabold tracking-tight text-ink">
            Aayojon
          </span>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand-700" lang="bn">
            আয়োজন
          </span>
        </div>

        <div className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10.5px] font-bold tracking-wider text-[#554b66]">
          {meta.number} / 10 · {meta.sectionTag}
        </div>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-between px-6 py-3.5 sm:px-8 sm:py-4">
        {children}
      </div>

      <footer className="relative z-10 flex items-center justify-between border-t border-line/70 bg-canvas/75 px-6 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#5b526b] sm:px-8">
        <span>AAYOJON · UNIFIED EVENT PLATFORM</span>
        <span>
          {meta.sectionTag} · {meta.number} / 10
        </span>
      </footer>
    </section>
  );
}

function ClickableDiagramCard({
  src,
  caption,
  badge,
  onZoom,
  compact = false,
}: {
  src: string;
  caption: string;
  badge?: string;
  onZoom?: (item: DiagramPreviewItem) => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onZoom?.({ src, caption })}
      className={cn(
        "group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-left shadow-2xs transition hover:border-brand-300 hover:shadow-card",
        onZoom ? "cursor-zoom-in" : "cursor-default"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-line bg-canvas/90 px-4 py-2">
        <span className="truncate text-xs font-bold text-ink">{caption}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
          <ZoomIn className="size-3" />
          {badge || "Zoom"}
        </span>
      </div>
      <div
        className="flex flex-1 items-center justify-center p-3"
        style={{
          backgroundColor: "#fbf9fe",
          backgroundImage: "radial-gradient(#e4d9f7 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <img
          src={src}
          alt={caption}
          className={cn(
            "h-auto w-full rounded-xl bg-white p-1.5 object-contain shadow-2xs",
            compact ? "max-h-[205px]" : "max-h-[415px]"
          )}
        />
      </div>
    </button>
  );
}

const PROBLEM_CARDS = [
  { icon: Ticket, title: "Counterfeit & Oversold Tickets", detail: "Forwarded screenshots allow fake entry without live seat locks." },
  { icon: CreditCard, title: "Manual MFS Verification", detail: "Teams manually audit bKash/Nagad transaction IDs inside sheets." },
  { icon: QrCode, title: "Slow Gate Bottlenecks", detail: "Paper guest lists stall queues and allow duplicate ticket reuse." },
  { icon: Building2, title: "Opaque Vendor & Sponsor Deals", detail: "Scattered chats obscure itemized venue bids and sponsor ROI." },
];

const OBJECTIVES = [
  "Single-source event discovery with city, category & GPS proximity search.",
  "Guarantee 0% duplicate entry via atomic single-scan Firestore QR validation.",
  "Streamline BDT commerce, auto-CNAME microsites, RFQs & sponsor bids.",
  "Empower all 5 roles with city-locked Live-DB AI budgeting & 1-click RFQ prefill.",
];

const KEY_FEATURES = [
  { icon: Compass, accent: "border-t-brand-600", badgeCls: "bg-brand-600", title: "Public Marketplace", desc: "City, category & near-you GPS discovery." },
  { icon: CreditCard, accent: "border-t-[#ec4899]", badgeCls: "bg-[#ec4899]", title: "Local BDT Checkout", desc: "bKash, Nagad, Rocket, Card & promos." },
  { icon: QrCode, accent: "border-t-[#16a34a]", badgeCls: "bg-[#16a34a]", title: "Atomic QR Check-In", desc: "Real-time VALID / ALREADY_USED gate scan." },
  { icon: Globe, accent: "border-t-[#ff8c1a]", badgeCls: "bg-[#ff8c1a]", title: "Auto-CNAME Studios", desc: "Tenant event subdomains verified via DoH." },
  { icon: Building2, accent: "border-t-[#2563eb]", badgeCls: "bg-[#2563eb]", title: "RFQs & Sponsors", desc: "Structured briefs, quotes & sponsor bids." },
  { icon: Sparkles, accent: "border-t-brand-500", badgeCls: "bg-brand-500", title: "Live-DB AI Assistant", desc: "Gemini/Groq RAG with itemized BDT plans." },
];

const STAKEHOLDERS = [
  {
    role: "Participant",
    icon: Users,
    badge: "Marketplace & Wallet",
    route: "/events · /wallet",
    borderAccent: "border-l-brand-600",
    chipCls: "bg-brand-50 text-brand-700",
    desc: "Browses events, pays in BDT, holds QR passes & plans via AI.",
  },
  {
    role: "Organization Owner",
    icon: Layers,
    badge: "Organizer Studio",
    route: "/organizer",
    borderAccent: "border-l-[#ec4899]",
    chipCls: "bg-pink-50 text-[#be185d]",
    desc: "Publishes events, verifies CNAME domains, manages RFQs & payouts.",
  },
  {
    role: "Check-In / Gate Staff",
    icon: ScanLine,
    badge: "Gate Scanner",
    route: "/scanner",
    borderAccent: "border-l-[#16a34a]",
    chipCls: "bg-emerald-50 text-[#15803d]",
    desc: "Scans participant QR codes & tracks real-time gate attendance.",
  },
  {
    role: "Venue / Vendor & Sponsor",
    icon: Building2,
    badge: "Partner Portal",
    route: "/provider · /sponsor",
    borderAccent: "border-l-[#ff8c1a]",
    chipCls: "bg-orange-50 text-[#c2410c]",
    desc: "Sends itemized RFQ quotes, deposit details & sponsor bids.",
  },
  {
    role: "Admin",
    icon: ShieldCheck,
    badge: "Full Governance",
    route: "/admin",
    borderAccent: "border-l-[#24143b]",
    chipCls: "bg-brand-100 text-ink",
    desc: "Approves org KYC, settles payouts, moderates listings & reviews immutable audit logs.",
  },
];

const FEASIBILITY_PILLARS = [
  { icon: Cpu, topBorder: "border-t-brand-600", title: "Technical Feasibility", badge: "Proven Stack", desc: "React 19, TypeScript, Firebase Auth, Cloud Firestore atomic transactions & Gemini/Groq APIs." },
  { icon: ShieldCheck, topBorder: "border-t-[#16a34a]", title: "Operational Feasibility", badge: "Zero Training", desc: "Familiar MFS checkout, intuitive camera QR scanning & 5 isolated role workspaces." },
  { icon: CreditCard, topBorder: "border-t-[#ec4899]", title: "Economic Feasibility", badge: "Low Serverless Cost", desc: "Serverless edge/Firestore scaling with commission-sustainable BDT revenue model." },
  { icon: CheckCircle2, topBorder: "border-t-[#ff8c1a]", title: "Schedule Feasibility", badge: "Delivered On-Time", desc: "Modular delivery from auth & schema through UI, AI RAG, SRS & 4-tier E2E QA." },
];

const DFD_TABS = [
  {
    id: "dfd0",
    label: "DFD Level 0",
    src: "/present/diagrams/04-dfd-level-0.svg",
    caption: "Fig. 9.5.1: Data Flow Diagram — Level 0",
    takeaway: "Context overview connecting 5 external stakeholder actors with Aayojon's core platform boundary.",
  },
  {
    id: "dfd1",
    label: "DFD Level 1",
    src: "/present/diagrams/05-dfd-level-1.svg",
    caption: "Fig. 9.5.2: Data Flow Diagram — Level 1",
    takeaway: "Decomposes Auth, Event/Ticket Checkout, Gate Check-In, Venue RFQ, AI Planner, and Admin Audit stores.",
  },
  {
    id: "dfd2",
    label: "DFD Level 2",
    src: "/present/diagrams/05c-dfd-level-2.svg",
    caption: "Fig. 9.5.3: Data Flow Diagram — Level 2 (Ticketing & Payment Routing)",
    takeaway: "Atomic capacity reservation, promo/TrxID verification, and single-use VALID -> USED ticket transitions.",
  },
];

const UML_TABS = [
  {
    id: "activity",
    label: "Activity",
    src: "/present/diagrams/06-activity-diagram.svg",
    caption: "Fig. 9.6: Activity Diagram",
    takeaway: "End-to-end decision flow spanning discovery, MFS verification, QR gate scan, and RFQ settlement.",
  },
  {
    id: "sequence",
    label: "Sequence",
    src: "/present/diagrams/07-sequence-diagram.svg",
    caption: "Fig. 9.7: Sequence Diagram",
    takeaway: "Time-ordered interactions between Browser Client, Cloud Firestore Transactions, `/api/sso`, and `/api/rag-chat`.",
  },
  {
    id: "class",
    label: "Class Diagram",
    src: "/present/diagrams/08-class-diagram.svg",
    caption: "Fig. 9.8: UML Class Diagram",
    takeaway: "Domain entities covering `User`, `Organization`, `Event`, `Ticket`, `VenueRFQ`, `Quotation`, and `AuditLog`.",
  },
  {
    id: "erd",
    label: "Database ERD",
    src: "/present/diagrams/09-erd.svg",
    caption: "Fig. 9.9: Entity-Relationship Diagram (ERD)",
    takeaway: "Relational cardinality and foreign-key bindings across multi-tenant Firestore collections.",
  },
];

export interface FinalSlideRendererProps {
  index: number;
  isPrint?: boolean;
  onZoomDiagram?: (item: DiagramPreviewItem) => void;
  onPrint?: () => void;
}

function SlideHeading({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-2.5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="bg-festive-cta h-8 w-1.5 shrink-0 rounded-full" />
        <div>
          <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-[27px]">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] font-medium text-[#554b66] sm:text-sm">{subtitle}</p>
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function FinalSlideRenderer({
  index,
  isPrint = false,
  onZoomDiagram,
  onPrint,
}: FinalSlideRendererProps) {
  const [dfdTab, setDfdTab] = useState(0);
  const [umlTab, setUmlTab] = useState(0);
  const [problemHover, setProblemHover] = useState<number | null>(null);
  const [solutionHover, setSolutionHover] = useState<number | null>(null);
  const [portalHover, setPortalHover] = useState<number | null>(null);
  const [aiStepHover, setAiStepHover] = useState<number | null>(null);

  const meta = FINAL_SLIDES[index] ?? FINAL_SLIDES[0];

  switch (index) {
    // 01 — TITLE & EXECUTIVE OVERVIEW
    case 0:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint} warmWash>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-3.5 rounded-2xl border border-brand-200/90 bg-white px-5 py-3 shadow-card">
                  <img src="/logo.png" alt="Aayojon Logo" className="h-11 w-auto object-contain sm:h-12" />
                  <span className="h-7 w-px bg-line" />
                  <span className="text-base font-extrabold text-brand-700" lang="bn">আয়োজন</span>
                </div>

                <p className="mt-4 font-mono text-xs font-bold tracking-widest text-brand-700 uppercase">
                  Final Defense Presentation · Aayojon
                </p>
                <h1 className="mt-1.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                  Unified Event Discovery,{" "}
                  <span className="bg-gradient-to-r from-brand-700 via-[#ec4899] to-[#ff8c1a] bg-clip-text text-transparent">
                    Ticketing, Vendor RFQ
                  </span>{" "}
                  &amp; AI Planning Platform
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#554b66] sm:text-[15.5px]">
                  Built for Bangladesh&apos;s event ecosystem—connecting Participants, Organization Owners, Check-In Staff, Venues/Vendors, Sponsors, and Admins in a single multi-tenant workflow.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {["5 Role Portals", "Atomic QR Gate", "BDT MFS Checkout", "Auto-CNAME Domains", "Live-DB AI RAG"].map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                <div className="mt-4 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-canvas/90 px-3.5 py-2 text-xs text-[#554b66]">
                  <span className="font-mono text-[10.5px] font-bold tracking-wider text-brand-700 uppercase">
                    Team · Section B1
                  </span>
                  <span className="h-3.5 w-px bg-line" aria-hidden="true" />
                  <span className="font-semibold text-ink">
                    Sameul Hasan <span className="font-mono text-[11px] text-ink-muted">(232-35-334)</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-ink">
                    Jannatul Ferdous Achol <span className="font-mono text-[11px] text-ink-muted">(232-35-587)</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroEcosystemGraphic />
              </div>
            </div>

            {/* Bottom 5-Column Executive Proof Strip */}
            <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-brand-200/80 bg-canvas-alt/70 px-4 py-3 sm:grid-cols-5 sm:gap-0 sm:divide-x sm:divide-brand-200/80">
              {[
                { val: "5 Portals", lbl: "Role-Isolated RBAC", cls: "text-brand-700" },
                { val: "0%", lbl: "Duplicate Gate Entry", cls: "text-[#16a34a]" },
                { val: "BDT", lbl: "bKash · Nagad · Card", cls: "text-[#be185d]" },
                { val: "14 SVGs", lbl: "Verified Blueprints", cls: "text-brand-600" },
                { val: "Live-DB", lbl: "Gemini / Groq RAG", cls: "text-[#c2410c]" },
              ].map((stat) => (
                <div key={stat.lbl} className="px-2 text-center">
                  <p className={cn("font-display text-base font-black", stat.cls)}>{stat.val}</p>
                  <p className="text-[11px] font-semibold text-[#554b66]">{stat.lbl}</p>
                </div>
              ))}
            </div>
          </div>
        </LightSlideFrame>
      );

    // 02 — PROBLEM STATEMENT & OBJECTIVES
    case 1:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="Real-Life Problem & Core Objectives"
              subtitle="Replacing manual spreadsheets, screenshots, and ad-hoc chats with an auditable unified platform."
              right={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                  <AlertTriangle className="size-3.5" /> Friction Analysis
                </span>
              }
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PROBLEM_CARDS.map((p, idx) => {
                    const Icon = p.icon;
                    const isFocused = problemHover === idx;
                    return (
                      <div
                        key={p.title}
                        onMouseEnter={() => setProblemHover(idx)}
                        onMouseLeave={() => setProblemHover(null)}
                        className={cn(
                          "rounded-xl border border-l-4 border-l-[#ff7867] p-3 transition",
                          isFocused
                            ? "border-[#dc2626] bg-[#fff5f5] shadow-xs"
                            : "border-line bg-canvas hover:border-[#ff7867]/60"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#fef2f2] text-[#dc2626]">
                            <Icon className="size-3.5" />
                          </span>
                          <h3 className="text-[12.5px] font-bold text-ink">{p.title}</h3>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-snug text-[#554b66]">{p.detail}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-1 flex-col justify-between rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50/85 via-white to-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[10.5px] font-bold tracking-wider text-brand-700 uppercase">
                      Primary Engineering Objectives
                    </p>
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                      4 GOALS
                    </span>
                  </div>
                  <ul className="mt-2.5 grid flex-1 grid-cols-1 gap-2">
                    {OBJECTIVES.map((obj, oi) => (
                      <li key={obj} className="flex items-start gap-2.5 text-xs leading-snug text-ink">
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-600 font-mono text-[9.5px] font-bold text-white">
                          {oi + 1}
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-line bg-gradient-to-br from-[#fff7f7] via-white to-canvas p-4 lg:col-span-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[#dc2626] uppercase">
                    Fragmented Workflow Impact
                  </span>
                  <span className="text-[11px] font-medium text-[#554b66]">
                    Hover any card to trace impact
                  </span>
                </div>
                <div className="flex flex-1 items-center">
                  <ProblemChaosSvg
                    className="w-full"
                    activeIndex={problemHover}
                    onHoverIndex={setProblemHover}
                  />
                </div>
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 03 — PROPOSED SOLUTION & KEY FEATURES
    case 2:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="Proposed Solution & Key Features"
              subtitle="Six tightly coupled modules engineered on Firebase Auth and Cloud Firestore atomic transactions."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                <div className="flex flex-1 flex-col justify-between rounded-2xl border border-brand-200/80 bg-gradient-to-br from-brand-50/70 via-white to-canvas-alt/50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-brand-700 uppercase">
                      Unified Hub Architecture
                    </span>
                    <span className="text-[11px] font-medium text-[#554b66]">
                      Hover module to inspect
                    </span>
                  </div>
                  <div className="flex flex-1 items-center">
                    <SolutionHubSvg
                      className="w-full"
                      activeIndex={solutionHover}
                      onHoverIndex={setSolutionHover}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas-alt/65 px-4 py-2.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <img
                      src="/ssl.png"
                      alt="bKash Nagad Card"
                      className="h-3.5 w-auto max-w-full rounded object-contain"
                    />
                    <p className="truncate text-[11.5px] font-semibold text-ink">
                      bKash · Nagad · Card · SSLCommerz
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-100/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                    BDT NATIVE
                  </span>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
                {KEY_FEATURES.map((f, idx) => {
                  const Icon = f.icon;
                  const isFocused = solutionHover === idx;
                  return (
                    <div
                      key={f.title}
                      onMouseEnter={() => setSolutionHover(idx)}
                      onMouseLeave={() => setSolutionHover(null)}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border border-t-4 bg-white p-4 shadow-2xs transition",
                        f.accent,
                        isFocused ? "border-brand-400 bg-brand-50/55 shadow-xs" : "border-line"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-white",
                            f.badgeCls
                          )}
                        >
                          0{idx + 1}
                        </span>
                        <Icon className="size-4 text-brand-700" />
                      </div>
                      <div className="mt-2">
                        <h3 className="text-[14px] font-bold text-ink">{f.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#554b66]">{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 04 — STAKEHOLDERS & ROLE PORTALS
    case 3:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="Stakeholders & Role-Isolated Portals"
              subtitle="Five authenticated roles guarded by declarative Firestore rules and shared AI planning access."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-7">
                <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STAKEHOLDERS.map((s, idx) => {
                    const Icon = s.icon;
                    const isFocused = portalHover === idx;
                    return (
                      <div
                        key={s.role}
                        onMouseEnter={() => setPortalHover(idx)}
                        onMouseLeave={() => setPortalHover(null)}
                        className={cn(
                          "flex flex-col justify-between rounded-xl border border-l-4 bg-white p-3 transition shadow-2xs",
                          s.borderAccent,
                          idx === 4 && "sm:col-span-2",
                          isFocused ? "border-brand-400 bg-brand-50/55" : "border-line"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={cn("flex size-7 items-center justify-center rounded-lg", s.chipCls)}>
                              <Icon className="size-4" />
                            </span>
                            <h3 className="text-[13px] font-bold text-ink">{s.role}</h3>
                          </div>
                          <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-700">
                            {s.route}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11.5px] leading-snug text-[#554b66]">{s.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-700">
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="size-4 text-[#ff8c1a]" />
                    All 5 Roles Have Direct Live-DB AI Assistant Access
                  </span>
                  <span className="font-mono text-[10px] uppercase">RBAC Enforced</span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-brand-200/75 bg-gradient-to-b from-canvas-alt/60 to-white p-4 lg:col-span-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-brand-700 uppercase">
                    RBAC Isolation · 9 Roles / 35 Permissions
                  </span>
                </div>
                <div className="flex flex-1 items-center">
                  <PortalsArchitectureSvg
                    className="w-full"
                    activeIndex={portalHover}
                    onHoverIndex={setPortalHover}
                  />
                </div>
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 05 — SCOPE & FEASIBILITY STUDY
    case 4:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="System Scope & 4-Pillar Feasibility Study"
              subtitle="Clear release boundaries alongside technical, operational, economic, and schedule readiness."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                <div className="flex flex-[1.45] flex-col justify-center rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/75 via-white to-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold tracking-wider text-emerald-800 uppercase">
                      Included in Current Release
                    </h3>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                      LIVE V1
                    </span>
                  </div>
                  <ul className="mt-2.5 space-y-2 text-xs text-ink">
                    {[
                      "Multi-tenant event & venue catalog + GPS proximity filter",
                      "BDT checkout, promo tiers, deposit accounts & payouts",
                      "Atomic single-scan QR ticketing & gate scanner portal",
                      "Auto-CNAME custom subdomains + Venue RFQs & Sponsors",
                      "Live-DB Gemini/Groq AI assistant + Admin audit console",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#16a34a]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-line bg-canvas/90 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider text-[#554b66] uppercase">
                      Planned Next Phase
                    </h3>
                    <span className="font-mono text-[10px] font-semibold text-ink-muted">PHASE 2</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#554b66]">
                    <li>• Native iOS/Android offline gate scanner apps</li>
                    <li>• Interactive SVG stadium seat-map pricing builder</li>
                    <li>• Bangla voice AI &amp; automated VAT split invoicing</li>
                  </ul>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
                {FEASIBILITY_PILLARS.map((f) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.title}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border border-t-4 border-line bg-white p-4 shadow-2xs",
                        f.topBorder
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                          {f.badge}
                        </span>
                        <Icon className="size-4 text-brand-700" />
                      </div>
                      <div className="mt-3">
                        <h3 className="font-display text-base font-bold text-ink">{f.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#554b66]">{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 06 — SYSTEM ARCHITECTURE & USE CASE
    case 5:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              title="System Architecture & UML Use Case Model"
              subtitle="Click either diagram to inspect full-resolution Times New Roman technical vectors."
              right={
                <span className="rounded-full bg-brand-50 px-3 py-1 font-mono text-[11px] font-bold text-brand-700">
                  FIG. 9.5.0 &amp; FIG. 9.3
                </span>
              }
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
              <ClickableDiagramCard
                src="/present/diagrams/01-system-architecture.svg"
                caption="Fig. 9.5.0: System Architecture Diagram"
                onZoom={onZoomDiagram}
              />
              <ClickableDiagramCard
                src="/present/diagrams/03-use-case-diagram.svg"
                caption="Fig. 9.3: UML Use Case Diagram"
                onZoom={onZoomDiagram}
              />
            </div>

            <div className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-canvas/85 px-4 py-2 text-xs font-semibold text-ink sm:grid-cols-3">
              <span className="flex items-center justify-center gap-1.5">
                <Globe className="size-3.5 text-brand-700" /> Wildcard Subdomains &amp; DoH CNAME
              </span>
              <span className="flex items-center justify-center gap-1.5">
                <ShieldCheck className="size-3.5 text-[#16a34a]" /> Cross-Subdomain RS256 SSO
              </span>
              <span className="flex items-center justify-center gap-1.5">
                <Database className="size-3.5 text-[#ec4899]" /> Firestore Atomic Security Rules
              </span>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 07 — DATA FLOW DIAGRAMS (LEVEL 0, 1 & 2)
    case 6: {
      const current = DFD_TABS[dfdTab] ?? DFD_TABS[0];
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              title="Data Flow Diagrams (Level 0, Level 1 & Level 2)"
              subtitle="Progressive decomposition from context flow to atomic ticketing & payment routing."
              right={
                !isPrint ? (
                  <div className="flex items-center gap-1 rounded-xl border border-line bg-canvas p-1">
                    {DFD_TABS.map((t, i) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDfdTab(i)}
                        className={cn(
                          "rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer",
                          i === dfdTab ? "bg-brand-600 text-white" : "text-[#554b66] hover:text-ink"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                ) : undefined
              }
            />

            {isPrint ? (
              <div className="grid flex-1 grid-cols-3 gap-3">
                {DFD_TABS.map((t) => (
                  <ClickableDiagramCard key={t.id} src={t.src} caption={t.caption} compact />
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-2.5">
                <div className="flex-1">
                  <ClickableDiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200/80 bg-brand-50/70 px-4 py-2 text-xs">
                  <span className="font-bold text-brand-700">{current.label}:</span>
                  <span className="flex-1 text-[#554b66]">{current.takeaway}</span>
                </div>
              </div>
            )}
          </div>
        </LightSlideFrame>
      );
    }

    // 08 — LIVE-DB AI RAG PIPELINE
    case 7:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="Live-DB AI Assistant Architecture"
              subtitle="Resilient retrieval-augmented generation grounded in live Firestore inventory."
              right={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                  <Cpu className="size-3.5" /> Resilient RAG Engine
                </span>
              }
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex lg:col-span-7">
                <ClickableDiagramCard
                  src="/present/diagrams/05b-ai-pipeline.svg"
                  caption="Fig. 9.5.4: AI Live-DB RAG & Structured RFQ Pipeline"
                  onZoom={onZoomDiagram}
                />
              </div>

              {/* Connected Vertical 4-Stage Pipeline Stepper */}
              <div className="relative flex flex-col justify-between gap-2.5 pl-3 lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-6 bottom-6 left-[18px] w-0.5 bg-gradient-to-b from-brand-500 via-[#ec4899] to-[#16a34a]"
                />
                {[
                  {
                    num: "01",
                    badgeCls: "bg-brand-600",
                    tag: "60s TTL",
                    title: "Live Firestore Inventory Cache",
                    desc: "Queries live events, tickets, venues & vendor services blended with partner fallback catalog.",
                  },
                  {
                    num: "02",
                    badgeCls: "bg-[#ec4899]",
                    tag: "City Lock",
                    title: "Intent & City-Locked Retrieval",
                    desc: "Filters results strictly by user city and budget intent before injecting records into prompts.",
                  },
                  {
                    num: "03",
                    badgeCls: "bg-[#ff8c1a]",
                    tag: "Fail-Safe",
                    title: "Multi-Model + Deterministic Fallback",
                    desc: "Routes across Gemini endpoints with automatic Groq API and local deterministic budget synthesis.",
                  },
                  {
                    num: "04",
                    badgeCls: "bg-[#16a34a]",
                    tag: "1-Click RFQ",
                    title: "Structured RFQ Wizard Handoff",
                    desc: "Normalizes JSON budgets and structuredRfq payloads directly into RfqBuilderWizard.",
                  },
                ].map((step, sIdx) => {
                  const isFocused = aiStepHover === sIdx;
                  return (
                    <div
                      key={step.title}
                      onMouseEnter={() => setAiStepHover(sIdx)}
                      onMouseLeave={() => setAiStepHover(null)}
                      className="relative flex flex-1 items-center gap-3"
                    >
                      <span
                        className={cn(
                          "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold text-white ring-4 ring-white",
                          step.badgeCls
                        )}
                      >
                        {step.num}
                      </span>
                      <div
                        className={cn(
                          "flex flex-1 flex-col justify-center rounded-xl border bg-white p-3 transition shadow-2xs",
                          isFocused ? "border-brand-400 bg-brand-50/55" : "border-line"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[12.5px] font-bold text-ink">{step.title}</h3>
                          <span className="rounded-full bg-canvas px-2 py-0.5 font-mono text-[9.5px] font-bold text-brand-700 border border-line">
                            {step.tag}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[#554b66]">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 09 — UML BEHAVIORAL & DATABASE MODELS
    case 8: {
      const current = UML_TABS[umlTab] ?? UML_TABS[0];
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              title="UML Behavioral & Entity-Relationship Models"
              subtitle="Activity flow, Sequence interactions, Domain Class architecture & Firestore ERD."
              right={
                !isPrint ? (
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-canvas p-1">
                    {UML_TABS.map((t, i) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setUmlTab(i)}
                        className={cn(
                          "rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer",
                          i === umlTab ? "bg-brand-600 text-white" : "text-[#554b66] hover:text-ink"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                ) : undefined
              }
            />

            {isPrint ? (
              <div className="grid flex-1 grid-cols-2 gap-3">
                {UML_TABS.map((t) => (
                  <ClickableDiagramCard key={t.id} src={t.src} caption={t.caption} compact />
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-2.5">
                <div className="flex-1">
                  <ClickableDiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200/80 bg-brand-50/70 px-4 py-2 text-xs">
                  <span className="font-bold text-brand-700">{current.label}:</span>
                  <span className="flex-1 text-[#554b66]">{current.takeaway}</span>
                </div>
              </div>
            )}
          </div>
        </LightSlideFrame>
      );
    }

    // 10 — TESTING, EXPECTED OUTCOME & FUTURE SCOPE
    default:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint} warmWash>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              title="Quality Verification, Outcome & Future Scope"
              subtitle="Verified across automated unit/E2E suites and structured Manual UI + SIT test reports."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              {/* Left: QA & Outcomes */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-7">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { val: "0%", lbl: "Duplicate Gate Entry", cls: "text-brand-700", border: "border-t-brand-600" },
                    { val: "14 SVGs", lbl: "Verified Diagrams", cls: "text-[#ec4899]", border: "border-t-[#ec4899]" },
                    { val: "100%", lbl: "RBAC Isolation", cls: "text-[#16a34a]", border: "border-t-[#16a34a]" },
                    { val: "3 CSVs", lbl: "UI & SIT Test Suites", cls: "text-[#ff8c1a]", border: "border-t-[#ff8c1a]" },
                  ].map((m) => (
                    <div
                      key={m.lbl}
                      className={cn(
                        "rounded-xl border border-t-4 border-line bg-white p-3 shadow-2xs",
                        m.border
                      )}
                    >
                      <p className={cn("font-display text-lg font-black", m.cls)}>{m.val}</p>
                      <p className="text-[11px] font-semibold text-ink">{m.lbl}</p>
                    </div>
                  ))}
                </div>

                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col justify-center rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50/85 via-white to-white p-4 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <Target className="size-4 text-brand-700" />
                      <h3 className="text-xs font-extrabold text-ink uppercase">Expected Outcome</h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#554b66]">
                      A fraud-proof event ecosystem automating BDT ticketing, QR entry control, vendor RFQs, sponsor matching, and AI-guided event planning.
                    </p>
                  </div>

                  <div className="flex flex-col justify-center rounded-2xl border border-line bg-canvas/90 p-4">
                    <div className="flex items-center gap-2">
                      <Rocket className="size-4 text-ink-muted" />
                      <h3 className="text-xs font-bold text-[#554b66] uppercase">Future Scope</h3>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[11.5px] text-[#554b66]">
                      <li className="flex items-center gap-1.5"><Smartphone className="size-3.5 text-ink-muted" /> Native iOS/Android scanner apps</li>
                      <li className="flex items-center gap-1.5"><MapPin className="size-3.5 text-ink-muted" /> Interactive venue seat-map pricing</li>
                      <li className="flex items-center gap-1.5"><Receipt className="size-3.5 text-ink-muted" /> Auto escrow &amp; VAT statements</li>
                      <li className="flex items-center gap-1.5"><Mic className="size-3.5 text-ink-muted" /> Bangla voice AI &amp; forecasting</li>
                    </ul>
                  </div>
                </div>

                {!isPrint && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Link href="/events" className="inline-flex items-center gap-1.5 rounded-xl bg-festive-cta px-3.5 py-2 text-xs font-bold text-white shadow-xs">
                      Explore Marketplace <ArrowRight className="size-3.5" />
                    </Link>
                    <Link href="/ai-event-assistant" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-brand-50">
                      Try AI Assistant
                    </Link>
                    <Link href="/present/srs" className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100">
                      <BookOpen className="size-3.5" /> Read SRS Book
                    </Link>
                    {onPrint && (
                      <button
                        type="button"
                        onClick={onPrint}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas cursor-pointer"
                      >
                        <Printer className="size-3.5" /> Print 10-Slide PDF
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Vector QA Scoreboard Showcase */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-200/75 bg-gradient-to-b from-canvas-alt/60 to-white p-4 lg:col-span-5">
                <div className="flex flex-1 items-center">
                  <QaVerificationSvg className="w-full" />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs shadow-2xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <Database className="size-4 text-brand-700" />
                    111 Automated Tests (6 Suites) + Manual UI / SIT Passed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );
  }
}
