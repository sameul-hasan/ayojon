import React from "react";
import Link from "@/components/ui/Link";
import type { PublicCategory } from "@/lib/public-events-shared";
import { categoryIcon } from "./categoryStyle";
import { cn } from "@/lib/ui/cn";
import { ArrowRight } from "lucide-react";
import { AlponaMandala } from "@/components/ui/AlponaPattern";

const CATEGORY_TAGLINES: Record<string, string> = {
  "tech-workshops": "Workshops & Labs",
  conferences: "Summits & Keynotes",
  "university-clubs": "Campus & Contests",
  "cultural-festivals": "Concerts & Music",
  "startup-business": "Pitch & Networking",
  "design-arts": "UI/UX & Creative",
};

export function CategoryCard({
  category,
  active,
}: {
  category: PublicCategory;
  active?: boolean;
  variant?: string;
}) {
  const Icon = categoryIcon(category.icon);
  const tagline = CATEGORY_TAGLINES[category.slug] || "Explore events";
  const hasLiveEvents = category.count > 0;

  return (
    <Link
      href={`/events?category=${encodeURIComponent(category.slug)}`}
      aria-current={active ? "true" : undefined}
      className={cn(
        "group relative flex items-center justify-between gap-3 overflow-hidden rounded-card border border-line bg-surface p-4 shadow-card hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-pop transition-all duration-150 motion-reduce:transform-none",
        active && "border-brand-600 ring-2 ring-brand-500/20 bg-brand-50/30"
      )}
    >
      <AlponaMandala className="absolute -bottom-3 -right-3 size-16 text-brand-500 opacity-[0.08] transition-opacity duration-200 group-hover:opacity-20" />
      <div className="relative z-10 flex min-w-0 items-center gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-brand-200 bg-brand-50 text-brand-600 transition-colors duration-150 group-hover:bg-festive-cta group-hover:text-white group-hover:border-transparent">
          <Icon className="size-5 shrink-0" aria-hidden />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-ink group-hover:text-brand-600 transition-colors leading-snug truncate">
            {category.name}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums truncate">
            {hasLiveEvents
              ? `${category.count} ${category.count === 1 ? "event" : "events"}`
              : tagline}
          </p>
        </div>
      </div>

      <ArrowRight className="relative z-10 size-4 text-ink-muted/60 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  );
}
