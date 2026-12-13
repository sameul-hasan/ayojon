import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  FileText,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  X,
} from "lucide-react";
import { DiagramLightbox, DiagramPreviewItem } from "@/components/present/DiagramLightbox";
import { FINAL_SLIDES, FinalSlideRenderer } from "@/components/present/FinalDeckSlides";
import { PresentNavBar } from "@/components/present/PresentNavBar";
import { cn } from "@/lib/ui/cn";

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PresentFinalPage() {
  const [searchParams] = useSearchParams();
  const totalSlides = FINAL_SLIDES.length;
  const [currentIndex, setCurrentIndex] = useState(() => {
    const raw = Number(searchParams.get("slide") || "1");
    if (Number.isFinite(raw) && raw >= 1 && raw <= totalSlides) {
      return Math.floor(raw) - 1;
    }
    return 0;
  });
  const [direction, setDirection] = useState(1);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [laserEnabled, setLaserEnabled] = useState(false);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [zoomDiagram, setZoomDiagram] = useState<DiagramPreviewItem | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const slideAreaRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeSlide = FINAL_SLIDES[currentIndex] ?? FINAL_SLIDES[0];
  const nextSlide = currentIndex < totalSlides - 1 ? FINAL_SLIDES[currentIndex + 1] : null;
  const progressPct = Math.round(((currentIndex + 1) / totalSlides) * 100);

  // Respect incoming ?slide=N query parameter updates
  useEffect(() => {
    const rawSlide = Number(searchParams.get("slide") || "0");
    if (Number.isFinite(rawSlide) && rawSlide >= 1 && rawSlide <= totalSlides) {
      const targetIdx = Math.floor(rawSlide) - 1;
      setCurrentIndex((prev) => (prev === targetIdx ? prev : targetIdx));
    }
  }, [searchParams, totalSlides]);

  // Keep ?slide=N synced in the URL bar without triggering navigation flicker
  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextUrl = `${window.location.pathname}?slide=${currentIndex + 1}`;
    window.history.replaceState(null, "", nextUrl);
  }, [currentIndex]);

  // Live pacing timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Optional kiosk auto-advance (8s per slide)
  useEffect(() => {
    if (!autoPlay || isOverviewOpen || zoomDiagram) return;
    if (currentIndex >= totalSlides - 1) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => {
      setDirection(1);
      setCurrentIndex((prev) => Math.min(totalSlides - 1, prev + 1));
    }, 8000);
    return () => window.clearTimeout(id);
  }, [autoPlay, currentIndex, isOverviewOpen, totalSlides, zoomDiagram]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      setAutoPlay(false);
      if (clamped === currentIndex) return;
      setDirection(clamped > currentIndex ? 1 : -1);
      setCurrentIndex(clamped);
    },
    [currentIndex, totalSlides]
  );

  const goNext = useCallback(() => {
    setAutoPlay(false);
    if (currentIndex < totalSlides - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalSlides]);

  const goPrev = useCallback(() => {
    setAutoPlay(false);
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handlePrint = useCallback(() => {
    setAutoPlay(false);
    setLaserEnabled(false);
    if (typeof window !== "undefined") window.print();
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || zoomDiagram) return;

      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === "Escape") {
        if (isOverviewOpen) {
          e.preventDefault();
          setIsOverviewOpen(false);
          return;
        }
        if (laserEnabled) {
          e.preventDefault();
          setLaserEnabled(false);
          setLaserPos(null);
          return;
        }
        if (notesOpen) {
          e.preventDefault();
          setNotesOpen(false);
          return;
        }
      }

      if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        setIsOverviewOpen((prev) => !prev);
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
        return;
      }
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setNotesOpen((prev) => !prev);
        return;
      }
      if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        setLaserEnabled((prev) => {
          if (prev) setLaserPos(null);
          return !prev;
        });
        return;
      }
      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        setAutoPlay((prev) => !prev);
        return;
      }

      if (isOverviewOpen) return;

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === " ") {
        if (target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement) return;
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        goToSlide(Number(e.key) - 1);
      } else if (e.key === "0") {
        e.preventDefault();
        goToSlide(9);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    goNext,
    goPrev,
    goToSlide,
    isOverviewOpen,
    laserEnabled,
    notesOpen,
    toggleFullscreen,
    totalSlides,
    zoomDiagram,
  ]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta > 0) goNext();
    else goPrev();
  };

  const handleLaserMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!laserEnabled || !slideAreaRef.current) return;
    const rect = slideAreaRef.current.getBoundingClientRect();
    setLaserPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const slideVariants = {
    enter: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? 40 : -40, scale: 0.97 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? -40 : 40, scale: 0.97 },
  };

  return (
    <div ref={stageRef} className="present-stage-mesh min-h-screen text-ink print:min-h-0 print:bg-white">
      <div className="flex min-h-screen flex-col justify-between print:hidden">
        {!isFullscreen && (
          <PresentNavBar
            active="final"
            actions={
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setNotesOpen((v) => !v)}
                  title="Toggle speaker notes & pacing timer (N)"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                    notesOpen
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-line bg-canvas text-ink hover:border-brand-200 hover:bg-brand-50"
                  )}
                >
                  <FileText className="size-3.5 text-brand-700" />
                  <span className="hidden sm:inline">Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setLaserEnabled((prev) => {
                      if (prev) setLaserPos(null);
                      return !prev;
                    })
                  }
                  title="Toggle virtual laser pointer (L)"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                    laserEnabled
                      ? "border-[#ef4444] bg-[#fef2f2] text-[#dc2626]"
                      : "border-line bg-canvas text-ink hover:border-brand-200 hover:bg-brand-50"
                  )}
                >
                  <Crosshair className="size-3.5" />
                  <span className="hidden md:inline">Laser</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOverviewOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                  title="Open slide overview grid (G)"
                >
                  <LayoutGrid className="size-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                  title="Toggle distraction-free stage (F)"
                >
                  <Maximize2 className="size-3.5" />
                  <span className="hidden lg:inline">Stage</span>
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

        {/* Floating Minimal Controls in Fullscreen Stage Mode */}
        {isFullscreen && (
          <div className="fixed top-4 right-4 z-40 flex items-center gap-1.5 print:hidden">
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-card backdrop-blur-xs cursor-pointer",
                notesOpen
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-line bg-white/95 text-ink hover:bg-brand-50"
              )}
            >
              <FileText className="size-3.5" />
              <span>Notes</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setLaserEnabled((prev) => {
                  if (prev) setLaserPos(null);
                  return !prev;
                })
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-card backdrop-blur-xs cursor-pointer",
                laserEnabled
                  ? "border-[#ef4444] bg-[#fef2f2] text-[#dc2626]"
                  : "border-line bg-white/95 text-ink hover:bg-brand-50"
              )}
            >
              <Crosshair className="size-3.5" />
              <span>Laser</span>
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

        {/* Active 16:9 Light Slide Viewport + Flanking Stage Arrows */}
        <main
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col items-center justify-center px-3 py-2.5 sm:px-6 xl:px-14"
        >
          <div
            ref={slideAreaRef}
            onMouseMove={handleLaserMove}
            onMouseLeave={() => setLaserPos(null)}
            className={cn("relative w-full max-w-[1260px]", laserEnabled && "cursor-crosshair")}
          >
            {/* Flanking Edge Navigation Arrows on Wide Screens */}
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              aria-label="Previous slide"
              title="Previous slide (←)"
              className="hidden xl:flex size-10 items-center justify-center rounded-full border border-brand-200 bg-white/95 text-brand-700 shadow-card transition hover:bg-brand-600 hover:text-white disabled:opacity-30 xl:absolute xl:top-1/2 xl:-left-12 xl:z-30 xl:-translate-y-1/2 cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={currentIndex === totalSlides - 1}
              aria-label="Next slide"
              title="Next slide (→)"
              className="hidden xl:flex size-10 items-center justify-center rounded-full border border-brand-200 bg-white/95 text-brand-700 shadow-card transition hover:bg-brand-600 hover:text-white disabled:opacity-30 xl:absolute xl:top-1/2 xl:-right-12 xl:z-30 xl:-translate-y-1/2 cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeSlide.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={
                  shouldReduceMotion
                    ? { duration: 0.01 }
                    : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                }
                className="w-full"
              >
                <FinalSlideRenderer
                  index={currentIndex}
                  onZoomDiagram={setZoomDiagram}
                  onPrint={handlePrint}
                />
              </motion.div>
            </AnimatePresence>

            {/* Virtual Laser Pointer Overlay */}
            {laserEnabled && laserPos && (
              <div
                aria-hidden="true"
                style={{
                  transform: `translate(${laserPos.x - 7}px, ${laserPos.y - 7}px)`,
                }}
                className="pointer-events-none absolute top-0 left-0 z-40 size-3.5 rounded-full bg-[#ef4444] shadow-[0_0_12px_4px_rgba(239,68,68,0.65)] ring-2 ring-white/85"
              />
            )}
          </div>

          {/* Collapsible Speaker Notes & Pacing Timer Dock (N) */}
          {notesOpen && (
            <section className="mt-2.5 flex w-full max-w-[1260px] flex-col gap-3 rounded-2xl border border-brand-200 bg-white/95 px-5 py-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                    SPEAKER NOTES · SLIDE {activeSlide.number}
                  </span>
                  <span className="font-mono text-[10.5px] font-semibold text-ink-muted">
                    Target {activeSlide.paceLabel}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 text-xs leading-snug text-ink">
                  {activeSlide.speakerNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-t border-line pt-2.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
                <div className="flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5">
                  <Clock className="size-3.5 text-brand-700" />
                  <span className="font-mono text-xs font-bold text-ink">
                    {formatTimer(elapsedSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((v) => !v)}
                    aria-label={timerRunning ? "Pause timer" : "Start timer"}
                    className="rounded-lg bg-brand-600 p-1 text-white hover:bg-brand-700 cursor-pointer"
                  >
                    {timerRunning ? <Pause className="size-3" /> : <Play className="size-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setElapsedSec(0);
                    }}
                    aria-label="Reset timer"
                    className="rounded-lg p-1 text-ink-muted hover:bg-brand-50 hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                </div>

                {nextSlide && (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 cursor-pointer"
                  >
                    <span>Up Next: {nextSlide.number} · {nextSlide.shortTitle}</span>
                    <ChevronRight className="size-3.5" />
                  </button>
                )}
              </div>
            </section>
          )}
        </main>

        {/* Bottom Light Presenter HUD + Animated Progress Hairline */}
        <footer className="mx-auto w-full max-w-[1260px] px-4 pt-0.5 pb-3 sm:px-6 xl:px-0">
          <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-brand-100/80">
            <div
              className="bg-festive-ribbon h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                aria-label="Previous slide"
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs transition hover:border-brand-200 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="size-4" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex === totalSlides - 1}
                aria-label="Next slide"
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs transition hover:border-brand-200 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                disabled={currentIndex >= totalSlides - 1 && !autoPlay}
                title={autoPlay ? "Pause auto-advance (P)" : "Auto-advance slides every 8s (P)"}
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition disabled:opacity-40 cursor-pointer",
                  autoPlay
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-ink-muted hover:border-brand-200 hover:text-ink"
                )}
              >
                {autoPlay ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                <span className="hidden md:inline">{autoPlay ? "Playing" : "Auto"}</span>
              </button>

              <span className="ml-1 text-xs font-bold text-[#111827]">
                {activeSlide.number} · {activeSlide.shortTitle}
              </span>
            </div>

            <nav aria-label="Final presentation slide navigation" className="flex flex-wrap items-center gap-1">
              {FINAL_SLIDES.map((s, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Go to slide ${s.number}: ${s.shortTitle}`}
                    aria-current={isActive ? "step" : undefined}
                    title={`${s.number} · ${s.shortTitle}`}
                    className={cn(
                      "relative h-7 rounded-full px-2 font-mono text-[11px] font-bold transition cursor-pointer",
                      isActive
                        ? "text-white"
                        : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:border-brand-300 hover:text-[#111827]"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : "active-slide-pill"}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-full bg-brand-600 shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{s.number}</span>
                  </button>
                );
              })}
            </nav>

            <p className="hidden font-mono text-[10.5px] text-[#6B7280] lg:block">
              ← → · N Notes · L Laser · G Grid · F Stage
            </p>
          </div>
        </footer>
      </div>

      {/* Upgraded Light Slide Overview Modal (G) */}
      {isOverviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All Presentation Slides"
          className="fixed inset-0 z-50 flex flex-col bg-[#f4f0fa]/95 p-5 backdrop-blur-md sm:p-8 print:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <img src="/logo-icon.png" alt="Aayojon" className="size-7 object-contain" />
              <div>
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Lab Final Project Show — 10 Slides
                </h2>
                <p className="text-xs text-ink-muted">
                  Click any slide card to jump directly · Press Esc to close
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOverviewOpen(false)}
              aria-label="Close slide grid"
              className="rounded-xl border border-line bg-white p-2 text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="mx-auto mt-6 grid w-full max-w-5xl grid-cols-1 gap-3.5 overflow-y-auto pb-6 sm:grid-cols-2 lg:grid-cols-5">
            {FINAL_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    goToSlide(idx);
                    setIsOverviewOpen(false);
                  }}
                  className={cn(
                    "group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left shadow-2xs transition cursor-pointer",
                    isActive
                      ? "border-brand-600 ring-2 ring-brand-200"
                      : "border-line hover:border-brand-300 hover:shadow-card"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-brand-600 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white">
                        {slide.number}
                      </span>
                      <span className="font-mono text-[9.5px] font-semibold text-ink-muted">
                        {slide.paceLabel}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-sm font-bold text-ink group-hover:text-brand-700">
                      {slide.shortTitle}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-snug text-ink-muted">
                      {slide.summary}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-line/70 pt-2 font-mono text-[9.5px] font-semibold text-brand-700/80 uppercase">
                    {slide.sectionTag}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <DiagramLightbox diagram={zoomDiagram} onClose={() => setZoomDiagram(null)} />

      {/* Print-Only Complete 10-Slide Deck */}
      <div className="present-print-deck hidden print:block">
        {FINAL_SLIDES.map((s, idx) => (
          <div key={s.id} className="present-print-slide">
            <FinalSlideRenderer index={idx} isPrint />
          </div>
        ))}
      </div>
    </div>
  );
}
