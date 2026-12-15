import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "@/components/ui/Link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  MapPin,
  Mic,
  Printer,
  Receipt,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";
import { DiagramPreviewItem } from "@/components/present/DiagramLightbox";
import { Hero3DShowcase } from "@/components/present/Hero3DShowcase";
import {
  FeasibilityRadarSvg,
  PortalsArchitectureSvg,
  ProblemChaosSvg,
  QaVerificationSvg,
  SolutionHubSvg,
} from "@/components/present/PresentationGraphics";
import {
  ACTIVITY_SUBTABS,
  ARCH_TABS,
  DFD_TABS,
  FEASIBILITY_PILLARS,
  FINAL_SLIDES,
  KEY_FEATURES,
  OBJECTIVES,
  PROBLEM_CARDS,
  SEQUENCE_SUBTABS,
  STAKEHOLDERS,
  UML_TABS,
} from "@/components/present/deckData";
import {
  CountUp,
  DiagramCard,
  GlassTiltCard,
  HighlightSweep,
  Reveal,
  SlideFrame,
  SlideHeading,
} from "@/components/present/SlidePrimitives";
import { cn } from "@/lib/ui/cn";

export { ACTIVITY_SUBTABS, ARCH_TABS, DFD_TABS, FINAL_SLIDES, SEQUENCE_SUBTABS, UML_TABS };
export type { FinalSlideMeta } from "@/components/present/deckData";

export interface FinalSlideRendererProps {
  index: number;
  isPrint?: boolean;
  onZoomDiagram?: (item: DiagramPreviewItem) => void;
  onPrint?: () => void;
}

export function FinalSlideRenderer({
  index,
  isPrint = false,
  onZoomDiagram,
  onPrint,
}: FinalSlideRendererProps) {
  const [archTab, setArchTab] = useState(0);
  const [dfdTab, setDfdTab] = useState(0);
  const [umlTab, setUmlTab] = useState(0);
  const [actSubTab, setActSubTab] = useState(0);
  const [seqSubTab, setSeqSubTab] = useState(0);
  const [problemHover, setProblemHover] = useState<number | null>(null);
  const [solutionHover, setSolutionHover] = useState<number | null>(null);
  const [portalHover, setPortalHover] = useState<number | null>(null);
  const [selectedStakeholder, setSelectedStakeholder] = useState(0);
  const [stakeholderView, setStakeholderView] = useState<"block" | "hub">("block");
  const [bwDiagrams, setBwDiagrams] = useState(false);
  const [aiStepHover, setAiStepHover] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const animate = !isPrint && !shouldReduceMotion;

  const bwToggleBtn = !isPrint ? (
    <button
      type="button"
      onClick={() => setBwDiagrams((prev) => !prev)}
      aria-pressed={bwDiagrams}
      title="Switch between Color and Black & White print diagrams"
      className={cn(
        "rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer",
        bwDiagrams
          ? "border-ink bg-ink text-white"
          : "border-[#EFEAF7] bg-white text-[#554b66] hover:text-ink"
      )}
    >
      {bwDiagrams ? "Color" : "B&W"}
    </button>
  ) : null;

  const meta = FINAL_SLIDES[index] ?? FINAL_SLIDES[0];

  switch (index) {
    // 01 — TITLE & OVERVIEW (PURE WHITE THEME)
    case 0:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-5">
            <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <Reveal animate={animate} i={0} className="lg:col-span-6">
                <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-brand-700 uppercase">
                  Lab Final Project Show · Section B1
                </p>

                <h1 className="mt-3 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-[44px] lg:text-[48px]">
                  Unified Event Discovery,{" "}
                  <HighlightSweep animate={animate}>Ticketing, Vendor RFQ</HighlightSweep>{" "}
                  &amp; AI Planning Platform
                </h1>

                <p className="mt-4 max-w-[36rem] text-base leading-relaxed text-[#3d3352] sm:text-lg">
                  Built for Bangladesh&apos;s event ecosystem—uniting Participants, Organization Owners, Gate Staff, Venues &amp; Vendors, and Admins in one platform.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {[
                    { name: "Sameul Hasan", id: "232-35-334" },
                    { name: "Jannatul Ferdous Achol", id: "232-35-587" },
                  ].map((m) => (
                    <span
                      key={m.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2 text-sm font-bold text-ink"
                    >
                      {m.name}
                      <span className="font-mono text-xs text-brand-700">{m.id}</span>
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal animate={animate} i={2} className="lg:col-span-6">
                <Hero3DShowcase />
              </Reveal>
            </div>

            <div className="glass-card grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#EFEAF7]">
              {[
                { to: 5, suffix: "", lbl: "Role-Isolated Portals" },
                { to: 0, suffix: "%", lbl: "Duplicate Gate Entry" },
                { to: 26, suffix: "", lbl: "Verified Diagrams" },
                { to: 87, suffix: "", lbl: "Automated Pytest Checks" },
              ].map((k, ki) => (
                <Reveal key={k.lbl} animate={animate} i={3 + ki} className="px-3 text-center">
                  <p className="font-display text-3xl font-extrabold text-brand-700 sm:text-[42px]">
                    <CountUp to={k.to} suffix={k.suffix} animate={animate} />
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#3d3352] sm:text-sm">{k.lbl}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </SlideFrame>
      );

    // 02 — PROBLEM & OBJECTIVES
    case 1:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              eyebrow="The Problem"
              title="Real-Life Friction & Core Objectives"
              subtitle="Replacing manual spreadsheets, payment screenshots, and ad-hoc chats with an auditable platform."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3.5 lg:col-span-7">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PROBLEM_CARDS.map((p, idx) => {
                    const Icon = p.icon;
                    const active = problemHover === idx;
                    return (
                      <GlassTiltCard
                        key={p.title}
                        animate={animate}
                        i={idx}
                        onMouseEnter={() => setProblemHover(idx)}
                        onMouseLeave={() => setProblemHover(null)}
                        className={cn(
                          "p-4",
                          active ? "border-[#be185d] bg-[#fff5fa]" : "border-[#EFEAF7]"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#be185d] shadow-2xs">
                            <Icon className="size-4" />
                          </span>
                          <h3 className="text-base font-extrabold text-ink sm:text-lg">{p.title}</h3>
                        </div>
                        <p className="mt-2 text-sm leading-snug text-[#3d3352] sm:text-[15px]">{p.detail}</p>
                      </GlassTiltCard>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#EFEAF7] bg-white p-4">
                  <p className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-brand-700 uppercase">
                    Four Engineering Objectives
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {OBJECTIVES.map((obj, oi) => (
                      <li key={obj} className="flex items-start gap-2.5 text-sm leading-snug font-medium text-ink sm:text-[15px]">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 font-mono text-xs font-bold text-brand-700">
                          {oi + 1}
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Reveal
                animate={animate}
                i={2}
                className="flex flex-col justify-between rounded-2xl border border-[#EFEAF7] bg-[#FBF8FF] p-4 lg:col-span-5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-bold tracking-wider text-brand-700 uppercase">
                    Fragmented Workflow Impact
                  </span>
                  <span className="text-[11px] text-[#7a6f8c]">Hover a card to trace</span>
                </div>
                <div className="flex flex-1 items-center">
                  <ProblemChaosSvg
                    className="w-full"
                    activeIndex={problemHover}
                    onHoverIndex={setProblemHover}
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </SlideFrame>
      );

    // 03 — PROPOSED SOLUTION & KEY FEATURES
    case 2:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              eyebrow="The Solution"
              title="Proposed Solution & Key Features"
              subtitle="Six integrated modules powered by unified auth and atomic transactions."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <Reveal animate={animate} i={0} className="flex flex-col justify-between gap-2.5 lg:col-span-7">
                <div className="glass-card flex flex-1 flex-col justify-between rounded-2xl p-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-wider text-brand-700 uppercase">
                      Unified Hub
                    </span>
                    <span className="text-xs font-medium text-[#7a6f8c]">Hover a node to inspect</span>
                  </div>
                  <div className="flex flex-1 items-center">
                    <SolutionHubSvg
                      className="w-full"
                      activeIndex={solutionHover}
                      onHoverIndex={setSolutionHover}
                    />
                  </div>
                </div>
              </Reveal>

              <div className="flex flex-col justify-between gap-2 lg:col-span-5">
                {KEY_FEATURES.map((f, idx) => {
                  const Icon = f.icon;
                  const active = solutionHover === idx;
                  return (
                    <GlassTiltCard
                      key={f.title}
                      animate={animate}
                      i={idx + 1}
                      onMouseEnter={() => setSolutionHover(idx)}
                      onMouseLeave={() => setSolutionHover(null)}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5",
                        active ? "border-brand-500 bg-white shadow-sm" : "border-[#EFEAF7]"
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-2xs">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-ink">{f.title}</h3>
                          <span className="font-mono text-[10px] font-bold text-brand-400">0{idx + 1}</span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#554b66]">{f.desc}</p>
                      </div>
                    </GlassTiltCard>
                  );
                })}
              </div>
            </div>
          </div>
        </SlideFrame>
      );

    // 04 — STAKEHOLDERS & BLOCK DESIGN DIAGRAMS
    case 3: {
      const activeStakeholderIdx = portalHover ?? selectedStakeholder;
      const activeStakeholder = STAKEHOLDERS[activeStakeholderIdx] ?? STAKEHOLDERS[0];
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <SlideHeading
              eyebrow="8. Stakeholders & Block Design"
              title="Stakeholders & Role-Isolated Block Diagrams"
              subtitle="Click any stakeholder role to inspect its Input → Guarded Boundary → Output block diagram (Fig. 8.1–8.5)."
              right={
                !isPrint ? (
                  <div className="flex items-center gap-1 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-1">
                    <button
                      type="button"
                      onClick={() => setStakeholderView("block")}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer",
                        stakeholderView === "block" ? "bg-brand-600 text-white" : "text-[#554b66] hover:text-ink"
                      )}
                    >
                      Block Diagram (Fig. 8)
                    </button>
                    <button
                      type="button"
                      onClick={() => setStakeholderView("hub")}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer",
                        stakeholderView === "hub" ? "bg-brand-600 text-white" : "text-[#554b66] hover:text-ink"
                      )}
                    >
                      5-Portal RBAC Hub
                    </button>
                    {bwToggleBtn}
                  </div>
                ) : undefined
              }
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5">
                {STAKEHOLDERS.map((s, idx) => {
                  const Icon = s.icon;
                  const active = activeStakeholderIdx === idx;
                  return (
                    <GlassTiltCard
                      key={s.role}
                      animate={animate}
                      i={idx}
                      onMouseEnter={() => setPortalHover(idx)}
                      onMouseLeave={() => setPortalHover(null)}
                      onClick={() => {
                        setSelectedStakeholder(idx);
                        setStakeholderView("block");
                      }}
                      className={cn(
                        "flex items-start gap-2.5 p-3 cursor-pointer",
                        idx === 4 && "sm:col-span-2",
                        active ? "border-brand-500 bg-white shadow-sm" : "border-[#EFEAF7]"
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-2xs">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <h3 className="text-sm font-extrabold text-ink">{s.role}</h3>
                          <span className="font-mono text-[10.5px] font-bold text-brand-700">{s.route}</span>
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-[#3d3352]">{s.desc}</p>
                      </div>
                    </GlassTiltCard>
                  );
                })}
              </div>

              <div className="flex flex-col justify-between gap-2.5 lg:col-span-7">
                {stakeholderView === "block" ? (
                  <>
                    <div className="flex-1">
                      <DiagramCard
                        src={activeStakeholder.diagramSrc}
                        caption={activeStakeholder.diagramCaption}
                        onZoom={onZoomDiagram}
                        bw={bwDiagrams}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-3.5 py-2 text-xs">
                      <span className="font-bold text-brand-700">{activeStakeholder.role}:</span>
                      <span className="flex-1 text-[#554b66]">{activeStakeholder.reasoning}</span>
                    </div>
                  </>
                ) : (
                  <div className="glass-card flex flex-1 flex-col justify-between rounded-2xl p-4">
                    <div className="mb-2 flex items-center justify-between font-mono text-xs font-bold tracking-wider text-brand-700 uppercase">
                      <span>RBAC Isolation</span>
                      <span>9 Roles · 35 Permissions</span>
                    </div>
                    <div className="flex flex-1 items-center">
                      <PortalsArchitectureSvg
                        className="w-full"
                        activeIndex={portalHover ?? selectedStakeholder}
                        onHoverIndex={setPortalHover}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </SlideFrame>
      );
    }

    // 05 — SCOPE & FEASIBILITY
    case 4:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              eyebrow="Readiness"
              title="System Scope & Feasibility"
              subtitle="Delivered V1 release boundaries alongside technical, operational, economic, and schedule readiness."
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                <Reveal animate={animate} i={0} className="glass-card flex flex-[1.45] flex-col justify-center rounded-2xl p-4">
                  <h3 className="font-mono text-xs font-bold tracking-[0.16em] text-brand-700 uppercase">
                    Included in Current Release
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm font-medium text-ink">
                    {[
                      "Multi-tenant event & venue catalog + GPS proximity filter",
                      "BDT checkout, promo tiers, deposit accounts & payouts",
                      "Atomic single-scan QR ticketing & gate scanner portal",
                      "Auto-CNAME custom subdomains + Venue & Vendor RFQs",
                      "Live-DB AI assistant + Admin governance console",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal animate={animate} i={1} className="glass-card flex flex-1 flex-col justify-center rounded-2xl p-4">
                  <h3 className="font-mono text-xs font-bold tracking-[0.16em] text-[#7a6f8c] uppercase">
                    Planned Next Phase
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#554b66]">
                    <li>• Native iOS/Android offline gate scanner apps</li>
                    <li>• Interactive SVG stadium seat-map pricing builder</li>
                    <li>• Bangla voice AI &amp; automated VAT split invoicing</li>
                  </ul>
                </Reveal>
              </div>

              <Reveal animate={animate} i={2} className="glass-card flex flex-col justify-between rounded-2xl p-4 lg:col-span-6">
                <div className="mb-2 flex items-center justify-between font-mono text-xs font-bold tracking-wider text-brand-700 uppercase">
                  <span>4-Pillar Feasibility</span>
                  <span>100% V1 Ready</span>
                </div>
                <div className="flex flex-1 items-center">
                  <FeasibilityRadarSvg className="w-full" />
                </div>
              </Reveal>
            </div>
          </div>
        </SlideFrame>
      );

    // 06 — SYSTEM ARCHITECTURE, USE CASE & DEPLOYMENT TOPOLOGY
    case 5: {
      const currentArch = ARCH_TABS[archTab] ?? ARCH_TABS[0];
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              eyebrow="9.3, 9.5 & 10.1 · Architecture & Topology"
              title="System Architecture, UML Use Case & Deployment"
              subtitle="Click any diagram to inspect full-resolution vector blueprints and security boundaries."
              right={
                !isPrint ? (
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-1">
                    {ARCH_TABS.map((t, i) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setArchTab(i)}
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer",
                          i === archTab ? "bg-brand-600 text-white" : "text-[#554b66] hover:text-ink"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                    {bwToggleBtn}
                  </div>
                ) : (
                  <span className="rounded-full bg-brand-50 px-3 py-1 font-mono text-[11px] font-bold text-brand-700">
                    FIG. 9.5 · 9.3 · 10.1
                  </span>
                )
              }
            />

            {isPrint || currentArch.id === "dual" ? (
              <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
                <DiagramCard
                  src="/present/diagrams/01-system-architecture.svg"
                  caption="Fig. 9.5: System Architecture Diagram"
                  onZoom={onZoomDiagram}
                  bw={bwDiagrams}
                />
                <DiagramCard
                  src="/present/diagrams/03-use-case-diagram.svg"
                  caption="Fig. 9.3: UML Use Case Diagram"
                  onZoom={onZoomDiagram}
                  bw={bwDiagrams}
                />
              </div>
            ) : (
              <div className="flex-1">
                <DiagramCard
                  src={currentArch.src}
                  caption={currentArch.caption}
                  onZoom={onZoomDiagram}
                  bw={bwDiagrams}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2 text-xs">
              <span className="flex-1 font-medium text-[#3d3352]">{currentArch.takeaway}</span>
              <span className="hidden items-center gap-3 font-semibold text-brand-700 lg:inline-flex">
                <span className="inline-flex items-center gap-1"><Globe className="size-3.5" /> DoH CNAME</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5" /> RS256 SSO</span>
                <span className="inline-flex items-center gap-1"><Database className="size-3.5" /> Atomic RBAC</span>
              </span>
            </div>
          </div>
        </SlideFrame>
      );
    }

    // 07 — DATA FLOW DIAGRAMS (LEVEL 0 & 1) & STATE MACHINE LIFECYCLE
    case 6: {
      const current = DFD_TABS[dfdTab] ?? DFD_TABS[0];
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              eyebrow="9.5.1, 9.5.2 & 9.5.4 · Data Flow & State Lifecycle"
              title="Data Flow Diagrams (DFD 0/1) & State Machine"
              subtitle="Context-balanced Gane-Sarson processes (D1–D6) plus one-way atomic QR & TrxID lifecycles."
              right={
                !isPrint ? (
                  <div className="flex items-center gap-1 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-1">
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
                    {bwToggleBtn}
                  </div>
                ) : undefined
              }
            />

            {isPrint ? (
              <div className="grid flex-1 grid-cols-2 gap-3">
                {DFD_TABS.map((t) => (
                  <DiagramCard key={t.id} src={t.src} caption={t.caption} compact />
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-2.5">
                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={animate ? { opacity: 0, y: 8 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      exit={animate ? { opacity: 0, y: -6 } : undefined}
                      transition={{ duration: 0.2 }}
                      className="h-full"
                    >
                      <DiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} bw={bwDiagrams} />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2 text-xs">
                  <span className="font-bold text-brand-700">{current.label}:</span>
                  <span className="flex-1 text-[#554b66]">{current.takeaway}</span>
                </div>
              </div>
            )}
          </div>
        </SlideFrame>
      );
    }

    // 08 — LIVE-DB AI RAG PIPELINE
    case 7:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              eyebrow="9.5.3 · AI Pipeline"
              title="Live-DB AI Assistant Architecture"
              subtitle="Resilient retrieval-augmented generation grounded in live platform inventory."
              right={bwToggleBtn}
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex lg:col-span-7">
                <DiagramCard
                  src="/present/diagrams/05b-ai-pipeline.svg"
                  caption="Fig. 9.5.3: Live-DB AI Event Assistant & Guarded RAG Pipeline"
                  onZoom={onZoomDiagram}
                  bw={bwDiagrams}
                />
              </div>

              <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
                {[
                  {
                    num: "01",
                    title: "Stage 1 · Prompt-Injection & Safety Guardrail",
                    desc: "Validates string <= 2000 chars and blocks prompt-injection, PII probes, and medical/coding off-topic queries before LLM calls.",
                  },
                  {
                    num: "02",
                    title: "Stages 2–3 · 60s Live Catalog & City Lock",
                    desc: "Blends live Firestore events/tiers with partner venues and locks retrieval strictly to the user's requested city.",
                  },
                  {
                    num: "03",
                    title: "Stages 4–5 · Multi-Model Cascade & Sum Check",
                    desc: "Routes Gemini -> Groq Llama-3.3 -> local deterministic fallback while validating BDT line items sum to total budget.",
                  },
                  {
                    num: "04",
                    title: "Stage 6 · 1-Click Structured RFQ Handoff",
                    desc: "Suppresses RFQ noise in explorer/coach modes and prefills Organizer RFQ Wizard directly in planner mode.",
                  },
                ].map((step, sIdx) => {
                  const active = aiStepHover === sIdx;
                  return (
                    <Reveal
                      key={step.title}
                      animate={animate}
                      i={sIdx}
                      onMouseEnter={() => setAiStepHover(sIdx)}
                      onMouseLeave={() => setAiStepHover(null)}
                      className={cn(
                        "flex flex-1 items-start gap-3 rounded-xl border p-3.5 transition-colors",
                        active ? "border-brand-500 bg-white shadow-2xs" : "border-[#EFEAF7] bg-[#FBF8FF]"
                      )}
                    >
                      <span className="mt-0.5 font-mono text-xs font-bold text-brand-700">{step.num}</span>
                      <div>
                        <h3 className="text-[13px] font-bold text-ink">{step.title}</h3>
                        <p className="mt-1 text-xs leading-snug text-[#554b66]">{step.desc}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </SlideFrame>
      );

    // 09 — UML BEHAVIORAL & DATABASE MODELS
    case 8: {
      const baseTab = UML_TABS[umlTab] ?? UML_TABS[0];
      const isActivityTab = baseTab.id === "activity";
      const isSequenceTab = baseTab.id === "sequence";
      const activeAct = ACTIVITY_SUBTABS[actSubTab] ?? ACTIVITY_SUBTABS[0];
      const activeSeq = SEQUENCE_SUBTABS[seqSubTab] ?? SEQUENCE_SUBTABS[0];
      const current = isActivityTab ? activeAct : isSequenceTab ? activeSeq : baseTab;
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-3">
            <SlideHeading
              eyebrow="9.6–9.9 · UML & ERD Design"
              title="UML Behavioral, Class & Entity-Relationship Models"
              subtitle="6 detailed Swimlane Activity flows, 6 Sequence diagrams, 12-class Domain UML & Crow's Foot ERD."
              right={
                !isPrint ? (
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-1">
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
                    {bwToggleBtn}
                  </div>
                ) : undefined
              }
            />

            {!isPrint && isActivityTab && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-2.5 py-1.5">
                <span className="mr-1 font-mono text-[10px] font-bold tracking-wider text-brand-700 uppercase">
                  Swimlane Activity:
                </span>
                {ACTIVITY_SUBTABS.map((a, ai) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setActSubTab(ai)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer",
                      ai === actSubTab
                        ? "bg-brand-600 text-white shadow-2xs"
                        : "bg-white text-[#554b66] hover:bg-brand-50 hover:text-brand-700"
                    )}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}

            {!isPrint && isSequenceTab && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-2.5 py-1.5">
                <span className="mr-1 font-mono text-[10px] font-bold tracking-wider text-brand-700 uppercase">
                  Sequence Flow:
                </span>
                {SEQUENCE_SUBTABS.map((s, si) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSeqSubTab(si)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer",
                      si === seqSubTab
                        ? "bg-brand-600 text-white shadow-2xs"
                        : "bg-white text-[#554b66] hover:bg-brand-50 hover:text-brand-700"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}

            {isPrint ? (
              <div className="grid flex-1 grid-cols-2 gap-3">
                {UML_TABS.map((t) => (
                  <DiagramCard key={t.id} src={t.src} caption={t.caption} compact />
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-2.5">
                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${baseTab.id}-${current.id}`}
                      initial={animate ? { opacity: 0, y: 8 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      exit={animate ? { opacity: 0, y: -6 } : undefined}
                      transition={{ duration: 0.2 }}
                      className="h-full"
                    >
                      <DiagramCard src={current.src} caption={current.caption} onZoom={onZoomDiagram} bw={bwDiagrams} />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2 text-xs">
                  <span className="font-bold text-brand-700">{current.label}:</span>
                  <span className="flex-1 text-[#554b66]">{current.takeaway}</span>
                </div>
              </div>
            )}
          </div>
        </SlideFrame>
      );
    }

    // 10 — TESTING, OUTCOME & LIVE DEMO (PURE WHITE THEME)
    default:
      return (
        <SlideFrame meta={meta} isPrint={isPrint}>
          <div className="flex flex-1 flex-col justify-between gap-4">
            <SlideHeading
              eyebrow="9.10 Testing & 9.11 Live Demo"
              title="Quality Verification, Outcome & Future Scope"
              subtitle="9.10.1 Manual UI (20/20) · 9.10.2 Automation (87/87 · 4 AI Defects Solved) · 9.11 Flow: Discover → Checkout → QR Gate → AI RFQ"
            />

            <div className="grid flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3.5 lg:col-span-7">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { to: 0, suffix: "%", lbl: "Duplicate Gate Entry" },
                    { to: 26, suffix: "", lbl: "Verified Diagrams" },
                    { to: 87, suffix: "", lbl: "Automated Pytest" },
                    { to: 20, suffix: "", lbl: "Manual UI Cases" },
                  ].map((m, mi) => (
                    <Reveal
                      key={m.lbl}
                      animate={animate}
                      i={mi}
                      className="glass-card rounded-2xl p-4"
                    >
                      <p className="font-display text-3xl font-extrabold text-brand-700 sm:text-4xl">
                        <CountUp to={m.to} suffix={m.suffix} animate={animate} />
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#3d3352] sm:text-[13px]">{m.lbl}</p>
                    </Reveal>
                  ))}
                </div>

                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                  <Reveal animate={animate} i={4} className="flex flex-col justify-center rounded-2xl border border-[#EFEAF7] bg-white p-4">
                    <div className="flex items-center gap-2">
                      <Target className="size-4 text-brand-700" />
                      <h3 className="text-sm font-extrabold text-ink uppercase">Expected Outcome</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#3d3352] sm:text-[15px]">
                      A unified event ecosystem automating BDT ticketing, single-scan QR entry, itemized vendor RFQs, and AI-guided planning.
                    </p>
                  </Reveal>

                  <Reveal animate={animate} i={5} className="flex flex-col justify-center rounded-2xl border border-[#EFEAF7] bg-[#FBF8FF] p-4">
                    <div className="flex items-center gap-2">
                      <Rocket className="size-4 text-brand-700" />
                      <h3 className="text-sm font-extrabold text-ink uppercase">Future Scope</h3>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#3d3352]">
                      <li className="flex items-center gap-1.5"><Smartphone className="size-3.5 text-brand-600" /> Native iOS/Android scanner apps</li>
                      <li className="flex items-center gap-1.5"><MapPin className="size-3.5 text-brand-600" /> Interactive venue seat-map pricing</li>
                      <li className="flex items-center gap-1.5"><Receipt className="size-3.5 text-brand-600" /> Auto escrow &amp; VAT statements</li>
                      <li className="flex items-center gap-1.5"><Mic className="size-3.5 text-brand-600" /> Bangla voice AI &amp; forecasting</li>
                    </ul>
                  </Reveal>
                </div>

                {!isPrint && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Link href="/events" className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700">
                      Explore Marketplace <ArrowRight className="size-3.5" />
                    </Link>
                    <Link href="/present/qa" className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-[#FBF8FF] px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100">
                      <FileSpreadsheet className="size-3.5" /> View 6-Sheet QA
                    </Link>
                    <a
                      href="/present/testing/Ayojon_Test_Report.xlsx"
                      download="Ayojon_Test_Report.xlsx"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-[#FBF8FF]"
                    >
                      <Download className="size-3.5 text-brand-700" /> Excel Report
                    </a>
                    <a
                      href="/present/AYOJON_Lab_Final_Presentation.pptx"
                      download="AYOJON_Lab_Final_Presentation.pptx"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-[#FBF8FF] px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
                    >
                      <Download className="size-3.5" /> Download PPTX
                    </a>
                    <a
                      href="https://app.notion.com/p/Aayojon-Project-Journal-42dbd55cfa0180629babc31fd4dd1991?source=copy_link"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      <ExternalLink className="size-3.5" /> Project Journal
                    </a>
                    <Link href="/present/srs" className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50">
                      <BookOpen className="size-3.5" /> Read SRS Book
                    </Link>
                    {onPrint && (
                      <button
                        type="button"
                        onClick={onPrint}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-[#FBF8FF] cursor-pointer"
                      >
                        <Printer className="size-3.5" /> Print 10-Slide PDF
                      </button>
                    )}
                  </div>
                )}
              </div>

              <Reveal animate={animate} i={3} className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEAF7] bg-[#FBF8FF] p-4 lg:col-span-5">
                <div className="flex flex-1 items-center">
                  <QaVerificationSvg className="w-full" />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[#EFEAF7] bg-white px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <Sparkles className="size-4 text-brand-700" />
                    87 Automated Pytest + 20 Manual UI + 7 SIT Passed
                  </span>
                </div>
              </Reveal>
            </div>
          </div>
        </SlideFrame>
      );
  }
}
