import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { CheckCircle2, QrCode, Sparkles, Ticket } from "lucide-react";

/**
 * Interactive 3D mouse-parallax glass showcase for Slide 01.
 * Three layered translucent glass planes float over a soft pastel halo.
 */
export function Hero3DShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const backShiftX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const backShiftY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const frontShiftX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const frontShiftY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      className="relative flex min-h-[340px] w-full items-center justify-center py-3 select-none"
    >
      {/* Pastel Ambient Orb Halo */}
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute top-2 right-6 size-60 rounded-full bg-gradient-to-br from-brand-300/45 via-[#ec4899]/25 to-[#ff8c1a]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-float-delayed pointer-events-none absolute bottom-2 left-4 size-52 rounded-full bg-gradient-to-tr from-[#6d28d9]/25 via-brand-200/35 to-transparent blur-2xl"
      />

      {/* 3D Tilting Stage */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="relative h-[310px] w-full max-w-[520px]"
      >
        {/* Back 3D Glass Plane: AI Planner & RFQ */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: backShiftX, y: backShiftY }}
          className="glass-card absolute top-0 right-1 z-10 w-[270px] rounded-2xl p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700">
              <Sparkles className="size-4" />
              Live AI Planner
            </span>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-brand-700">
              1-Click RFQ
            </span>
          </div>
          <div className="mt-3.5 space-y-2.5">
            {[
              { label: "Venue Match", pct: "88%" },
              { label: "BDT Budget Split", pct: "72%" },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-[11px] font-semibold text-[#554b66]">
                  <span>{bar.label}</span>
                  <span className="font-mono font-bold text-brand-700">{bar.pct}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-brand-100">
                  <div
                    className="bg-festive-ribbon h-full rounded-full"
                    style={{ width: bar.pct }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Middle 3D Glass Plane: Event Marketplace */}
        <div className="glass-surface absolute top-14 left-1 z-20 w-[325px] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs">
                <Ticket className="size-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-ink">Dhaka Tech Summit</p>
                <p className="text-xs text-[#554b66]">Unified Marketplace</p>
              </div>
            </div>
            <span className="rounded-full bg-[#fff5eb] px-3 py-1 font-mono text-xs font-bold text-[#c2410c]">
              ৳850
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF]/95 p-3 text-center">
            <div>
              <p className="font-display text-base font-extrabold text-brand-700">5</p>
              <p className="text-[10.5px] font-semibold text-[#554b66]">Portals</p>
            </div>
            <div className="border-x border-[#EFEAF7]">
              <p className="font-display text-base font-extrabold text-[#be185d]">Live</p>
              <p className="text-[10.5px] font-semibold text-[#554b66]">Seats</p>
            </div>
            <div>
              <p className="font-display text-base font-extrabold text-[#0b6b3a]">Instant</p>
              <p className="text-[10.5px] font-semibold text-[#554b66]">QR Pass</p>
            </div>
          </div>
        </div>

        {/* Front Floating 3D Glass Plane: Atomic QR Gate Pass */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: frontShiftX, y: frontShiftY }}
          className="glass-surface absolute right-0 bottom-0 z-30 w-[265px] rounded-2xl p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
              <QrCode className="size-4 text-brand-700" />
              Gate Pass
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f8ee] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0b6b3a]">
              <CheckCircle2 className="size-3" />
              0% DUPLICATE
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3.5">
            {/* Minimalist QR Matrix + Animated Scan Beam */}
            <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-200 bg-white p-1.5">
              <svg viewBox="0 0 24 24" className="size-full text-ink" aria-hidden="true">
                <rect x="2" y="2" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="3.5" y="3.5" width="4" height="4" rx="0.5" fill="white" />
                <rect x="15" y="2" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="16.5" y="3.5" width="4" height="4" rx="0.5" fill="white" />
                <rect x="2" y="15" width="7" height="7" rx="1" fill="currentColor" />
                <rect x="3.5" y="16.5" width="4" height="4" rx="0.5" fill="white" />
                <rect x="11" y="11" width="3" height="3" fill="#6d28d9" />
                <rect x="15" y="15" width="3" height="3" fill="currentColor" />
                <rect x="19" y="15" width="3" height="3" fill="#ec4899" />
                <rect x="15" y="19" width="7" height="3" fill="currentColor" />
              </svg>
              <div
                aria-hidden="true"
                className="animate-scan-beam bg-festive-ribbon absolute inset-x-1 top-1 h-[2.5px] rounded-full shadow-[0_0_8px_rgba(109,40,217,0.75)]"
              />
            </div>

            <div className="min-w-0 flex-1 text-xs">
              <p className="font-mono font-bold text-brand-700">AYO-8492-PASS</p>
              <p className="mt-0.5 text-[11px] text-[#554b66]">Single-scan atomic lock</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
