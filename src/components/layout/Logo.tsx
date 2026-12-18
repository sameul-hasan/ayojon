import React from "react";
import Link from "@/components/ui/Link";
import { cn } from "@/lib/ui/cn";

export interface LogoProps {
  className?: string;
  imageClassName?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "full" | "icon";
  showText?: boolean;
  subtitle?: string;
  href?: string;
}

const SIZE_MAP = {
  xs: { box: "size-7", wordmark: "text-base", burst: "w-3.5 h-2.5 -top-1.5 right-3" },
  sm: { box: "size-8", wordmark: "text-xl", burst: "w-4 h-3 -top-2 right-3.5" },
  md: { box: "size-9", wordmark: "text-2xl", burst: "w-5 h-3.5 -top-2.5 right-4" },
  lg: { box: "size-11", wordmark: "text-3xl", burst: "w-6 h-4 -top-3 right-5" },
  xl: { box: "size-13", wordmark: "text-4xl", burst: "w-7 h-4.5 -top-3.5 right-6" },
};

export function Logo({
  className,
  imageClassName,
  size = "md",
  variant = "full",
  showText = true,
  subtitle,
  href = "/",
}: LogoProps) {
  const s = SIZE_MAP[size];

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-2 transition-transform duration-200 group-hover:scale-[1.02] select-none",
        className
      )}
    >
      {/* Redesigned A-Monogram SVG preserving original Aayojon DNA (A arch + calendar + swoosh + 4-point star) */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={cn(s.box, "shrink-0", imageClassName)}
      >
        {/* Left & Arch Curved Ribbon of "A" */}
        <path
          d="M9.5 39.5c-1.8 0-2.9-1.8-2-3.4L18.4 13.6c1.5-3 5.7-3 7.2 0l10.9 22.5c.9 1.6-.2 3.4-2 3.4h-4.3c-1.2 0-2.3-.7-2.8-1.8L22 26.2l-5.4 11.5c-.5 1.1-1.6 1.8-2.8 1.8H9.5Z"
          fill="var(--color-brand-600)"
        />
        {/* Subtle Highlight Facet on Right Leg */}
        <path
          d="M22 12.2c1.4-.5 3 .2 3.6 1.4l10.9 22.5c.9 1.6-.2 3.4-2 3.4h-4.3c-1.2 0-2.3-.7-2.8-1.8L22 26.2V12.2Z"
          fill="var(--color-brand-500)"
          opacity="0.45"
        />

        {/* Minimalist Calendar Glyph inside the "A" arch */}
        <rect x="17.5" y="23" width="9" height="8.5" rx="1.8" fill="var(--color-surface)" stroke="var(--color-brand-600)" strokeWidth="1.2" />
        <path d="M19.8 21.8v2M24.2 21.8v2" stroke="var(--color-ink)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="20.2" cy="26.5" r="0.8" fill="var(--color-brand-600)" />
        <circle cx="22.1" cy="26.5" r="0.8" fill="var(--color-brand-600)" />
        <circle cx="23.9" cy="26.5" r="0.8" fill="var(--color-brand-600)" />
        <circle cx="20.2" cy="28.8" r="0.8" fill="var(--color-volt-400)" />
        <circle cx="22.1" cy="28.8" r="0.8" fill="var(--color-brand-600)" />

        {/* Sweeping Orbital Swoosh across the "A" */}
        <path
          d="M5.5 31.8C10.5 37 26.5 33 35.8 18.8c1.4-2.1 1-4.5-1.5-5.6 3.7.4 5.5 3.8 3.6 7.4C30.4 34.4 10.6 40.2 4.6 34.4c-1.2-1.1-.8-2.9.9-2.6Z"
          fill="var(--color-volt-400)"
        />

        {/* 4-Point Celebration Star top-right */}
        <path
          d="M36.5 4.5 37.8 8l3.5 1.3-3.5 1.3-1.3 3.5-1.3-3.5L31.7 9.3 35.2 8l1.3-3.5Z"
          fill="var(--color-volt-400)"
        />
      </svg>

      {(variant === "full" || showText || subtitle) && (
        <span className="flex flex-col text-left leading-none">
          {(variant === "full" || showText) && (
            <span
              className={cn(
                "relative inline-flex items-baseline font-display font-normal tracking-[-0.03em] text-ink",
                s.wordmark
              )}
            >
              <span>ayojon</span>
              {/* 3-Petal Festive Burst above the "j" */}
              <svg
                viewBox="0 0 28 18"
                fill="none"
                aria-hidden="true"
                className={cn("pointer-events-none absolute", s.burst)}
              >
                <path d="M9.5 15.5 3.5 8.5c-1-1.2.4-3 1.9-2.2l5.6 6.8c.5.7.1 1.7-.7 2-.3.2-.6.1-.8-.1Z" fill="var(--color-coral)" />
                <path d="M14.2 14.2V4.5c0-1.4 2-1.8 2.6-.5l1.2 9.8c.1.9-.6 1.7-1.5 1.7-1.1 0-2.3-.4-2.3-1.3Z" fill="var(--color-volt-400)" />
                <path d="M18.8 15.5 24.5 8c1-1.3-.5-3-1.9-2.1l-5.3 7.2c-.5.7-.1 1.7.7 2 .3.2.6.1.8-.1Z" fill="var(--color-brand-500)" />
              </svg>
            </span>
          )}
          {subtitle && (
            <span className="mt-0.5 text-[10px] font-bold tracking-wider text-brand-600 uppercase">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="group inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}

export default Logo;
