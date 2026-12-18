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
      className="relative border-b border-line bg-canvas/90 py-3.5"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2.5 overflow-x-auto px-4 sm:px-6 lg:px-8 overscroll-x-contain no-scrollbar">
        {items.map(({ id, slug, name, Icon }) => {
          const isActive = slug ? activeSlug === slug : !activeSlug;
          return (
            <Link
              key={id}
              to={hrefFor(slug)}
              className={cn(
                "group inline-flex shrink-0 items-center gap-2.5 rounded-card border px-4 py-2.5 text-xs font-semibold transition-all duration-150",
                isActive
                  ? "bg-festive-cta border-transparent text-white shadow-[0_8px_20px_rgba(59,130,246,0.24)]"
                  : "bg-surface border-line text-ink hover:border-brand-300/70 hover:bg-canvas-alt hover:-translate-y-0.5"
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-[10px] transition-colors",
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-brand-50 text-brand-600 group-hover:bg-brand-100"
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
              <span className="whitespace-nowrap">{name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
