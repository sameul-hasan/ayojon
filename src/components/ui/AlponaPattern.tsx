import React from "react";
import { cn } from "@/lib/ui/cn";

/**
 * 1. Compact Alpona Rosette (for circular pills, filter tabs, and badges — Image 6).
 */
export function AlponaRosette({
  className,
  variant = 0,
}: {
  className?: string;
  variant?: 0 | 1 | 2 | 3;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 48 48"
      fill="none"
    >
      <circle
        cx="24"
        cy="24"
        r="19"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeDasharray={variant % 2 === 0 ? "2.5 3" : "4 2.5"}
      />
      <circle cx="24" cy="24" r="10.5" stroke="currentColor" strokeWidth="1" />
      <path
        d="M24 5 C27.5 13, 27.5 17, 24 24 C20.5 17, 20.5 13, 24 5 Z M24 43 C27.5 35, 27.5 31, 24 24 C20.5 31, 20.5 35, 24 43 Z M5 24 C13 20.5, 17 20.5, 24 24 C17 27.5, 13 27.5, 5 24 Z M43 24 C35 20.5, 31 20.5, 24 24 C31 27.5, 35 27.5, 43 24 Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      {variant !== 1 && (
        <path
          d="M10.5 10.5 C17 14, 20.5 17, 24 24 C17 20.5, 14 17, 10.5 10.5 Z M37.5 37.5 C31 34, 27.5 31, 24 24 C31 27.5, 34 31, 37.5 37.5 Z M37.5 10.5 C34 17, 31 20.5, 24 24 C27.5 17, 31 14, 37.5 10.5 Z M10.5 37.5 C14 31, 17 27.5, 24 24 C20.5 31, 17 34, 10.5 37.5 Z"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="0.85"
        />
      )}
      <circle cx="24" cy="24" r="2.2" fill="currentColor" />
    </svg>
  );
}

export const AlponaMandala = AlponaRosette;

/**
 * 2. Jamdani Border Strip (long horizontal geometric diamond + floral vine strip — Image 1).
 */
export function JamdaniBorderStrip({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  const pid = `jamdani-${uid}`;
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none block h-4 w-full select-none", className)}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={pid} width="64" height="16" patternUnits="userSpaceOnUse">
          <line x1="0" y1="1.5" x2="64" y2="1.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="0" y1="14.5" x2="64" y2="14.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          <path
            d="M0 8 L8 3 L16 8 L8 13 Z M16 8 L24 3 L32 8 L24 13 Z M32 8 L40 3 L48 8 L40 13 Z M48 8 L56 3 L64 8 L56 13 Z"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="0.9"
            fill="none"
          />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" fillOpacity="0.65" />
          <circle cx="24" cy="8" r="1.4" fill="currentColor" fillOpacity="0.65" />
          <circle cx="40" cy="8" r="1.4" fill="currentColor" fillOpacity="0.65" />
          <circle cx="56" cy="8" r="1.4" fill="currentColor" fillOpacity="0.65" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pid})`} />
    </svg>
  );
}

/**
 * 3. Jali Vertical Panel (tall vertical ornate floral/vine rail — Image 2).
 */
export function JaliVerticalPanel({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  const pid = `jali-${uid}`;
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={pid} width="44" height="72" patternUnits="userSpaceOnUse">
          <rect x="2" y="0" width="40" height="72" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.8" fill="none" />
          <path
            d="M22 6 C28 16, 28 24, 22 36 C16 24, 16 16, 22 6 Z M22 66 C28 56, 28 48, 22 36 C16 48, 16 56, 22 66 Z M6 36 C13 30, 17 30, 22 36 C17 42, 13 42, 6 36 Z M38 36 C31 30, 27 30, 22 36 C27 42, 31 42, 38 36 Z"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            fill="none"
          />
          <circle cx="22" cy="36" r="11" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.8" strokeDasharray="2 3" fill="none" />
          <circle cx="22" cy="36" r="2.2" fill="currentColor" fillOpacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pid})`} />
    </svg>
  );
}

/**
 * 4. Framing Alpona Stage (top-center half-mandala + twin bottom-corner mandalas — Image 3).
 */
export function FramingAlponaStage({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 1200 560"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Top-center half-mandala */}
      <g transform="translate(600, 0)">
        <circle cx="0" cy="0" r="185" stroke="#3B82F6" strokeOpacity="0.26" strokeWidth="1.2" strokeDasharray="5 5" />
        <circle cx="0" cy="0" r="142" stroke="#60A5FA" strokeOpacity="0.32" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="98" stroke="#3B82F6" strokeOpacity="0.24" strokeWidth="1" />
        <path
          d="M-142 0 L-120 26 L-98 0 L-72 34 L-48 0 L-22 36 L0 0 L22 36 L48 0 L72 34 L98 0 L120 26 L142 0"
          stroke="#60A5FA"
          strokeOpacity="0.34"
          strokeWidth="1.1"
        />
      </g>
      {/* Bottom-left corner mandala */}
      <g transform="translate(0, 560)">
        <circle cx="0" cy="0" r="155" stroke="#3B82F6" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="4 5" />
        <circle cx="0" cy="0" r="110" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="1.1" />
      </g>
      {/* Bottom-right corner mandala */}
      <g transform="translate(1200, 560)">
        <circle cx="0" cy="0" r="155" stroke="#3B82F6" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="4 5" />
        <circle cx="0" cy="0" r="110" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/**
 * 5. Royal Sunburst Medallion (intricate concentric sunburst for square/round focal spaces — Image 4).
 */
export function RoyalSunburstMedallion({
  className,
  goldAccent = false,
}: {
  className?: string;
  goldAccent?: boolean;
}) {
  const accent = goldAccent ? "#F59E0B" : "#60A5FA";
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 120 120"
      fill="none"
    >
      <circle cx="60" cy="60" r="52" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 4" />
      <circle cx="60" cy="60" r="40" stroke={accent} strokeOpacity="0.7" strokeWidth="1.1" />
      <circle cx="60" cy="60" r="24" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M60 6 L64 20 L60 28 L56 20 Z M60 114 L64 100 L60 92 L56 100 Z M6 60 L20 64 L28 60 L20 56 Z M114 60 L100 64 L92 60 L100 56 Z M22 22 L33 29 L38 38 L29 33 Z M98 98 L87 91 L82 82 L91 87 Z M98 22 L91 33 L82 38 L87 29 Z M22 98 L29 87 L38 82 L33 91 Z"
        stroke={accent}
        strokeOpacity="0.75"
        strokeWidth="1"
        fill={accent}
        fillOpacity="0.16"
      />
      <circle cx="60" cy="60" r="6" stroke={accent} strokeWidth="1.2" />
      <circle cx="60" cy="60" r="2.2" fill={accent} />
    </svg>
  );
}

/**
 * 6. Folk Campus Blooms (bold scalloped corner blooms in Sapphire + subtle Festival Gold — Image 5).
 */
export function FolkCampusBlooms({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 900 420"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Top-right scalloped folk bloom */}
      <g transform="translate(880, 10)">
        <circle cx="0" cy="0" r="190" stroke="#3B82F6" strokeOpacity="0.22" strokeWidth="1.4" strokeDasharray="6 6" />
        <circle cx="0" cy="0" r="150" stroke="#60A5FA" strokeOpacity="0.32" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="108" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="68" stroke="#3B82F6" strokeOpacity="0.35" strokeWidth="1.2" />
        <path
          d="M-150 0 C-142 -28, -124 -42, -108 -34 M-130 75 C-112 52, -92 48, -76 62 M-75 130 C-52 112, -48 92, -62 76 M0 150 C-28 142, -42 124, -34 108"
          stroke="#F59E0B"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
      </g>
      {/* Bottom-left scalloped folk bloom */}
      <g transform="translate(20, 410)">
        <circle cx="0" cy="0" r="170" stroke="#60A5FA" strokeOpacity="0.24" strokeWidth="1.4" strokeDasharray="5 6" />
        <circle cx="0" cy="0" r="126" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="82" stroke="#F59E0B" strokeOpacity="0.32" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/**
 * Horizontal Bangla Alpona crest divider (◇ ✦ ◇).
 */
export function AlponaDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none flex select-none items-center gap-3", className)}
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-brand-500/30 to-brand-500/60" />
      <div className="flex items-center gap-1.5 text-brand-600/75 dark:text-[#60A5FA]/80">
        <span className="text-[10px] leading-none">◇</span>
        <span className="text-xs leading-none">✦</span>
        <span className="text-[10px] leading-none">◇</span>
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-brand-500/30 to-brand-500/60" />
    </div>
  );
}

/**
 * Pattern-based Bangla festival & campus graphic combining repeating Alpona lotus tiles,
 * festive bunting curves, and 4-point sparkles in MagicPath Sapphire.
 */
export function CampusAlponaPattern({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  const patternId = `campus-alpona-${uid}`;

  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 800 420"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={patternId} width="84" height="84" patternUnits="userSpaceOnUse">
          <circle
            cx="42"
            cy="42"
            r="24"
            stroke="#3B82F6"
            strokeOpacity="0.16"
            strokeWidth="0.9"
            strokeDasharray="3 4"
          />
          <path
            d="M42 18 C46 28, 46 34, 42 42 C38 34, 38 28, 42 18 Z M42 66 C46 56, 46 50, 42 42 C38 50, 38 56, 42 66 Z M18 42 C28 38, 34 38, 42 42 C34 46, 28 46, 18 42 Z M66 42 C56 38, 50 38, 42 42 C50 46, 56 46, 66 42 Z"
            stroke="#60A5FA"
            strokeOpacity="0.18"
            strokeWidth="0.85"
          />
        </pattern>
      </defs>
      <rect width="800" height="420" fill={`url(#${patternId})`} />
    </svg>
  );
}
