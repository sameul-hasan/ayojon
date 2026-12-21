import React from "react";
import { cn } from "@/lib/ui/cn";

/**
 * 8-petal Bangla Alpona (আল্পনা) lotus/mandala motif matching the active Navbar pill.
 */
export function AlponaMandala({ className }: { className?: string }) {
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
        r="18"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeDasharray="2.5 3"
      />
      <circle cx="24" cy="24" r="10" stroke="currentColor" strokeWidth="1" />
      <path
        d="M24 6 C27 13, 27 17, 24 24 C21 17, 21 13, 24 6 Z M24 42 C27 35, 27 31, 24 24 C21 31, 21 35, 24 42 Z M6 24 C13 21, 17 21, 24 24 C17 27, 13 27, 6 24 Z M42 24 C35 21, 31 21, 24 24 C31 27, 35 27, 42 24 Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M11.3 11.3 C17.5 14.5, 20.5 17.5, 24 24 C17.5 20.5, 14.5 17.5, 11.3 11.3 Z M36.7 36.7 C30.5 33.5, 27.5 30.5, 24 24 C30.5 27.5, 33.5 30.5, 36.7 36.7 Z M36.7 11.3 C33.5 17.5, 30.5 20.5, 24 24 C27.5 17.5, 30.5 14.5, 36.7 11.3 Z M11.3 36.7 C14.5 30.5, 17.5 27.5, 24 24 C20.5 30.5, 17.5 33.5, 11.3 36.7 Z"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="0.85"
      />
      <circle cx="24" cy="24" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * Horizontal Bangla Alpona crest divider (◇ ✦ ◇) for section breaks and footer.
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
          <path
            d="M84 0 L84 8 M0 84 L8 84 M42 4 L44 8 L42 12 L40 8 Z"
            fill="#3B82F6"
            fillOpacity="0.16"
          />
        </pattern>
        <linearGradient id={`${patternId}-arc`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      <rect width="800" height="420" fill={`url(#${patternId})`} />

      {/* Celebratory campus bunting arc */}
      <path
        d="M360 -12 C 475 78, 635 96, 815 24"
        stroke={`url(#${patternId}-arc)`}
        strokeWidth="1.6"
      />
      <path d="M445 34 L455 50 L465 39 Z" fill="#60A5FA" fillOpacity="0.45" />
      <path d="M535 58 L545 74 L556 59 Z" fill="#3B82F6" fillOpacity="0.55" />
      <path d="M635 61 L645 77 L656 60 Z" fill="#1E40AF" fillOpacity="0.48" />
      <path d="M735 45 L745 61 L755 43 Z" fill="#60A5FA" fillOpacity="0.52" />

      {/* Signature 4-point sparkles */}
      <path
        d="M688 158 L692 170 L704 174 L692 178 L688 190 L684 178 L672 174 L684 170 Z"
        fill="#3B82F6"
        fillOpacity="0.42"
      />
      <path
        d="M578 274 L581 283 L590 286 L581 289 L578 298 L575 289 L566 286 L575 283 Z"
        fill="#60A5FA"
        fillOpacity="0.48"
      />
    </svg>
  );
}
