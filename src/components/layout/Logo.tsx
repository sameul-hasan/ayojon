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
  xs: { box: "size-6", wordmark: "text-base" },
  sm: { box: "size-7", wordmark: "text-xl" },
  md: { box: "size-8", wordmark: "text-2xl" },
  lg: { box: "size-10", wordmark: "text-3xl" },
  xl: { box: "size-12", wordmark: "text-4xl" },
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
        "inline-flex items-center gap-2.5 transition-transform duration-200 group-hover:scale-[1.02] select-none",
        className
      )}
    >
      {/* Bespoke Notched Ticket-Arch "A" Emblem (Light + Dark theme native SVG) */}
      <svg
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={cn(s.box, "shrink-0", imageClassName)}
      >
        <path
          d="M7 4h22a3 3 0 0 1 3 3v7.2a3.8 3.8 0 0 0 0 7.6V29a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7.2a3.8 3.8 0 0 0 0-7.6V7a3 3 0 0 1 3-3Z"
          fill="var(--color-brand-600)"
        />
        <path
          d="M18 8.5 11.4 26.5h3.7l1.3-3.9h3.2l1.3 3.9h3.7L18 8.5Zm0 7.2 1.15 3.6h-2.3L18 15.7Z"
          fill="#ffffff"
        />
        <circle cx="26.5" cy="9.5" r="2.6" fill="var(--color-volt-400)" />
      </svg>

      {(variant === "full" || showText || subtitle) && (
        <span className="flex flex-col text-left leading-none">
          {(variant === "full" || showText) && (
            <span
              className={cn(
                "inline-flex items-baseline gap-0.5 font-display font-normal tracking-[-0.03em] text-ink",
                s.wordmark
              )}
            >
              <span>aayojon</span>
              <span
                aria-hidden="true"
                className="inline-block size-1.5 rounded-full bg-volt-400 mb-0.5"
              />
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
