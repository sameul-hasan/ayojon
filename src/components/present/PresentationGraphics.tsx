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
    { y: 14, title: "Social Media Posts", sub: "Zero live seat tracking", bar: "#ff8c1a" },
    { y: 66, title: "Manual Spreadsheets", sub: "Duplicate gate check-ins", bar: "#ec4899" },
    { y: 118, title: "MFS Screenshots", sub: "Unverified bKash proofs", bar: "#ff7867" },
    { y: 170, title: "Ad-Hoc Quotes", sub: "Opaque venue & sponsor bids", bar: "#6d28d9" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 520 230"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Four fragmented manual workflows collapsing into operational friction"
    >
      <defs>
        <linearGradient id="chaosHubGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff7867" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="512" height="222" rx="18" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.3" />

      {silos.map((s, idx) => {
        const startY = s.y + 23;
        const isActive = hasFocus && activeIndex === idx;
        const opacity = hasFocus && !isActive ? 0.35 : 1;
        return (
          <g key={`curve-${s.title}`} style={{ opacity, transition: "opacity 180ms ease" }}>
            <path
              d={`M 196 ${startY} C 254 ${startY}, 260 115, 318 115`}
              fill="none"
              stroke={isActive ? "#dc2626" : "#ff7867"}
              strokeWidth={isActive ? "3.2" : "2"}
              strokeDasharray="5 4"
            />
            <circle cx="258" cy={(startY + 115) / 2} r={isActive ? "4.5" : "3.5"} fill="#dc2626" />
          </g>
        );
      })}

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
              x="14"
              y={s.y}
              width="182"
              height="46"
              rx="11"
              fill={isActive ? "#fff5f5" : "#ffffff"}
              stroke={isActive ? "#dc2626" : "#e9e1f0"}
              strokeWidth={isActive ? "2.2" : "1.4"}
            />
            <rect x="14" y={s.y} width="5" height="46" rx="2.5" fill={s.bar} />
            <text x="28" y={s.y + 19} fontSize="12" fontWeight="700" fill="#24143b">
              {s.title}
            </text>
            <text x="28" y={s.y + 36} fontSize="10.5" fill="#554b66">
              {s.sub}
            </text>
          </g>
        );
      })}

      <rect x="318" y="62" width="186" height="106" rx="18" fill="url(#chaosHubGrad)" />
      <text x="411" y="92" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
        Operational Friction
      </text>
      <text x="411" y="114" textAnchor="middle" fontSize="10.8" fill="#fff5f5">
        Oversold &amp; Fake Tickets
      </text>
      <text x="411" y="132" textAnchor="middle" fontSize="10.8" fill="#fff5f5">
        Slow Manual Check-In
      </text>
      <text x="411" y="150" textAnchor="middle" fontSize="10.8" fill="#fff5f5">
        Zero Audit Visibility
      </text>
    </svg>
  );
}

/**
 * Self-contained radial ecosystem SVG with embedded official icon logo connecting 6 unified modules.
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
  const cx = 280;
  const cy = 125;

  const nodes = [
    { idx: 0, x: 14, y: 16, tx: 174, ty: 44, title: "Event Marketplace", sub: "City & GPS filter", dot: "#6d28d9" },
    { idx: 2, x: 14, y: 97, tx: 174, ty: 125, title: "Atomic QR Gate", sub: "Single-scan entry", dot: "#16a34a" },
    { idx: 4, x: 14, y: 178, tx: 174, ty: 206, title: "Venue RFQs & Deals", sub: "Bids & sponsors", dot: "#2563eb" },
    { idx: 1, x: 386, y: 16, tx: 386, ty: 44, title: "Local Checkout", sub: "bKash, Nagad & card", dot: "#ec4899" },
    { idx: 3, x: 386, y: 97, tx: 386, ty: 125, title: "Auto-CNAME", sub: "Organizer studio", dot: "#ff8c1a" },
    { idx: 5, x: 386, y: 178, tx: 386, ty: 206, title: "Live-DB AI Chat", sub: "Budget + 1-click RFQ", dot: "#8b46e8" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 560 250"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Aayojon hub connecting six unified capabilities"
    >
      <defs>
        <radialGradient id="solGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b46e8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#8b46e8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="4" y="4" width="552" height="242" rx="18" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.3" />
      <circle cx={cx} cy={cy} r="102" fill="url(#solGlow)" />

      {nodes.map((n) => {
        const isActive = hasFocus && activeIndex === n.idx;
        const opacity = hasFocus && !isActive ? 0.35 : 1;
        return (
          <line
            key={n.title}
            x1={cx}
            y1={cy}
            x2={n.tx}
            y2={n.ty}
            stroke={n.dot}
            strokeOpacity={isActive ? "1" : "0.55"}
            strokeWidth={isActive ? "3.4" : "2.2"}
            style={{ opacity, transition: "opacity 180ms ease" }}
          />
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
              width="160"
              height="56"
              rx="12"
              fill={isActive ? "#faf7ff" : "#ffffff"}
              stroke={isActive ? n.dot : "#e9e1f0"}
              strokeWidth={isActive ? "2.4" : "1.4"}
            />
            <circle cx={n.x + 16} cy={n.y + 21} r="4.5" fill={n.dot} />
            <text x={n.x + 27} y={n.y + 25} fontSize="12" fontWeight="700" fill="#24143b">
              {n.title}
            </text>
            <text x={n.x + 14} y={n.y + 43} fontSize="10.5" fill="#554b66">
              {n.sub}
            </text>
          </g>
        );
      })}

      <circle cx={cx} cy={cy} r="44" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.5" />
      <image
        href="/logo-icon.png"
        x={cx - 18}
        y={cy - 27}
        width="36"
        height="36"
        preserveAspectRatio="xMidYMid meet"
      />
      <text x={cx} y={cy + 25} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#24143b">
        Aayojon
      </text>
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
      <defs>
        <radialGradient id="heroOrbitGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b46e8" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#ec4899" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id="heroCardShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#24143b" floodOpacity="0.08" />
        </filter>
      </defs>

      <rect x="6" y="6" width="548" height="378" rx="24" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="164" fill="url(#heroOrbitGlow)" />
      <circle cx={cx} cy={cy} r="134" fill="none" stroke="#ddd0fb" strokeWidth="1.5" strokeDasharray="6 6" />
      <circle cx={cx} cy={cy} r="90" fill="none" stroke="#f5d0fe" strokeWidth="1.3" />

      {/* Clean Connectors Stopping at Card Edges */}
      {cards.map((c) => (
        <line
          key={`line-${c.title}`}
          x1={cx}
          y1={cy}
          x2={c.px}
          y2={c.py}
          stroke={c.color}
          strokeOpacity="0.48"
          strokeWidth="2.2"
        />
      ))}

      {cards.map((c) => (
        <g key={c.title} filter="url(#heroCardShadow)">
          <rect x={c.x} y={c.y} width="176" height="88" rx="14" fill="#ffffff" stroke="#e9e1f0" strokeWidth="1.4" />
          <rect x={c.x + 12} y={c.y + 12} width="72" height="18" rx="9" fill={c.color} />
          <text x={c.x + 48} y={c.y + 24} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#ffffff">
            {c.tag}
          </text>
          <text x={c.x + 12} y={c.y + 52} fontSize="13" fontWeight="800" fill="#24143b">
            {c.title}
          </text>
          <text x={c.x + 12} y={c.y + 71} fontSize="10.8" fill="#756b83">
            {c.sub}
          </text>
        </g>
      ))}

      <circle cx={cx} cy={cy} r="56" fill="#ffffff" stroke="#6d28d9" strokeWidth="2.5" filter="url(#heroCardShadow)" />
      <image
        href="/logo-icon.png"
        x={cx - 38}
        y={cy - 24}
        width="76"
        height="30"
        preserveAspectRatio="xMidYMid meet"
      />
      <text x={cx} y={cy + 22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#5b21b6">
        আয়োজন
      </text>
      <text x={cx} y={cy + 36} textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#756b83">
        UNIFIED CORE
      </text>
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
    { idx: 0, x: 32, y: 20, title: "Marketplace & Wallet", sub: "Participant", color: "#6d28d9" },
    { idx: 1, x: 254, y: 20, title: "Organizer Studio", sub: "Org Owner", color: "#ec4899" },
    { idx: 2, x: 32, y: 108, title: "Gate QR Scanner", sub: "Check-In Staff", color: "#16a34a" },
    { idx: 3, x: 254, y: 108, title: "Partner RFQ & Bids", sub: "Venue & Sponsor", color: "#ff8c1a" },
  ];

  const hasFocus = activeIndex !== null && activeIndex !== undefined;

  return (
    <svg
      viewBox="0 0 480 368"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Five isolated role portals layered over shared Aayojon security and transaction services"
    >
      <rect x="4" y="4" width="472" height="360" rx="20" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.4" />

      {/* Outer gutter orthogonal connectors from Top Portals -> Admin Layer (0 box crossings) */}
      <path
        d="M 32 54 L 16 54 L 16 226 L 32 226"
        fill="none"
        stroke="#6d28d9"
        strokeOpacity={hasFocus && activeIndex !== 0 && activeIndex !== 4 ? "0.25" : "0.65"}
        strokeWidth={activeIndex === 0 ? "2.6" : "1.8"}
        strokeDasharray="4 3"
      />
      <path
        d="M 448 54 L 464 54 L 464 226 L 448 226"
        fill="none"
        stroke="#ec4899"
        strokeOpacity={hasFocus && activeIndex !== 1 && activeIndex !== 4 ? "0.25" : "0.65"}
        strokeWidth={activeIndex === 1 ? "2.6" : "1.8"}
        strokeDasharray="4 3"
      />

      {/* Direct vertical connectors from Bottom Portals -> Admin Layer */}
      <line
        x1="129"
        y1="176"
        x2="129"
        y2="198"
        stroke="#16a34a"
        strokeOpacity={hasFocus && activeIndex !== 2 && activeIndex !== 4 ? "0.25" : "0.7"}
        strokeWidth={activeIndex === 2 ? "2.6" : "1.8"}
        strokeDasharray="4 3"
      />
      <line
        x1="351"
        y1="176"
        x2="351"
        y2="198"
        stroke="#ff8c1a"
        strokeOpacity={hasFocus && activeIndex !== 3 && activeIndex !== 4 ? "0.25" : "0.7"}
        strokeWidth={activeIndex === 3 ? "2.6" : "1.8"}
        strokeDasharray="4 3"
      />

      {/* Upper 4 Portals */}
      {portals.map((p) => {
        const isActive = hasFocus && activeIndex === p.idx;
        const opacity = hasFocus && !isActive && activeIndex !== 4 ? 0.42 : 1;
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
              width="194"
              height="68"
              rx="12"
              fill={isActive ? "#faf7ff" : "#ffffff"}
              stroke={isActive ? p.color : "#e9e1f0"}
              strokeWidth={isActive ? "2.4" : "1.4"}
            />
            <rect x={p.x} y={p.y} width="5" height="68" rx="2.5" fill={p.color} />
            <text x={p.x + 16} y={p.y + 28} fontSize="12" fontWeight="800" fill="#24143b">
              {p.title}
            </text>
            <text x={p.x + 16} y={p.y + 48} fontSize="10.5" fontWeight="600" fill="#554b66">
              Role: {p.sub}
            </text>
          </g>
        );
      })}

      {/* Admin Governance Span */}
      <g
        onMouseEnter={() => onHoverIndex?.(4)}
        onMouseLeave={() => onHoverIndex?.(null)}
        style={{ opacity: hasFocus && activeIndex !== 4 ? 0.55 : 1, transition: "opacity 180ms ease" }}
        className={onHoverIndex ? "cursor-pointer" : undefined}
      >
        <rect
          x="32"
          y="198"
          width="416"
          height="58"
          rx="12"
          fill={activeIndex === 4 ? "#ede4ff" : "#f5f0ff"}
          stroke="#6d28d9"
          strokeWidth={activeIndex === 4 ? "2.5" : "1.6"}
        />
        <text x="240" y="222" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#5b21b6">
          Admin Governance Console (Full RBAC + KYC + Payouts)
        </text>
        <text x="240" y="241" textAnchor="middle" fontSize="10.2" fill="#554b66">
          Declarative firestore.rules Role Enforcement + Custom Subdomain SSO
        </text>
      </g>

      {/* Connector lines into Core Platform Layer */}
      <line x1="129" y1="256" x2="129" y2="282" stroke="#6d28d9" strokeWidth="1.8" />
      <line x1="240" y1="256" x2="240" y2="282" stroke="#6d28d9" strokeWidth="1.8" />
      <line x1="351" y1="256" x2="351" y2="282" stroke="#6d28d9" strokeWidth="1.8" />

      {/* Core Services Base */}
      <rect x="32" y="282" width="416" height="62" rx="14" fill="#24143b" />
      <text x="240" y="308" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
        Firebase Auth · Cloud Firestore Atomic Tx · Live-DB AI RAG
      </text>
      <text x="240" y="328" textAnchor="middle" fontSize="10.2" fill="#ddd0fb">
        Unified Real-Time Persistence &amp; Immutable Audit Ledger
      </text>
    </svg>
  );
}

/**
 * Clean vector QA & Verification scoreboard for Final Slide 10.
 */
export function QaVerificationSvg({ className }: { className?: string }) {
  const checks = [
    { y: 54, label: "RBAC & Firestore Rules Isolation", stat: "PASSED", pct: 396, color: "#6d28d9" },
    { y: 122, label: "Atomic QR Single-Use & Checkout Tx", stat: "PASSED", pct: 396, color: "#16a34a" },
    { y: 190, label: "Manual UI & SIT CSV Test Matrix", stat: "PASSED", pct: 396, color: "#ec4899" },
    { y: 258, label: "Live-DB Gemini / Groq / Fallback RAG", stat: "PASSED", pct: 396, color: "#ff8c1a" },
  ];

  return (
    <svg
      viewBox="0 0 460 340"
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Quality verification scoreboard showing 100% pass across all 4 testing tracks"
    >
      <rect x="4" y="4" width="452" height="332" rx="20" fill="#ffffff" stroke="#e9e1f0" strokeWidth="1.5" />
      <rect x="18" y="16" width="214" height="22" rx="11" fill="#f5f0ff" />
      <text x="125" y="31" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5b21b6">
        VERIFIED QA EXECUTION REPORT
      </text>

      {checks.map((c) => (
        <g key={c.label}>
          <rect x="18" y={c.y} width="424" height="54" rx="12" fill="#fffbfe" stroke="#e9e1f0" strokeWidth="1.2" />
          <text x="32" y={c.y + 22} fontSize="11.5" fontWeight="700" fill="#24143b">
            {c.label}
          </text>
          <rect x="368" y={c.y + 10} width="62" height="18" rx="9" fill="#dcfce7" />
          <text x={399} y={c.y + 22} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#15803d">
            {c.stat}
          </text>
          <rect x="32" y={c.y + 34} width={c.pct} height="8" rx="4" fill="#f1ecf8" />
          <rect x="32" y={c.y + 34} width={c.pct} height="8" rx="4" fill={c.color} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Light editorial background atmosphere layer for widescreen slides.
 */
export function SlideAtmosphere({ variant = "light" }: { variant?: "light" | "warm" }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
      <div
        className="absolute -top-24 right-0 size-[26rem] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            variant === "warm"
              ? "radial-gradient(circle, rgba(255,140,26,0.16) 0%, rgba(236,72,153,0.09) 55%, transparent 75%)"
              : "radial-gradient(circle, rgba(139,70,232,0.10) 0%, rgba(236,72,153,0.06) 55%, transparent 75%)",
        }}
      />
      <div
        className="absolute bottom-0 -left-20 size-[22rem] rounded-full opacity-55 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(109,40,217,0.09) 0%, transparent 72%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.34]"
        style={{
          backgroundImage: "radial-gradient(#ddd0fb 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
    </div>
  );
}
