import React from "react";
import { cn } from "@/lib/ui/cn";

const SPOKES_12 = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const SPOKES_16 = [
  0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5,
  180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5,
];
const SPOKES_24 = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * 1. Compact Intricate Alpona Rosette (for pills & badges — pure monochrome/Sapphire).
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
      viewBox="0 0 64 64"
      fill="none"
    >
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="1.5 2.5" />
      <circle cx="32" cy="32" r="25" stroke="currentColor" strokeOpacity="0.7" strokeWidth="0.75" />
      <circle cx="32" cy="32" r="15" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.7" />
      <circle cx="32" cy="32" r="7.5" stroke="currentColor" strokeOpacity="0.85" strokeWidth="0.75" />
      {SPOKES_12.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 32 32)`}>
          <path
            d="M32 7 C34.5 13, 34.5 17, 32 23 C29.5 17, 29.5 13, 32 7 Z"
            stroke="currentColor"
            strokeOpacity="0.85"
            strokeWidth="0.7"
          />
          {variant !== 1 && (
            <path
              d="M32 23 L33.4 26.5 L32 30 L30.6 26.5 Z"
              stroke="currentColor"
              strokeOpacity="0.75"
              strokeWidth="0.6"
            />
          )}
          <circle cx="32" cy="4.2" r="0.85" fill="currentColor" fillOpacity="0.75" />
        </g>
      ))}
      <circle cx="32" cy="32" r="2.2" fill="currentColor" />
    </svg>
  );
}

export const AlponaMandala = AlponaRosette;

/**
 * 2. Jamdani Border Strip (long horizontal geometric diamond + floral vine strip).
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
 * 3. Jali Vertical Panel (compact, dense interlocking ogee & filigree rail).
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
        <pattern id={pid} width="36" height="54" patternUnits="userSpaceOnUse">
          <line x1="1.5" y1="0" x2="1.5" y2="54" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.7" />
          <line x1="34.5" y1="0" x2="34.5" y2="54" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.7" />
          {/* Interlocking ogee arch lattice */}
          <path
            d="M18 0 C28 9, 28 18, 18 27 C8 18, 8 9, 18 0 Z M18 27 C28 36, 28 45, 18 54 C8 45, 8 36, 18 27 Z"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="0.75"
            fill="none"
          />
          <path
            d="M0 13.5 C8 20, 8 34, 0 40.5 M36 13.5 C28 20, 28 34, 36 40.5"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="0.7"
            fill="none"
          />
          {/* Intricate inner floral core */}
          <circle cx="18" cy="27" r="8" stroke="currentColor" strokeOpacity="0.42" strokeWidth="0.65" strokeDasharray="1.5 2" fill="none" />
          <path
            d="M18 20 C20 24, 20 26, 18 27 C16 26, 16 24, 18 20 Z M18 34 C20 30, 20 28, 18 27 C16 28, 16 30, 18 34 Z M11 27 C15 25, 17 25, 18 27 C17 29, 15 29, 11 27 Z M25 27 C21 25, 19 25, 18 27 C19 29, 21 29, 25 27 Z"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="0.65"
            fill="none"
          />
          <circle cx="18" cy="13.5" r="1.4" fill="currentColor" fillOpacity="0.6" />
          <circle cx="18" cy="27" r="1.5" fill="currentColor" fillOpacity="0.75" />
          <circle cx="18" cy="40.5" r="1.4" fill="currentColor" fillOpacity="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pid})`} />
    </svg>
  );
}

/**
 * 4. Framing Alpona Stage (compact, intricate top-center half-mandala + twin bottom-corner mandalas).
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
      {/* Top-center intricate half-mandala */}
      <g transform="translate(600, 0)">
        <circle cx="0" cy="0" r="160" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="0.9" strokeDasharray="2.5 3.5" />
        <circle cx="0" cy="0" r="144" stroke="#60A5FA" strokeOpacity="0.35" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="112" stroke="#3B82F6" strokeOpacity="0.3" strokeWidth="0.85" />
        <circle cx="0" cy="0" r="80" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="0.8" strokeDasharray="2 2.5" />
        {SPOKES_24.filter((d) => d <= 180).map((deg) => (
          <g key={`top-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M80 0 L96 -5 L112 0 L96 5 Z"
              stroke="#3B82F6"
              strokeOpacity="0.38"
              strokeWidth="0.75"
            />
            <path
              d="M112 0 C124 -8, 134 -6, 144 0 C134 6, 124 8, 112 0 Z"
              stroke="#60A5FA"
              strokeOpacity="0.36"
              strokeWidth="0.75"
            />
            <circle cx="152" cy="0" r="1.4" fill="#60A5FA" fillOpacity="0.45" />
          </g>
        ))}
      </g>

      {/* Bottom-left & Bottom-right compact corner mandalas */}
      {[
        { cx: 0, cy: 560 },
        { cx: 1200, cy: 560 },
      ].map((pt, idx) => (
        <g key={idx} transform={`translate(${pt.cx}, ${pt.cy})`}>
          <circle cx="0" cy="0" r="136" stroke="#3B82F6" strokeOpacity="0.25" strokeWidth="0.9" strokeDasharray="2.5 3.5" />
          <circle cx="0" cy="0" r="116" stroke="#60A5FA" strokeOpacity="0.32" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="84" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="0.8" />
          {SPOKES_16.map((deg) => (
            <g key={`c-${idx}-${deg}`} transform={`rotate(${deg})`}>
              <path
                d="M52 0 C66 -6, 74 -5, 84 0 C74 5, 66 6, 52 0 Z"
                stroke="#60A5FA"
                strokeOpacity="0.32"
                strokeWidth="0.7"
              />
              <circle cx="126" cy="0" r="1.3" fill="#3B82F6" fillOpacity="0.4" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * 5. Royal Sunburst Medallion (intricate 16-ray monochrome + Sapphire medallion, compact & crisp).
 */
export function RoyalSunburstMedallion({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
      viewBox="0 0 120 120"
      fill="none"
    >
      <circle cx="60" cy="60" r="56" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.75" strokeDasharray="1.8 2.8" />
      <circle cx="60" cy="60" r="50" stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="39" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.75" />
      <circle cx="60" cy="60" r="24" stroke="currentColor" strokeOpacity="0.75" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="13" stroke="currentColor" strokeOpacity="0.75" strokeWidth="0.75" strokeDasharray="1.5 2" />

      {SPOKES_16.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 60 60)`}>
          {/* Outer pointed lotus petal */}
          <path
            d="M60 10 C63.2 18, 63.2 24, 60 36 C56.8 24, 56.8 18, 60 10 Z"
            stroke="currentColor"
            strokeOpacity="0.78"
            strokeWidth="0.7"
            fill="currentColor"
            fillOpacity="0.08"
          />
          {/* Inner sunburst diamond spoke */}
          <path
            d="M60 36 L62.2 42.5 L60 47 L57.8 42.5 Z"
            stroke="currentColor"
            strokeOpacity="0.8"
            strokeWidth="0.65"
          />
          <circle cx="60" cy="6.8" r="1.05" fill="currentColor" fillOpacity="0.65" />
        </g>
      ))}

      <circle cx="60" cy="60" r="6.5" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * 6. Folk Campus Blooms (compact, intricate corner blooms in pure Monochrome + Sapphire).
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
      {/* Top-right compact multi-ring bloom */}
      <g transform="translate(880, 14)">
        <circle cx="0" cy="0" r="154" stroke="#3B82F6" strokeOpacity="0.24" strokeWidth="0.9" strokeDasharray="2.5 3.5" />
        <circle cx="0" cy="0" r="134" stroke="#60A5FA" strokeOpacity="0.34" strokeWidth="0.95" />
        <circle cx="0" cy="0" r="102" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="68" stroke="#60A5FA" strokeOpacity="0.36" strokeWidth="0.85" />
        <circle cx="0" cy="0" r="38" stroke="#3B82F6" strokeOpacity="0.4" strokeWidth="0.8" strokeDasharray="2 2.5" />
        {SPOKES_24.map((deg) => (
          <g key={`tr-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M68 0 C82 -7, 92 -5, 102 0 C92 5, 82 7, 68 0 Z"
              stroke="#3B82F6"
              strokeOpacity="0.34"
              strokeWidth="0.75"
            />
            <path
              d="M102 0 L118 -4.5 L134 0 L118 4.5 Z"
              stroke="#60A5FA"
              strokeOpacity="0.32"
              strokeWidth="0.7"
            />
            <circle cx="144" cy="0" r="1.35" fill="#60A5FA" fillOpacity="0.45" />
          </g>
        ))}
      </g>

      {/* Bottom-left compact multi-ring bloom */}
      <g transform="translate(20, 406)">
        <circle cx="0" cy="0" r="138" stroke="#60A5FA" strokeOpacity="0.26" strokeWidth="0.9" strokeDasharray="2.5 3.5" />
        <circle cx="0" cy="0" r="116" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="82" stroke="#60A5FA" strokeOpacity="0.34" strokeWidth="0.85" />
        <circle cx="0" cy="0" r="48" stroke="#3B82F6" strokeOpacity="0.36" strokeWidth="0.8" />
        {SPOKES_16.map((deg) => (
          <g key={`bl-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M48 0 C62 -7, 72 -5, 82 0 C72 5, 62 7, 48 0 Z"
              stroke="#3B82F6"
              strokeOpacity="0.32"
              strokeWidth="0.75"
            />
            <circle cx="127" cy="0" r="1.3" fill="#3B82F6" fillOpacity="0.4" />
          </g>
        ))}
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
 * Compact repeating Bangla Alpona tile pattern.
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
        <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
          <circle
            cx="32"
            cy="32"
            r="22"
            stroke="#3B82F6"
            strokeOpacity="0.18"
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
          <circle cx="32" cy="32" r="10" stroke="#60A5FA" strokeOpacity="0.2" strokeWidth="0.7" />
          <path
            d="M32 10 C35 19, 35 24, 32 32 C29 24, 29 19, 32 10 Z M32 54 C35 45, 35 40, 32 32 C29 40, 29 45, 32 54 Z M10 32 C19 29, 24 29, 32 32 C24 35, 19 35, 10 32 Z M54 32 C45 29, 40 29, 32 32 C40 35, 45 35, 54 32 Z"
            stroke="#60A5FA"
            strokeOpacity="0.22"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>
      <rect width="800" height="420" fill={`url(#${patternId})`} />
    </svg>
  );
}
