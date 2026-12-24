import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Layers, QrCode, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

const TRUST_PILLS = [
  { icon: Ticket, label: "BDT Native · bKash & Nagad" },
  { icon: QrCode, label: "Offline SHA-256 QR" },
  { icon: Sparkles, label: "৳0 Free Campus Events" },
  { icon: Layers, label: "Full-Service Managed Firm" },
];

export function AboutHero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-[#F8FAFF] via-[#EFF6FF] to-[#DBEAFE] dark:from-[#090D18] dark:via-[#0F1E3F] dark:to-[#1E3A8A]">
      {/* Custom Full-Bleed Illustrated Festive Vector Scene */}
      <svg
        aria-hidden
        viewBox="0 0 1440 560"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="aboutBeamLeft" x1="0.1" y1="0" x2="0.48" y2="1">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aboutBeamRight" x1="0.9" y1="0" x2="0.52" y2="1">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E40AF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aboutQrGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="aboutHorizon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#090D18" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Sweeping Stage Spotlight Cones */}
        <polygon points="120,-20 260,-20 680,560 320,560" fill="url(#aboutBeamLeft)" />
        <polygon points="1180,-20 1320,-20 1120,560 760,560" fill="url(#aboutBeamRight)" />

        {/* Upper-Right Alpona Floral Mandala */}
        <g transform="translate(1320, 70)" className="stroke-brand-600/20 dark:stroke-blue-300/25">
          <circle r="76" strokeWidth="1.2" />
          <circle r="118" strokeWidth="1" strokeDasharray="5 5" />
          <circle r="168" strokeWidth="1.2" />
          <circle r="224" strokeWidth="1" strokeDasharray="7 5" />
          <circle r="278" strokeWidth="1" />
          <path d="M-278 0 H278 M0 -278 V278 M-196 -196 L196 196 M-196 196 L196 -196" strokeWidth="0.9" />
          <path d="M0 -118 Q28 -58 118 0 Q28 58 0 118 Q-28 58 -118 0 Q-28 -58 0 -118 Z" strokeWidth="1.1" />
        </g>

        {/* Lower-Left Alpona Quarter Mandala */}
        <g transform="translate(40, 500)" className="stroke-brand-600/18 dark:stroke-blue-300/20">
          <circle r="64" strokeWidth="1.1" />
          <circle r="112" strokeWidth="1" strokeDasharray="4 4" />
          <circle r="166" strokeWidth="1.2" />
          <circle r="220" strokeWidth="1" strokeDasharray="6 5" />
        </g>

        {/* Right-Side Stylized Vector Floating Ticket & QR Scan Beam (Desktop) */}
        <g transform="translate(970, 108)" className="hidden lg:block">
          <rect
            x="0"
            y="0"
            width="340"
            height="220"
            rx="24"
            fill="url(#aboutQrGlow)"
            className="stroke-brand-500/35 dark:stroke-blue-300/35"
            strokeWidth="1.5"
          />
          <line
            x1="230"
            y1="14"
            x2="230"
            y2="206"
            strokeDasharray="6 6"
            className="stroke-brand-500/35 dark:stroke-blue-200/35"
            strokeWidth="1.4"
          />
          {/* Stylized Pass Header & Lines */}
          <rect x="24" y="26" width="110" height="10" rx="5" className="fill-brand-600/30 dark:fill-blue-300/40" />
          <rect x="24" y="50" width="176" height="16" rx="6" className="fill-brand-700/25 dark:fill-white/30" />
          <rect x="24" y="76" width="142" height="10" rx="5" className="fill-brand-600/20 dark:fill-blue-200/25" />
          <rect x="24" y="114" width="84" height="36" rx="10" className="fill-brand-600/15 dark:fill-white/10 stroke-brand-500/25 dark:stroke-blue-300/25" />
          <rect x="120" y="114" width="84" height="36" rx="10" className="fill-brand-600/15 dark:fill-white/10 stroke-brand-500/25 dark:stroke-blue-300/25" />
          <rect x="24" y="168" width="180" height="24" rx="12" className="fill-brand-500/25 dark:fill-blue-400/25" />

          {/* Stylized QR Matrix + Glowing Scan Line */}
          <rect x="248" y="48" width="72" height="72" rx="12" className="fill-white/85 dark:fill-white/90" />
          <rect x="256" y="56" width="18" height="18" rx="3" fill="#1E40AF" />
          <rect x="294" y="56" width="18" height="18" rx="3" fill="#1E40AF" />
          <rect x="256" y="94" width="18" height="18" rx="3" fill="#1E40AF" />
          <rect x="280" y="80" width="10" height="10" rx="2" fill="#3B82F6" />
          <rect x="296" y="96" width="14" height="14" rx="2" fill="#3B82F6" />
          <line x1="242" y1="84" x2="326" y2="84" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse motion-reduce:animate-none" />
          <rect x="256" y="136" width="56" height="8" rx="4" className="fill-brand-600/35 dark:fill-blue-200/45" />
        </g>

        {/* Festive Bunting Flags Across Upper Horizon */}
        <path
          d="M0 390 Q360 420 720 385 T1440 395"
          className="stroke-brand-500/25 dark:stroke-blue-300/25"
          strokeWidth="1.2"
        />
        <g className="fill-brand-500/20 dark:fill-blue-300/20">
          <polygon points="140,398 164,401 150,420" />
          <polygon points="240,404 264,405 251,425" />
          <polygon points="340,406 364,405 352,425" />
          <polygon points="1080,390 1104,392 1091,412" />
          <polygon points="1180,394 1204,395 1191,415" />
          <polygon points="1280,396 1304,396 1292,416" />
        </g>

        {/* Bangladesh Campus Arch, Stage Truss & Cheering Crowd Silhouette */}
        <path
          d="M0 560 L0 492 Q70 486 120 494 L120 462 L152 462 L152 442 Q180 416 208 442 L208 462 L240 462 L240 494 Q340 482 460 498 Q560 478 650 496 L650 448 L674 448 L674 434 L770 434 L770 448 L794 448 L794 498 Q910 482 1020 500 Q1140 476 1240 492 L1240 456 Q1285 426 1330 456 L1330 492 Q1390 486 1440 494 L1440 560 Z"
          fill="url(#aboutHorizon)"
        />
        {/* Crowd Wave Accent Line */}
        <path
          d="M0 518 Q180 498 360 516 T720 510 T1080 518 T1440 508 L1440 560 L0 560 Z"
          className="fill-brand-700/12 dark:fill-blue-950/55"
        />
      </svg>

      {/* Soft Readability Scrim on Left for Guaranteed Text Contrast */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F8FAFF]/90 via-[#EFF6FF]/65 to-transparent dark:from-[#090D18]/88 dark:via-[#090D18]/55 dark:to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-22">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-blue-400/30 bg-white/80 dark:bg-white/10 backdrop-blur-md px-3.5 py-1 text-xs font-semibold text-brand-700 dark:text-blue-200 mb-5">
            <ShieldCheck className="size-3.5" aria-hidden />
            <span>About Ayojon · Bangladesh&apos;s Event Platform</span>
          </div>

          <h1 className="text-[clamp(2.1rem,1.3rem+2.8vw,3.5rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
            Built for Bangladesh&apos;s{" "}
            <span className="text-festive-gradient">
              campus fests, concerts &amp; managed events.
            </span>
          </h1>

          <p className="mt-5 max-w-[56ch] text-base sm:text-lg leading-relaxed text-ink-muted dark:text-blue-100/85 text-pretty">
            Ayojon unites event discovery, bKash &amp; Nagad ticketing, offline SHA-256 QR passes, and full-service physical production so student clubs, creators, and organizations can host seamlessly.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/events"
              className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold"
            >
              <span>Explore Events</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface/90 dark:bg-white/10 backdrop-blur-md px-5 py-2.5 text-sm font-semibold text-ink dark:text-white hover:border-brand-300 dark:hover:border-blue-400/50 transition-colors"
            >
              Host &amp; Managed Firm
            </Link>
            <Link
              href="/ai-event-assistant"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-600 dark:text-blue-200 dark:hover:text-white transition-colors"
            >
              <Sparkles className="size-4" aria-hidden />
              <span>AI Event Planner</span>
            </Link>
          </div>
        </div>

        {/* Compact 4-Pill Trust Strip */}
        <div className="mt-10 flex flex-wrap items-center gap-2.5">
          {TRUST_PILLS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 dark:border-blue-300/25 bg-white/85 dark:bg-[#090D18]/70 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-ink dark:text-blue-100 shadow-xs"
              >
                <Icon className="size-3.5 text-brand-600 dark:text-brand-300 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-blue-300/45" />
    </section>
  );
}
