import React, { useEffect, useState } from "react";
import { Download, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

export interface DiagramPreviewItem {
  src: string;
  caption: string;
}

export function toDiagramVariantSrc(src: string, bw: boolean): string {
  if (!src.startsWith("/present/diagrams/")) return src;
  const rest = src.slice("/present/diagrams/".length);
  const clean = rest.startsWith("bw/") ? rest.slice(3) : rest;
  return bw ? `/present/diagrams/bw/${clean}` : `/present/diagrams/${clean}`;
}

export interface DiagramLightboxProps {
  diagram: DiagramPreviewItem | null;
  onClose: () => void;
}

/**
 * Light-mode interactive zoom modal for inspecting SRS SVG diagrams cleanly.
 */
export function DiagramLightbox({ diagram, onClose }: DiagramLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [isBw, setIsBw] = useState(false);

  useEffect(() => {
    setZoom(1);
    setIsBw(Boolean(diagram?.src.includes("/present/diagrams/bw/")));
  }, [diagram]);

  useEffect(() => {
    if (!diagram || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))));
      } else if (e.key === "0") {
        e.preventDefault();
        setZoom(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [diagram, onClose]);

  if (!diagram) return null;

  const zoomPct = Math.round(zoom * 100);
  const activeSrc = toDiagramVariantSrc(diagram.src, isBw);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={diagram.caption}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-3 backdrop-blur-xs sm:p-6 print:hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-pop"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <ZoomIn className="size-4 shrink-0 text-brand-700" />
            <h3 className="truncate font-display text-sm font-bold text-ink sm:text-base">
              {diagram.caption}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center rounded-xl border border-line bg-white p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                disabled={zoom <= 0.75}
                aria-label="Zoom out diagram"
                className="rounded-lg p-1.5 text-ink transition hover:bg-brand-50 disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Reset zoom (0)"
                className="min-w-[46px] px-1.5 text-center font-mono text-[11px] font-bold text-ink hover:text-brand-700 cursor-pointer"
              >
                {zoomPct}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                disabled={zoom >= 2.5}
                aria-label="Zoom in diagram"
                className="rounded-lg p-1.5 text-ink transition hover:bg-brand-50 disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="size-3.5" />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom to 100%"
                  className="rounded-lg p-1.5 text-ink-muted transition hover:bg-brand-50 hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsBw((prev) => !prev)}
              aria-label="Toggle black and white diagram"
              aria-pressed={isBw}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
            >
              <span>{isBw ? "Color" : "B&W"}</span>
            </button>

            <a
              href={activeSrc}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50"
            >
              <Download className="size-3.5 text-brand-700" />
              <span className="hidden sm:inline">Download SVG</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close diagram preview"
              className="rounded-xl border border-line bg-white p-1.5 text-ink transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-canvas/50 p-4 sm:p-6">
          <img
            src={activeSrc}
            alt={diagram.caption}
            style={
              zoom > 1
                ? { width: `${zoomPct}%`, maxWidth: "none" }
                : { transform: `scale(${zoom})`, transformOrigin: "top center" }
            }
            className="mx-auto block h-auto max-h-[76vh] w-auto max-w-full rounded-lg bg-white object-contain shadow-2xs transition-all duration-150"
          />
        </div>
      </div>
    </div>
  );
}
