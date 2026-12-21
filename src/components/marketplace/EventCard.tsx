import React from "react";
import Link from "@/components/ui/Link";
import { CalendarDays, MapPin, BadgeCheck, ArrowRight, Globe, Star } from "lucide-react";
import type { PublicCategory, PublicEvent } from "@/lib/public-events-shared";
import { eventHref } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "./categoryStyle";
import { FavoriteButton } from "./FavoriteButton";

export function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

export function EventCard({
  event,
  distanceKm,
}: {
  event: PublicEvent;
  category?: PublicCategory;
  distanceKm?: number;
}) {
  const isFree = event.minPriceMinor === 0;
  const price =
    event.minPriceMinor === null
      ? "Tickets soon"
      : isFree
        ? "Free Entry"
        : `From ${formatBDT(event.minPriceMinor)}`;

  const imageUrl = event.coverImageUrl || demoEventImage(event.categoryId);
  const orgInitial = (event.organizerName || "A").charAt(0).toUpperCase();
  const startDate = new Date(event.startsAt);
  const shortMonth = startDate.toLocaleString("en-US", { month: "short", timeZone: "Asia/Dhaka" });
  const dayNum = startDate.toLocaleString("en-US", { day: "2-digit", timeZone: "Asia/Dhaka" });

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-[0_18px_40px_rgba(59,130,246,0.16)] dark:hover:shadow-[0_18px_40px_rgba(37,99,235,0.28)] motion-reduce:transform-none">
      {/* Top MagicPath Sapphire Gradient Ribbon */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] opacity-80 transition-opacity duration-200 group-hover:opacity-100"
      />

      <div className="relative aspect-video w-full overflow-hidden bg-canvas-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-[#09090B]/15 to-black/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1E40AF]/25 via-transparent to-[#60A5FA]/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Top-left badge */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5">
          {event.isFeatured ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] px-3 py-1 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(59,130,246,0.35)]">
              <Star className="size-3 fill-white text-white" aria-hidden />
              <span>Featured</span>
            </span>
          ) : event.isOnline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
              <Globe className="size-3 text-[#60A5FA]" aria-hidden />
              <span>Online</span>
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs">
              {event.categoryName}
            </span>
          )}
        </div>

        {/* Bottom-left category pill on Featured cards */}
        {event.isFeatured && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              {event.categoryName}
            </span>
          </div>
        )}

        {/* Bottom-right glassmorphic date badge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-xl border border-white/20 bg-[#09090B]/75 px-2.5 py-1 text-center text-white backdrop-blur-md shadow-xs"
        >
          <span className="block text-[9px] font-bold uppercase tracking-wider text-[#93C5FD]">
            {shortMonth}
          </span>
          <span className="block text-sm font-extrabold leading-tight tabular-nums">{dayNum}</span>
        </div>

        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      </div>

      <div className="relative flex flex-1 flex-col justify-between p-5">
        {/* Subtle Sapphire radial hover glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-brand-500/12 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="relative z-10 space-y-2.5">
          <h3 className="line-clamp-2 text-[17px] font-bold tracking-tight leading-snug text-ink transition-colors group-hover:text-brand-600">
            <Link href={eventHref(event)} className="after:absolute after:inset-0 focus-visible:outline-offset-[-2px]">
              {event.title}
            </Link>
          </h3>

          <div className="space-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium text-ink-muted tabular-nums">
              <CalendarDays className="size-3.5 shrink-0 text-brand-600" aria-hidden />
              <span className="truncate">{formatEventDate(event.startsAt)}</span>
            </p>
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              <MapPin className="size-3.5 shrink-0 text-brand-600" aria-hidden />
              <span className="truncate">
                {event.isOnline ? "Live Virtual Stream" : [event.venueName, event.city].filter(Boolean).join(", ")}
                {distanceKm !== undefined && ` · ${distanceKm.toFixed(1)} km`}
              </span>
            </p>
          </div>

          <div className="flex min-w-0 items-center gap-2 pt-0.5">
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] to-[#1E40AF] text-[10px] font-bold text-white shadow-xs">
              {orgInitial}
            </span>
            <p className="flex min-w-0 items-center gap-1 text-xs font-medium text-ink-muted">
              <span className="truncate">{event.organizerName}</span>
              {event.organizerVerified && (
                <BadgeCheck className="size-3.5 shrink-0 text-brand-600" aria-label="Verified organizer" />
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Elevated Sapphire Gradient Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-line/70 bg-gradient-to-r from-brand-50/75 via-surface to-brand-50/45 px-5 py-3.5 dark:from-[#172554]/40 dark:via-[#18181B] dark:to-[#1E3A8A]/25">
        <span
          className={
            isFree
              ? "inline-flex items-center rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
              : "inline-flex items-center rounded-full border border-brand-200/70 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 tabular-nums dark:border-brand-500/25 dark:bg-brand-600/15 dark:text-[#93C5FD]"
          }
        >
          {price}
        </span>

        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-festive-cta text-white shadow-[0_6px_18px_rgba(59,130,246,0.28)] transition-all duration-150 group-hover:translate-x-0.5 group-hover:scale-105 group-hover:shadow-[0_8px_22px_rgba(59,130,246,0.42)]"
        >
          <ArrowRight className="size-4" />
        </span>
      </div>
    </article>
  );
}

export function EventGrid({
  events,
  categories,
}: {
  events: PublicEvent[];
  categories: PublicCategory[];
}) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {events.map((e) => (
        <EventCard key={e.id} event={e} category={byId.get(e.categoryId)} />
      ))}
    </div>
  );
}
