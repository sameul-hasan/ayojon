import React, { useState } from "react";
import Link from "@/components/ui/Link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  CreditCard,
  Database,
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
      "Click either diagram if reviewers want closer inspection of Fig. 9.5 System Design or Fig. 9.3 Use Cases.",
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

      <header className="relative z-10 flex items-center justify-between gap-4 border-b border-line/80 bg-white/85 px-5 py-3 sm:px-8">
        <div className="flex items-center gap-2.5">
          <img src="/logo-icon.png" alt="Aayojon" className="size-6 object-contain" />
          <span className="font-display text-sm font-extrabold tracking-tight text-ink">
            Aayojon
          </span>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand-700" lang="bn">
            আয়োজন
          </span>
        </div>

        <div className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10.5px] font-bold tracking-wider text-ink-muted">
          {meta.number} / 10 · {meta.sectionTag}
        </div>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-between px-5 py-4 sm:px-8 sm:py-5">
        {children}
      </div>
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
      <div className="flex items-center justify-between gap-2 border-b border-line bg-canvas px-3.5 py-2">
        <span className="truncate text-xs font-bold text-ink">{caption}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-700 group-hover:bg-brand-600 group-hover:text-white">
          <ZoomIn className="size-3" />
          {badge || "Zoom"}
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center bg-[#faf8fd] p-3">
        <div className="flex w-full items-center justify-center rounded-xl border border-line/80 bg-white p-2">
          <img
            src={src}
            alt={caption}
            className={cn(
              "h-auto w-full object-contain",
              compact ? "max-h-[215px]" : "max-h-[430px]"
            )}
          />
        </div>
      </div>
    </button>
  );
}

const PROBLEM_CARDS = [
  { icon: Ticket, title: "Counterfeit & Oversold Tickets", detail: "Forwarded screenshots allow fake entry without live seat locks." },
  { icon: CreditCard, title: "Manual MFS Verification", detail: "Teams manually audit bKash/Nagad transaction IDs inside spreadsheets." },
  { icon: QrCode, title: "Slow Gate Bottlenecks", detail: "Paper guest lists stall queues and allow duplicate ticket reuse." },
  { icon: Building2, title: "Opaque Vendor & Sponsor Deals", detail: "Scattered chats obscure itemized venue bids and sponsor ROI." },
];

const OBJECTIVES = [
  "Provide single-source event discovery with city, category & proximity search.",
  "Guarantee 0% duplicate entry via atomic single-scan Firestore QR validation.",
  "Streamline BDT commerce, auto-CNAME subdomains, vendor RFQs & sponsor bids.",
  "Empower all 5 roles with city-locked Live-DB AI budgeting & 1-click RFQ prefill.",
];

const KEY_FEATURES = [
  { title: "Public Marketplace", desc: "City, category & near-you discovery." },
  { title: "Local BDT Checkout", desc: "bKash, Nagad, Rocket, Card & promos." },
  { title: "Atomic QR Check-In", desc: "Real-time VALID / ALREADY_USED gate scan." },
  { title: "Auto-CNAME Studios", desc: "Tenant event subdomains verified via DoH." },
  { title: "RFQs & Sponsors", desc: "Structured briefs, quotes & sponsor bids." },
  { title: "Live-DB AI Assistant", desc: "Gemini/Groq RAG with itemized BDT plans." },
];

const STAKEHOLDERS = [
  { role: "Participant", icon: Users, badge: "Marketplace & Wallet", desc: "Browses events, pays in BDT, holds QR passes & plans via AI." },
  { role: "Organization Owner", icon: Layers, badge: "Organizer Studio", desc: "Publishes events, verifies CNAME domains, manages RFQs & payouts." },
  { role: "Check-In / Gate Staff", icon: ScanLine, badge: "Gate Scanner", desc: "Scans participant QR codes & tracks real-time gate attendance." },
  { role: "Venue / Vendor & Sponsor", icon: Building2, badge: "Partner Portal", desc: "Sends itemized RFQ quotes, deposit details & sponsor bids." },
  { role: "Admin", icon: ShieldCheck, badge: "Full Governance", desc: "Approves org KYC, settles payouts, moderates & reviews audit logs." },
];

const FEASIBILITY_PILLARS = [
  { title: "Technical Feasibility", badge: "Proven Stack", desc: "React 19, TypeScript, Firebase Auth, Cloud Firestore atomic transactions & Gemini/Groq APIs." },
  { title: "Operational Feasibility", badge: "Zero Training", desc: "Familiar MFS checkout, intuitive QR camera scanning & 5 isolated role portals." },
  { title: "Economic Feasibility", badge: "Low Serverless Cost", desc: "Serverless edge/Firestore scaling with commission-sustainable BDT revenue model." },
  { title: "Schedule Feasibility", badge: "Delivered On-Time", desc: "Modular milestones from auth & schema through UI, AI RAG, SRS & 4-tier QA." },
];

const DFD_TABS = [
  { id: "dfd0", label: "DFD Level 0", src: "/present/diagrams/04-dfd-level-0.svg", caption: "Fig. 9.5.1: Data Flow Diagram — Level 0" },
  { id: "dfd1", label: "DFD Level 1", src: "/present/diagrams/05-dfd-level-1.svg", caption: "Fig. 9.5.2: Data Flow Diagram — Level 1" },
  { id: "dfd2", label: "DFD Level 2", src: "/present/diagrams/05c-dfd-level-2.svg", caption: "Fig. 9.5.3: Data Flow Diagram — Level 2 (Ticketing & Payment Routing)" },
];

const UML_TABS = [
  { id: "activity", label: "Activity", src: "/present/diagrams/06-activity-diagram.svg", caption: "Fig. 9.6: Activity Diagram" },
  { id: "sequence", label: "Sequence", src: "/present/diagrams/07-sequence-diagram.svg", caption: "Fig. 9.7: Sequence Diagram" },
  { id: "class", label: "Class Diagram", src: "/present/diagrams/08-class-diagram.svg", caption: "Fig. 9.8: UML Class Diagram" },
  { id: "erd", label: "Database ERD", src: "/present/diagrams/09-erd.svg", caption: "Fig. 9.9: Entity-Relationship Diagram (ERD)" },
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
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line/70 pb-3">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[26px]">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">{subtitle}</p>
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
  const meta = FINAL_SLIDES[index] ?? FINAL_SLIDES[0];

  switch (index) {
    // 01 — TITLE & EXECUTIVE OVERVIEW
    case 0:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint} warmWash>
          <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-3.5 rounded-2xl border border-brand-200/90 bg-white px-5 py-3 shadow-card">
                <img src="/logo.png" alt="Aayojon Logo" className="h-11 w-auto object-contain sm:h-12" />
                <span className="h-7 w-px bg-line" />
                <span className="text-base font-extrabold text-brand-700" lang="bn">আয়োজন</span>
              </div>

              <p className="mt-5 font-mono text-xs font-bold tracking-widest text-brand-700 uppercase">
                Final Capstone Presentation · Aayojon
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                Unified Event Discovery, Ticketing, Vendor RFQ &amp; AI Planning Platform
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                Built for Bangladesh&apos;s event ecosystem—connecting Participants, Organization Owners, Check-In Staff, Venues/Vendors, Sponsors, and Admins in a single multi-tenant workflow.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {["5 Role Portals", "Atomic QR Gate", "BDT MFS Checkout", "Auto-CNAME Domains", "Live-DB AI RAG"].map((pill) => (
                  <span key={pill} className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroEcosystemGraphic />
            </div>
          </div>
        </LightSlideFrame>
      );

    // 02 — PROBLEM STATEMENT & OBJECTIVES
    case 1:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="Real-Life Problem & Core Objectives"
              subtitle="Replacing manual spreadsheets, screenshots, and ad-hoc chats with an auditable unified platform."
              right={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                  <AlertTriangle className="size-3.5" /> Friction Analysis
                </span>
              }
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PROBLEM_CARDS.map((p) => {
                    const Icon = p.icon;
                    return (
                      <div key={p.title} className="rounded-xl border border-line border-l-4 border-l-[#ff7867] bg-canvas p-3">
                        <div className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0 text-[#dc2626]" />
                          <h3 className="text-xs font-bold text-ink">{p.title}</h3>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-ink-muted">{p.detail}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
                  <p className="font-mono text-[10.5px] font-bold tracking-wider text-brand-700 uppercase">
                    Primary Objectives
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {OBJECTIVES.map((obj) => (
                      <li key={obj} className="flex items-start gap-2 text-xs text-ink">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center lg:col-span-6">
                <ProblemChaosSvg className="w-full" />
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 03 — PROPOSED SOLUTION & KEY FEATURES
    case 2:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="Proposed Solution & Key Features"
              subtitle="Six tightly coupled modules engineered on Firebase Auth and Cloud Firestore atomic transactions."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                <div className="flex flex-1 items-center">
                  <SolutionHubSvg className="w-full" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-canvas-alt/65 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <img src="/ssl.png" alt="bKash Nagad Card" className="h-5 w-auto rounded object-contain" />
                    <span className="text-xs font-semibold text-ink">bKash · Nagad · Card · SSLCommerz</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-brand-700">BDT NATIVE</span>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
                {KEY_FEATURES.map((f, idx) => (
                  <div key={f.title} className="flex flex-col justify-center rounded-2xl border border-line bg-canvas p-4">
                    <span className="font-mono text-[11px] font-bold text-brand-700">0{idx + 1}</span>
                    <h3 className="mt-1 text-sm font-bold text-ink">{f.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 04 — STAKEHOLDERS & ROLE PORTALS
    case 3:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="Stakeholders & Role-Isolated Portals"
              subtitle="Five authenticated roles guarded by declarative Firestore rules and shared AI planning access."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-7">
                <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STAKEHOLDERS.map((s, idx) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.role} className={cn("flex flex-col justify-center rounded-xl border border-line bg-canvas p-3", idx === 4 && "sm:col-span-2")}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                              <Icon className="size-4" />
                            </span>
                            <h3 className="text-xs font-bold text-ink">{s.role}</h3>
                          </div>
                          <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                            {s.badge}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">{s.desc}</p>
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

              <div className="flex items-center lg:col-span-5">
                <PortalsArchitectureSvg className="w-full" />
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 05 — SCOPE & FEASIBILITY STUDY
    // 05 — SCOPE & FEASIBILITY STUDY
    case 4:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="System Scope & 4-Pillar Feasibility Study"
              subtitle="Clear release boundaries alongside technical, operational, economic, and schedule readiness."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <h3 className="text-xs font-extrabold tracking-wider text-emerald-800 uppercase">Included in Current Release</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink">
                    <li>• Multi-tenant event &amp; venue catalog + proximity filter</li>
                    <li>• BDT checkout, promos, deposit accounts &amp; payouts</li>
                    <li>• Atomic single-scan QR ticketing &amp; gate scanner</li>
                    <li>• Auto-CNAME custom subdomains + Venue RFQs &amp; Sponsors</li>
                    <li>• Live-DB Gemini/Groq AI assistant + Admin audit console</li>
                  </ul>
                </div>

                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-orange-200 bg-orange-50/50 p-4">
                  <h3 className="text-xs font-extrabold tracking-wider text-[#c2410c] uppercase">Planned Next Phase</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                    <li>• Native iOS/Android offline gate scanner apps</li>
                    <li>• Interactive SVG stadium seat-map builder</li>
                    <li>• Bangla voice AI &amp; automated VAT split invoicing</li>
                  </ul>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                {FEASIBILITY_PILLARS.map((f) => (
                  <div key={f.title} className="flex flex-col justify-center rounded-2xl border border-line bg-canvas p-4">
                    <div>
                      <span className="rounded-full bg-brand-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                        {f.badge}
                      </span>
                      <h3 className="mt-2.5 font-display text-base font-bold text-ink">{f.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );

    // 06 — SYSTEM ARCHITECTURE & USE CASE
    case 5:
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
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
          </div>
        </LightSlideFrame>
      );

    // 07 — DATA FLOW DIAGRAMS (LEVEL 0, 1 & 2)
    case 6: {
      const current = DFD_TABS[dfdTab] ?? DFD_TABS[0];
      return (
        <LightSlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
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
                          i === dfdTab ? "bg-brand-600 text-white" : "text-ink-muted hover:text-ink"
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
              <div className="flex-1">
                <ClickableDiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} />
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
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="Live-DB AI Assistant Architecture"
              subtitle="Resilient 6-stage retrieval-augmented generation grounded in live Firestore inventory."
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

              <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
                {[
                  { title: "1. 60s Live Firestore Cache", desc: "Queries live events, tickets, venues & vendor services blended with partner fallback catalog." },
                  { title: "2. City-Locked Top-6 Retrieval", desc: "Filters results strictly by user city and event intent before injecting context into prompts." },
                  { title: "3. Multi-Model Cascade", desc: "Routes across Gemini endpoints with automatic Groq API and local deterministic fallback." },
                  { title: "4. 1-Click RFQ Wizard Handoff", desc: "Normalizes JSON budgets and structuredRfq payloads straight into RfqBuilderWizard." },
                ].map((step) => (
                  <div key={step.title} className="flex flex-1 flex-col justify-center rounded-xl border border-line bg-canvas p-3.5">
                    <h3 className="text-xs font-bold text-ink">{step.title}</h3>
                    <p className="mt-1 text-[11px] leading-snug text-ink-muted">{step.desc}</p>
                  </div>
                ))}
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
          <div className="flex flex-1 flex-col justify-between gap-4">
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
                          i === umlTab ? "bg-brand-600 text-white" : "text-ink-muted hover:text-ink"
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
              <div className="flex-1">
                <ClickableDiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} />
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
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              title="Quality Verification, Outcome & Future Scope"
              subtitle="Verified across automated unit/E2E suites and structured Manual UI + SIT test reports."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              {/* Left: QA & Outcomes */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-7">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { val: "0%", lbl: "Duplicate Gate Entry", cls: "text-brand-700" },
                    { val: "14 SVGs", lbl: "Verified Diagrams", cls: "text-[#ec4899]" },
                    { val: "100%", lbl: "RBAC Isolation", cls: "text-[#16a34a]" },
                    { val: "3 CSVs", lbl: "UI & SIT Test Suites", cls: "text-[#ff8c1a]" },
                  ].map((m) => (
                    <div key={m.lbl} className="rounded-xl border border-line bg-canvas p-2.5">
                      <p className={cn("font-display text-lg font-black", m.cls)}>{m.val}</p>
                      <p className="text-[10.5px] font-semibold text-ink">{m.lbl}</p>
                    </div>
                  ))}
                </div>

                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col justify-center rounded-2xl border border-brand-200 bg-brand-50/75 p-4">
                    <div className="flex items-center gap-2">
                      <Target className="size-4 text-brand-700" />
                      <h3 className="text-xs font-extrabold text-ink uppercase">Expected Outcome</h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      A fraud-proof event ecosystem automating BDT ticketing, QR entry control, vendor RFQs, sponsor matching, and AI-guided event planning.
                    </p>
                  </div>

                  <div className="flex flex-col justify-center rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
                    <div className="flex items-center gap-2">
                      <Rocket className="size-4 text-[#ff8c1a]" />
                      <h3 className="text-xs font-extrabold text-ink uppercase">Future Scope</h3>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[11px] text-ink">
                      <li className="flex items-center gap-1.5"><Smartphone className="size-3.5 text-brand-700" /> Native iOS/Android scanner apps</li>
                      <li className="flex items-center gap-1.5"><MapPin className="size-3.5 text-brand-700" /> Interactive venue seat-map pricing</li>
                      <li className="flex items-center gap-1.5"><Receipt className="size-3.5 text-brand-700" /> Auto escrow &amp; VAT statements</li>
                      <li className="flex items-center gap-1.5"><Mic className="size-3.5 text-brand-700" /> Bangla voice AI &amp; forecasting</li>
                    </ul>
                  </div>
                </div>

                {!isPrint && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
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

              {/* Right: Vector QA Scoreboard */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                <div className="flex flex-1 items-center">
                  <QaVerificationSvg className="w-full" />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <Database className="size-4 text-brand-700" />
                    14 QA Invariants + Manual UI / SIT Execution Passed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </LightSlideFrame>
      );
  }
}
