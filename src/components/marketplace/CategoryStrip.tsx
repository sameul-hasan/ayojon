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
  Palette,
  ArrowUpRight,
} from "lucide-react";
import type { PublicCategory } from "@/lib/public-events-shared";
import { cn } from "@/lib/ui/cn";

function pickCategoryIcon(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("tech") || s.includes("ai") || s.includes("workshop")) return Cpu;
  if (s.includes("university") || s.includes("campus") || s.includes("club")) return GraduationCap;
  if (s.includes("music") || s.includes("concert")) return Music;
  if (s.includes("conference") || s.includes("summit") || s.includes("talk")) return Mic2;
  if (s.includes("design") || s.includes("creative") || s.includes("art")) return Palette;
  if (s.includes("cultural") || s.includes("fest")) return PartyPopper;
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

  const items: Array<{ id: string; slug?: string; name: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: "all", slug: undefined, name: "All Events", Icon: Sparkles },
    ...categories.map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      Icon: pickCategoryIcon(cat.slug),
    })),
  ];

  return (
    <nav
      aria-label="Browse event categories"
      className="relative border-b border-line bg-canvas/85 py-3"
    >
      <div className="mx-auto flex max-w-7xl items-stretch lg:justify-between gap-2.5 overflow-x-auto px-4 sm:px-6 lg:px-8 overscroll-x-contain no-scrollbar">
        {items.map(({ id, slug, name, Icon }) => {
          const isActive = slug ? activeSlug === slug : !activeSlug;
          return (
            <Link
              key={id}
              to={hrefFor(slug)}
              className={cn(
                "group relative flex min-w-[138px] flex-1 shrink-0 flex-col overflow-hidden rounded-2xl border transition-all duration-150",
                isActive
                  ? "bg-pine-900 border-pine-900 text-white shadow-card"
                  : "bg-surface border-line text-ink hover:border-pine-900/40 hover:-translate-y-0.5"
              )}
            >
              <div className="flex items-center justify-between px-3.5 pt-3 pb-2.5">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-xl transition-colors",
                    isActive
                      ? "bg-volt-400 text-pine-950"
                      : "bg-volt-100 text-ink group-hover:bg-volt-400 group-hover:text-pine-950"
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <ArrowUpRight
                  className={cn(
                    "size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                    isActive ? "text-volt-400" : "text-ink-muted"
                  )}
                  aria-hidden
                />
              </div>

              <div aria-hidden className="ticket-perforation" />

              <div className="px-3.5 pt-2 pb-2.5">
                <span className="block text-xs font-bold leading-snug line-clamp-2">{name}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
