import React from "react";
import { cn } from "@/lib/ui/cn";

/**
 * Clean vector diagram showing 4 disconnected real-life event silos colliding into operational friction.
 */
export function ProblemChaosSvg({
  className,
  activeIndex = null,
  onHoverIndex,
}: {
  className?: string;
  activeIndex?: number | null;
  onHoverIndex?: (idx: number | null) => void;
}) {
  const silos = [
    { x: 18, y: 18, sx: 118, sy: 102, title: "Social Media Posts", sub: "Zero live seat tracking", bar: "#ff8c1a" },
    { x: 242, y: 18, sx: 342, sy: 102, title: "Manual Spreadsheets", sub: "Duplicate gate check-ins", bar: "#ec4899" },
    { x: 18, y: 118, sx: 118, sy: 202, title: "MFS Screenshots", sub: "Unverified bKash proofs", bar: "#ef4444" },
    { x: 242, y: 118, sx: 342, sy: 202, title: "Ad-Hoc Quotes", sub: "Opaque venue bids", bar: "#6d28d9" },
  ];

  const consequences = [
    { x: 18, label: "Oversold & Fake" },
    { x: 164, label: "Double Check-In" },
    { x: 310, label: "Zero Audit Trail" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 460 440"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Four fragmented manual workflows collapsing into operational friction"
    >
      <defs>
        <linearGradient id="chaosHubGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <radialGradient id="chaosGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="4" y="4" width="452" height="432" rx="22" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.5" />
      <circle cx="230" cy="285" r="95" fill="url(#chaosGlow)" />

      {/* Curved Animated Warning Streams */}
      {silos.map((s, idx) => {
        const isActive = hasFocus && activeIndex === idx;
        const opacity = hasFocus && !isActive ? 0.28 : 1;
        return (
          <g key={`curve-${s.title}`} style={{ opacity, transition: "opacity 180ms ease" }}>
            <path
              d={`M ${s.sx} ${s.sy} C ${s.sx} 232, 230 222, 230 250`}
              fill="none"
              stroke={isActive ? "#dc2626" : s.bar}
              strokeWidth={isActive ? "3.6" : "2.4"}
              strokeDasharray="7 5"
              className="flow-dash"
            />
            <circle cx={s.sx} cy={s.sy + 26} r={isActive ? "5" : "3.8"} fill={s.bar} />
          </g>
        );
      })}

      {/* 2x2 Interactive Silo Cards */}
      {silos.map((s, idx) => {
        const isActive = hasFocus && activeIndex === idx;
        const opacity = hasFocus && !isActive ? 0.42 : 1;
        return (
          <g
            key={s.title}
            onMouseEnter={() => onHoverIndex?.(idx)}
            onMouseLeave={() => onHoverIndex?.(null)}
            style={{ opacity, transition: "opacity 180ms ease" }}
            className={onHoverIndex ? "cursor-pointer" : undefined}
          >
            <rect
              x={s.x}
              y={s.y}
              width="200"
              height="84"
              rx="14"
              fill={isActive ? "#fff5f7" : "#ffffff"}
              stroke={isActive ? "#dc2626" : "#e9e1f0"}
              strokeWidth={isActive ? "2.4" : "1.5"}
            />
            <rect x={s.x} y={s.y} width="6" height="84" rx="3" fill={s.bar} />
            <text x={s.x + 18} y={s.y + 34} fontSize="14" fontWeight="800" fill="#24143b">
              {s.title}
            </text>
            <text x={s.x + 18} y={s.y + 58} fontSize="12" fontWeight="600" fill="#554b66">
              {s.sub}
            </text>
          </g>
        );
      })}

      {/* Central Operational Friction Hub */}
      <rect x="78" y="250" width="304" height="78" rx="20" fill="url(#chaosHubGrad)" />
      <text x="230" y="284" textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#ffffff">
        Operational Friction
      </text>
      <text x="230" y="308" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#ffe4e6">
        Manual Collisions &amp; Revenue Leakage
      </text>

      {/* Connector Arrows to Consequence Pills */}
      {consequences.map((c) => (
        <g key={c.label}>
          <line
            x1="230"
            y1="328"
            x2={c.x + 66}
            y2="372"
            stroke="#dc2626"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="5 4"
            className="flow-dash"
          />
          <rect x={c.x} y="372" width="132" height="44" rx="12" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.4" />
          <text x={c.x + 66} y="399" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#be123c">
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * Full-height 6-node hexagonal orbital ecosystem SVG for Final Slide 03.
 */
export function SolutionHubSvg({
  className,
  activeIndex = null,
  onHoverIndex,
}: {
  className?: string;
  activeIndex?: number | null;
  onHoverIndex?: (idx: number | null) => void;
}) {
  const cx = 320;
  const cy = 215;

  const nodes = [
    { idx: 0, x: 18, y: 26, ax: 214, ay: 69, title: "Event Marketplace", sub: "City & GPS filter", dot: "#6d28d9" },
    { idx: 2, x: 18, y: 172, ax: 214, ay: 215, title: "Atomic QR Gate", sub: "Single-scan lock", dot: "#16a34a" },
    { idx: 4, x: 18, y: 318, ax: 214, ay: 361, title: "Venue RFQs", sub: "Bids & sponsors", dot: "#2563eb" },
    { idx: 1, x: 426, y: 26, ax: 426, ay: 69, title: "Local Checkout", sub: "Automated BDT", dot: "#ec4899" },
    { idx: 3, x: 426, y: 172, ax: 426, ay: 215, title: "Auto-CNAME", sub: "Organizer studio", dot: "#ff8c1a" },
    { idx: 5, x: 426, y: 318, ax: 426, ay: 361, title: "Live-DB AI Chat", sub: "Budget + 1-click RFQ", dot: "#8b46e8" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 640 430"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Aayojon hub connecting six unified capabilities"
    >
      <defs>
        <radialGradient id="solGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b46e8" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#ec4899" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#8b46e8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="4" y="4" width="632" height="422" rx="22" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="142" fill="none" stroke="#ede9fe" strokeWidth="1.5" strokeDasharray="6 6" />
      <circle cx={cx} cy={cy} r="102" fill="url(#solGlow)" />

      {nodes.map((n) => {
        const isActive = hasFocus && activeIndex === n.idx;
        const opacity = hasFocus && !isActive ? 0.28 : 1;
        const ctrlX = n.ax < cx ? cx - 64 : cx + 64;
        return (
          <g key={`beam-${n.title}`} style={{ opacity, transition: "opacity 180ms ease" }}>
            <path
              d={`M ${cx} ${cy} C ${ctrlX} ${cy}, ${ctrlX} ${n.ay}, ${n.ax} ${n.ay}`}
              fill="none"
              stroke={n.dot}
              strokeOpacity={isActive ? "1" : "0.68"}
              strokeWidth={isActive ? "3.8" : "2.5"}
              strokeDasharray="7 5"
              className="flow-dash"
            />
            <circle cx={n.ax} cy={n.ay} r={isActive ? "5.5" : "4"} fill={n.dot} />
          </g>
        );
      })}

      {nodes.map((n) => {
        const isActive = hasFocus && activeIndex === n.idx;
        const opacity = hasFocus && !isActive ? 0.42 : 1;
        return (
          <g
            key={n.title}
            onMouseEnter={() => onHoverIndex?.(n.idx)}
            onMouseLeave={() => onHoverIndex?.(null)}
            style={{ opacity, transition: "opacity 180ms ease" }}
            className={onHoverIndex ? "cursor-pointer" : undefined}
          >
            <rect
              x={n.x}
              y={n.y}
              width="196"
              height="86"
              rx="15"
              fill={isActive ? "#faf7ff" : "#ffffff"}
              stroke={isActive ? n.dot : "#e9e1f0"}
              strokeWidth={isActive ? "2.6" : "1.5"}
            />
            <rect x={n.x} y={n.y} width="6" height="86" rx="3" fill={n.dot} />
            <text x={n.x + 20} y={n.y + 36} fontSize="14.5" fontWeight="800" fill="#24143b">
              {n.title}
            </text>
            <text x={n.x + 20} y={n.y + 60} fontSize="12" fontWeight="600" fill="#554b66">
              {n.sub}
            </text>
          </g>
        );
      })}

      <circle cx={cx} cy={cy} r="54" fill="#ffffff" stroke="#6d28d9" strokeWidth="3" />
      <image
        href="/logo-icon.png"
        x={cx - 27}
        y={cy - 27}
        width="54"
        height="54"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

/**
 * Self-contained Hero orbital ecosystem graphic for Final Slide 01 using SVG image emblem.
 */
export function HeroEcosystemGraphic({ className }: { className?: string }) {
  const cx = 280;
  const cy = 195;
  const cards = [
    { x: 20, y: 24, px: 196, py: 70, title: "Event Discovery", sub: "City & GPS Proximity", tag: "PUBLIC", color: "#6d28d9" },
    { x: 364, y: 24, px: 364, py: 70, title: "BDT MFS Checkout", sub: "bKash · Nagad · Card", tag: "PAYMENTS", color: "#ec4899" },
    { x: 20, y: 278, px: 196, py: 320, title: "Atomic QR Gate", sub: "VALID / ALREADY_USED", tag: "SECURITY", color: "#16a34a" },
    { x: 364, y: 278, px: 364, py: 320, title: "AI Budget & RFQ", sub: "Gemini + Groq Live RAG", tag: "AI ENGINE", color: "#ff8c1a" },
  ];

  return (
    <svg
      viewBox="0 0 560 390"
      className={cn("mx-auto block h-auto w-full max-w-[560px] select-none", className)}
      role="img"
      aria-label="Aayojon ecosystem graphic uniting discovery, payments, QR gate, and AI planner"
    >
      <defs />

      <rect x="6" y="6" width="548" height="378" rx="20" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r="134" fill="none" stroke="#e5e7eb" strokeWidth="1.2" strokeDasharray="6 6" />
      <circle cx={cx} cy={cy} r="90" fill="none" stroke="#ede9fe" strokeWidth="1.2" />

      {/* Clean Connectors Stopping at Card Edges */}
      {cards.map((c) => (
        <line
          key={`line-${c.title}`}
          x1={cx}
          y1={cy}
          x2={c.px}
          y2={c.py}
          stroke={c.color}
          strokeOpacity="0.45"
          strokeWidth="1.8"
          strokeDasharray="6 5"
          className="flow-dash"
        />
      ))}

      {cards.map((c) => (
        <g key={c.title}>
          <rect x={c.x} y={c.y} width="176" height="88" rx="12" fill="#f9fafb" stroke="#e5e7eb" strokeWidth="1.2" />
          <rect x={c.x + 12} y={c.y + 12} width="72" height="18" rx="9" fill={c.color} />
          <text x={c.x + 48} y={c.y + 24} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#ffffff">
            {c.tag}
          </text>
          <text x={c.x + 12} y={c.y + 52} fontSize="13" fontWeight="800" fill="#111827">
            {c.title}
          </text>
          <text x={c.x + 12} y={c.y + 71} fontSize="10.8" fill="#6b7280">
            {c.sub}
          </text>
        </g>
      ))}

      <circle cx={cx} cy={cy} r="54" fill="#ffffff" stroke="#6d28d9" strokeWidth="2" />
      <image
        href="/logo.png"
        x={cx - 42}
        y={cy - 18}
        width="84"
        height="36"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

/**
 * Clean orthogonal 5-portal-to-core platform vector diagram with zero lines crossing over boxes.
 */
export function PortalsArchitectureSvg({
  className,
  activeIndex = null,
  onHoverIndex,
}: {
  className?: string;
  activeIndex?: number | null;
  onHoverIndex?: (idx: number | null) => void;
}) {
  const portals = [
    { idx: 0, x: 20, y: 20, w: 164, title: "Participant", sub: "/wallet", color: "#6d28d9" },
    { idx: 1, x: 198, y: 20, w: 164, title: "Org Owner", sub: "/organizer", color: "#ec4899" },
    { idx: 2, x: 376, y: 20, w: 164, title: "Gate Staff", sub: "/scanner", color: "#16a34a" },
    { idx: 3, x: 86, y: 122, w: 184, title: "Venue & Sponsor", sub: "/provider · /sponsor", color: "#ff8c1a" },
    { idx: 4, x: 290, y: 122, w: 184, title: "Platform Admin", sub: "/admin", color: "#5b21b6" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 560 420"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Five isolated role portals layered over shared Aayojon security and transaction services"
    >
      <defs>
        <linearGradient id="rbacCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5b21b6" />
          <stop offset="100%" stopColor="#24143b" />
        </linearGradient>
        <radialGradient id="rbacGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="4" y="4" width="552" height="412" rx="22" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.5" />
      <circle cx="280" cy="300" r="110" fill="url(#rbacGlow)" />

      {/* Animated RBAC Isolation Streams */}
      {portals.map((p) => {
        const px = p.x + p.w / 2;
        const py = p.y + 82;
        const isActive = hasFocus && activeIndex === p.idx;
        const opacity = hasFocus && !isActive ? 0.25 : 0.8;
        return (
          <path
            key={`stream-${p.title}`}
            d={`M ${px} ${py} C ${px} 236, 280 226, 280 260`}
            fill="none"
            stroke={p.color}
            strokeOpacity={opacity}
            strokeWidth={isActive ? "3.6" : "2.2"}
            strokeDasharray="6 5"
            className="flow-dash"
          />
        );
      })}

      {/* 5 Interactive Portal Cards */}
      {portals.map((p) => {
        const isActive = hasFocus && activeIndex === p.idx;
        const opacity = hasFocus && !isActive ? 0.42 : 1;
        return (
          <g
            key={p.title}
            onMouseEnter={() => onHoverIndex?.(p.idx)}
            onMouseLeave={() => onHoverIndex?.(null)}
            style={{ opacity, transition: "opacity 180ms ease" }}
            className={onHoverIndex ? "cursor-pointer" : undefined}
          >
            <rect
              x={p.x}
              y={p.y}
              width={p.w}
              height="82"
              rx="14"
              fill={isActive ? "#faf7ff" : "#ffffff"}
              stroke={isActive ? p.color : "#e9e1f0"}
              strokeWidth={isActive ? "2.6" : "1.5"}
            />
            <rect x={p.x} y={p.y} width="6" height="82" rx="3" fill={p.color} />
            <text x={p.x + 18} y={p.y + 34} fontSize="14" fontWeight="800" fill="#24143b">
              {p.title}
            </text>
            <text x={p.x + 18} y={p.y + 58} fontSize="11.5" fontWeight="700" fill={p.color}>
              {p.sub}
            </text>
          </g>
        );
      })}

      {/* Central RBAC & Security Core */}
      <rect x="44" y="260" width="472" height="74" rx="18" fill="url(#rbacCoreGrad)" />
      <text x="280" y="291" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#ffffff">
        RBAC &amp; Security Core (9 Roles · 35 Permissions)
      </text>
      <text x="280" y="315" textAnchor="middle" fontSize="12" fontWeight="600" fill="#e9d5ff">
        Cross-Subdomain RS256 SSO · Atomic Data Isolation
      </text>

      {/* Bottom Security Guarantee Pills */}
      {[
        { x: 44, label: "401 Guest Guard" },
        { x: 206, label: "403 Role Boundary" },
        { x: 368, label: "Immutable Audit Log" },
      ].map((pill) => (
        <g key={pill.label}>
          <rect x={pill.x} y="354" width="148" height="42" rx="12" fill="#f5f0ff" stroke="#ddd0fb" strokeWidth="1.4" />
          <text x={pill.x + 74} y="380" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5b21b6">
            ✓ {pill.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * 4-Pillar Readiness & Feasibility Radar Infographic for Final Slide 05.
 */
export function FeasibilityRadarSvg({ className }: { className?: string }) {
  const gauges = [
    { x: 24, y: 24, title: "Technical", sub: "Proven Web + Cloud", color: "#6d28d9" },
    { x: 268, y: 24, title: "Operational", sub: "Self-Serve + Gate", color: "#ec4899" },
    { x: 24, y: 184, title: "Economic", sub: "Low-Cost Serverless", color: "#16a34a" },
    { x: 268, y: 184, title: "Schedule", sub: "Delivered On Time", color: "#ff8c1a" },
  ];

  return (
    <svg
      viewBox="0 0 520 420"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Four feasibility pillars at 100 percent readiness"
    >
      <rect x="4" y="4" width="512" height="412" rx="22" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.5" />

      {gauges.map((g) => (
        <g key={g.title}>
          <rect x={g.x} y={g.y} width="228" height="144" rx="16" fill="#ffffff" stroke="#e9e1f0" strokeWidth="1.4" />
          <circle cx={g.x + 62} cy={g.y + 72} r="38" fill="none" stroke="#efeaf7" strokeWidth="10" />
          <circle
            cx={g.x + 62}
            cy={g.y + 72}
            r="38"
            fill="none"
            stroke={g.color}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <text x={g.x + 62} y={g.y + 78} textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#24143b">
            100%
          </text>
          <text x={g.x + 114} y={g.y + 66} fontSize="15.5" fontWeight="800" fill="#24143b">
            {g.title}
          </text>
          <text x={g.x + 114} y={g.y + 88} fontSize="12" fontWeight="600" fill="#554b66">
            {g.sub}
          </text>
        </g>
      ))}

      {/* Bottom V1 Release Readiness Bar */}
      <rect x="24" y="346" width="472" height="52" rx="14" fill="#f5f0ff" stroke="#ddd0fb" strokeWidth="1.5" />
      <text x="260" y="377" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#5b21b6">
        V1 Release Ready · 87 / 87 Automated QA · Zero Blockers
      </text>
    </svg>
  );
}

/**
 * Clean vector QA & Verification scoreboard for Final Slide 10.
 */
export function QaVerificationSvg({ className }: { className?: string }) {
  const checks = [
    { y: 58, label: "RBAC & Security Rules", stat: "PASSED", pct: 230, color: "#6d28d9" },
    { y: 124, label: "Atomic QR & Checkout Tx", stat: "PASSED", pct: 230, color: "#16a34a" },
    { y: 190, label: "Manual UI & SIT Matrix", stat: "PASSED", pct: 230, color: "#ec4899" },
    { y: 256, label: "Live-DB AI & Guardrails", stat: "PASSED", pct: 230, color: "#ff8c1a" },
  ];

  return (
    <svg
      viewBox="0 0 500 340"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Quality verification scoreboard showing 100% pass across all 4 testing tracks"
    >
      <defs>
        <linearGradient id="qaDonutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6d28d9" />
          <stop offset="55%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="492" height="332" rx="22" fill="#ffffff" stroke="#e9e1f0" strokeWidth="1.5" />
      <rect x="18" y="16" width="236" height="24" rx="12" fill="#f5f0ff" />
      <text x="136" y="32" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">
        VERIFIED QA EXECUTION SCOREBOARD
      </text>

      {/* Left 4 Track Bars */}
      {checks.map((c) => (
        <g key={c.label}>
          <rect x="18" y={c.y} width="268" height="54" rx="13" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.2" />
          <text x="30" y={c.y + 22} fontSize="12" fontWeight="700" fill="#24143b">
            {c.label}
          </text>
          <rect x="220" y={c.y + 10} width="56" height="19" rx="9.5" fill="#dcfce7" />
          <text x="248" y={c.y + 23} textAnchor="middle" fontSize="10" fontWeight="800" fill="#15803d">
            {c.stat}
          </text>
          <rect x="30" y={c.y + 34} width={c.pct} height="8" rx="4" fill="#f1ecf8" />
          <rect x="30" y={c.y + 34} width={c.pct} height="8" rx="4" fill={c.color} />
        </g>
      ))}

      {/* Right Radial 100% Pass Donut Chart */}
      <g transform="translate(302, 58)">
        <rect x="0" y="0" width="180" height="252" rx="18" fill="#fbf8ff" stroke="#e9e1f0" strokeWidth="1.3" />
        <circle cx="90" cy="100" r="56" fill="none" stroke="#efeaf7" strokeWidth="14" />
        <circle
          cx="90"
          cy="100"
          r="56"
          fill="none"
          stroke="url(#qaDonutGrad)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray="352"
          strokeDashoffset="0"
        />
        <text x="90" y="96" textAnchor="middle" fontSize="26" fontWeight="800" fill="#24143b">
          100%
        </text>
        <text x="90" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0b6b3a">
          PASS RATE
        </text>

        <rect x="16" y="176" width="148" height="28" rx="9" fill="#ffffff" stroke="#e9e1f0" />
        <text x="90" y="194" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#5b21b6">
          87 / 87 Automated Tests
        </text>

        <rect x="16" y="212" width="148" height="28" rx="9" fill="#ffffff" stroke="#e9e1f0" />
        <text x="90" y="230" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#554b66">
          55 TCs · 7 SIT Flows
        </text>
      </g>
    </svg>
  );
}

/**
 * Graphics-driven end-to-end architecture banner for the 1-Page Proposal Poster (/present/start).
 */
export function ProposalFlowGraphic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1120 116"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Visual flow from four fragmented event silos through Aayojon Core into verified outcomes"
    >
      <defs>
        <linearGradient id="propCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5b21b6" />
          <stop offset="55%" stopColor="#6d28d9" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="1116" height="112" rx="16" fill="#fbf8ff" stroke="#efeaf7" strokeWidth="1.5" />

      {/* Left Column: 4 Silos */}
      <g>
        <rect x="16" y="12" width="268" height="92" rx="12" fill="#ffffff" stroke="#fce7f3" strokeWidth="1.4" />
        <text x="30" y="33" fontSize="12" fontWeight="800" fill="#be185d">
          FRAGMENTED SILOS (BEFORE)
        </text>
        <text x="30" y="54" fontSize="12.5" fontWeight="600" fill="#554b66">
          • Social Posts · Manual Sheets
        </text>
        <text x="30" y="74" fontSize="12.5" fontWeight="600" fill="#554b66">
          • Unverified MFS Screenshots
        </text>
        <text x="30" y="94" fontSize="12.5" fontWeight="600" fill="#554b66">
          • Opaque Venue &amp; Sponsor Bids
        </text>
      </g>

      {/* Left -> Center Animated Flow */}
      <path d="M 288 58 L 358 58" stroke="#ec4899" strokeWidth="3" strokeDasharray="6 5" className="flow-dash" />
      <polygon points="356,52 368,58 356,64" fill="#ec4899" />

      {/* Center Column: Aayojon Core */}
      <g>
        <rect x="372" y="10" width="376" height="96" rx="14" fill="url(#propCoreGrad)" />
        <text x="560" y="36" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#ffffff">
          AAYOJON UNIFIED CORE
        </text>
        {[
          { x: 388, label: "5 Role Portals" },
          { x: 506, label: "Atomic QR Lock" },
          { x: 624, label: "Live-DB AI + RFQ" },
        ].map((pill) => (
          <g key={pill.label}>
            <rect x={pill.x} y="52" width="108" height="40" rx="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.36)" />
            <text x={pill.x + 54} y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
              {pill.label}
            </text>
          </g>
        ))}
      </g>

      {/* Center -> Right Animated Flow */}
      <path d="M 752 58 L 822 58" stroke="#16a34a" strokeWidth="3" strokeDasharray="6 5" className="flow-dash" />
      <polygon points="820,52 832,58 820,64" fill="#16a34a" />

      {/* Right Column: Verified Outcomes */}
      <g>
        <rect x="836" y="12" width="268" height="92" rx="12" fill="#ffffff" stroke="#dcfce7" strokeWidth="1.5" />
        <text x="850" y="33" fontSize="12" fontWeight="800" fill="#0b6b3a">
          VERIFIED OUTCOMES (AFTER)
        </text>
        <text x="850" y="54" fontSize="12.5" fontWeight="700" fill="#24143b">
          ✓ 0% Duplicate Gate Entry
        </text>
        <text x="850" y="74" fontSize="12.5" fontWeight="700" fill="#24143b">
          ✓ Automated BDT &amp; 1-Click RFQ
        </text>
        <text x="850" y="94" fontSize="12.5" fontWeight="700" fill="#24143b">
          ✓ 87 / 87 Automated QA Passed
        </text>
      </g>
    </svg>
  );
}

/**
 * Pure minimal slide background (no decorative wallpaper clutter).
 */
export function SlideAtmosphere({ variant: _variant = "light" }: { variant?: "light" | "warm" }) {
  return null;
}
