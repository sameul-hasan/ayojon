import React from "react";
import Link from "@/components/ui/Link";
import { cn } from "@/lib/ui/cn";
import { useTheme } from "@/lib/theme";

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
  xs: { full: "h-7", icon: "size-7", wordmark: "text-base" },
  sm: { full: "h-8", icon: "size-8", wordmark: "text-xl" },
  md: { full: "h-10", icon: "size-9", wordmark: "text-2xl" },
  lg: { full: "h-12", icon: "size-11", wordmark: "text-3xl" },
  xl: { full: "h-14", icon: "size-13", wordmark: "text-4xl" },
};

export function Logo({
  className,
  imageClassName,
  size = "md",
  variant = "full",
  showText = false,
  subtitle,
  href = "/",
}: LogoProps) {
  const { theme } = useTheme();
  const s = SIZE_MAP[size];

  const isFull = variant === "full";
  const src = isFull
    ? theme === "dark"
      ? "/logo-dark.png"
      : "/logo.png"
    : theme === "dark"
      ? "/logo-icon.png"
      : "/logo-icon-light.png";

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 transition-transform duration-150 group-hover:scale-[1.02] select-none",
        className
      )}
    >
      <img
        src={src}
        alt="Ayojon"
        draggable={false}
        className={cn(
          isFull ? s.full : s.icon,
          "w-auto object-contain shrink-0",
          imageClassName
        )}
      />

      {/* Never render separate text name or tagline alongside the full logo */}
      {!isFull && showText && (
        <span
          className={cn(
            "font-sans font-bold tracking-[-0.03em] text-ink leading-none",
            s.wordmark
          )}
        >
          Ayojon
        </span>
      )}

      {!isFull && subtitle && (
        <span className="mt-0.5 text-[10px] font-bold tracking-wider text-brand-600 uppercase">
          {subtitle}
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
