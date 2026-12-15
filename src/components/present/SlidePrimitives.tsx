import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ZoomIn } from "lucide-react";
import { DiagramPreviewItem, toDiagramVariantSrc } from "@/components/present/DiagramLightbox";
import { FINAL_SLIDES, FinalSlideMeta } from "@/components/present/deckData";
import { cn } from "@/lib/ui/cn";

export function CountUp({
  to,
  suffix = "",
  animate,
  duration = 1.0,
}: {
  to: number;
  suffix?: string;
  animate: boolean;
  duration?: number;
}) {
  const [val, setVal] = useState(animate ? 0 : to);

  useEffect(() => {
    if (!animate) {
      setVal(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      setVal(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration, animate]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

export function Reveal({
  i = 0,
  animate,
  hover = false,
  className,
  onMouseEnter,
  onMouseLeave,
  children,
}: {
  i?: number;
  animate: boolean;
  hover?: boolean;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  children: React.ReactNode;
}) {
  if (!animate) {
    return (
      <div className={className} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay: 0.045 * i, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover ? { y: -4, scale: 1.01, transition: { type: "spring", stiffness: 360, damping: 24 } } : undefined}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </motion.div>
  );
}

export function HighlightSweep({
  animate,
  children,
}: {
  animate: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-block px-1">
      <motion.span
        aria-hidden="true"
        initial={animate ? { scaleX: 0 } : false}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 0 }}
        className="absolute inset-x-0 bottom-0.5 -z-10 h-[42%] rounded-md bg-gradient-to-r from-brand-200/70 via-[#ec4899]/20 to-[#ff8c1a]/25"
      />
      <span className="relative z-10 text-brand-700">{children}</span>
    </span>
  );
}

export function GlassTiltCard({
  animate,
  i = 0,
  className,
  onMouseEnter,
  onMouseLeave,
  onClick,
  children,
}: {
  animate: boolean;
  i?: number;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 24 });
  const sy = useSpring(my, { stiffness: 260, damping: 24 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4, 4]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!animate || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
    onMouseLeave?.();
  };

  return (
    <motion.div
      ref={cardRef}
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay: 0.045 * i, ease: [0.22, 1, 0.36, 1] }}
      style={animate ? { perspective: 800, rotateX, rotateY } : undefined}
      whileHover={animate ? { y: -4 } : undefined}
      onMouseMove={handleMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={cn("glass-card rounded-2xl transition-colors", className)}
    >
      {children}
    </motion.div>
  );
}

export function SlideFrame({
  meta,
  isPrint = false,
  children,
}: {
  meta: FinalSlideMeta;
  isPrint?: boolean;
  children: React.ReactNode;
}) {
  const slideIdx = FINAL_SLIDES.findIndex((s) => s.id === meta.id);
  return (
    <section
      aria-label={`Slide ${meta.number}: ${meta.shortTitle}`}
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-3xl bg-slide-dotgrid text-ink",
        isPrint
          ? "h-[720px] rounded-none border-none bg-white shadow-none"
          : "glass-surface min-h-[600px] xl:aspect-[16/9]"
      )}
    >
      {!isPrint && (
        <>
          <div
            aria-hidden="true"
            className="animate-float-slow pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-200/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-float-delayed pointer-events-none absolute -bottom-24 -left-24 size-64 rounded-full bg-[#ec4899]/15 blur-3xl"
          />
        </>
      )}

      <div className="bg-festive-ribbon animate-ribbon-sheen relative z-10 h-[3px] w-full shrink-0" />

      <header className="relative z-10 flex items-center justify-between gap-4 border-b border-[#EFEAF7]/90 bg-white/65 px-6 py-3 backdrop-blur-md sm:px-9">
        <img src="/logo.png" alt="Aayojon" className="h-7 w-auto object-contain" />
        <span className="font-mono text-xs font-bold tracking-wider text-brand-700">
          {meta.number} / 10 · {meta.sectionTag}
        </span>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-between px-6 py-4 sm:px-9 sm:py-5">
        {children}
      </div>

      <footer className="relative z-10 flex items-center gap-1.5 px-6 pb-3 sm:px-9" aria-hidden="true">
        {FINAL_SLIDES.map((s, i) => (
          <span
            key={s.id}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              i < slideIdx
                ? "bg-brand-300"
                : i === slideIdx
                  ? "bg-brand-600"
                  : "bg-brand-100"
            )}
          />
        ))}
      </footer>
    </section>
  );
}

export function SlideHeading({
  title,
  subtitle,
  eyebrow,
  right,
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#EFEAF7] pb-3">
      <div>
        {eyebrow && (
          <p className="mb-1 font-mono text-xs font-extrabold tracking-[0.18em] text-brand-600 uppercase">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-[36px]">
          {title}
        </h2>
        <p className="mt-1 text-base text-[#3d3352] sm:text-[17px]">{subtitle}</p>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function DiagramCard({
  src,
  caption,
  badge,
  onZoom,
  compact = false,
  bw = false,
}: {
  src: string;
  caption: string;
  badge?: string;
  onZoom?: (item: DiagramPreviewItem) => void;
  compact?: boolean;
  bw?: boolean;
}) {
  const displaySrc = toDiagramVariantSrc(src, Boolean(bw));
  return (
    <button
      type="button"
      onClick={() => onZoom?.({ src: displaySrc, caption })}
      className={cn(
        "group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#EFEAF7] bg-white text-left transition hover:border-brand-300 hover:shadow-card",
        onZoom ? "cursor-zoom-in" : "cursor-default"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#EFEAF7] bg-[#FBF8FF] px-4 py-2.5">
        <span className="truncate text-sm font-extrabold text-ink">{caption}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
          <ZoomIn className="size-3.5" />
          {badge || "Zoom"}
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center bg-white p-3">
        <img
          src={displaySrc}
          alt={caption}
          className={cn(
            "h-auto w-full rounded-lg bg-white object-contain",
            compact ? "max-h-[210px]" : "max-h-[450px]"
          )}
        />
      </div>
    </button>
  );
}
