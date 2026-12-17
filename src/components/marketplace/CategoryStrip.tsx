import React from "react";
import { Link } from "@/components/ui/Link";
import {
  Sparkles,
  Cpu,
  GraduationCap,
  Music,
  Mic2,
  PartyPopper,
  Briefcase,
  HeartPulse,
  Compass,
} from "lucide-react";
import type { PublicCategory } from "@/lib/public-events-shared";
import { cn } from "@/lib/ui/cn";

function pickCategoryIcon(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("tech") || s.includes("ai") || s.includes("workshop")) return Cpu;
  if (s.includes("university") || s.includes("campus") || s.includes("club")) return GraduationCap;
  if (s.includes("music") || s.includes("concert")) return Music;
  if (s.includes("conference") || s.includes("summit") || s.includes("talk")) return Mic2;
  if (s.includes("cultural") || s.includes("fest") || s.includes("arts")) return PartyPopper;
  if (s.includes("business") || s.includes("startup") || s.includes("career")) return Briefcase;
  if (s.includes("sport") || s.includes("wellness") || s.includes("run")) return HeartPulse;
  return Compass;
}

export function CategoryStrip({
  categories,
  activeSlug,
  buildHref,
}: {
  categories: PublicCategory[];
  activeSlug?: string;
  buildHref?: (slug?: string) => string;
}) {
  const hrefFor = buildHref || ((slug?: string) => (slug ? `/events?category=${encodeURIComponent(slug)}` : "/events"));

  return (
    <nav
      aria-label="Browse event categories"
      className="relative border-b border-line bg-surface/80 backdrop-blur-xs"
    >
      <div className="mx-auto flex max-w-7xl items-center lg:justify-between gap-1 overflow-x-auto px-4 py-1 sm:px-6 lg:px-8 overscroll-x-contain no-scrollbar">
        <Link
          to={hrefFor(undefined)}
          className={cn(
            "group relative flex shrink-0 flex-col items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap",
            !activeSlug
              ? "text-brand-700"
              : "text-ink-muted hover:text-ink"
          )}
        >
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-xl transition-colors",
              !activeSlug
                ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200"
                : "bg-canvas-alt text-ink-muted group-hover:bg-brand-50/60 group-hover:text-brand-600"
            )}
          >
            <Sparkles className="size-4" aria-hidden />
          </span>
          <span>All Events</span>
          {!activeSlug && (
            <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-600" />
          )}
        </Link>

        {categories.map((cat) => {
          const Icon = pickCategoryIcon(cat.slug);
          const isActive = activeSlug === cat.slug;
          return (
            <Link
              key={cat.id}
              to={hrefFor(cat.slug)}
              className={cn(
                "group relative flex shrink-0 flex-col items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap",
                isActive ? "text-brand-700" : "text-ink-muted hover:text-ink"
              )}
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl transition-colors",
                  isActive
                    ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200"
                    : "bg-canvas-alt text-ink-muted group-hover:bg-brand-50/60 group-hover:text-brand-600"
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span>{cat.name}</span>
              {isActive && (
                <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-600" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
