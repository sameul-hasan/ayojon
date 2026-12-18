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

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-[0_14px_34px_rgba(15,23,42,0.12)] dark:hover:shadow-[0_14px_34px_rgba(0,0,0,0.55)] motion-reduce:transform-none">
      <div className="relative aspect-video w-full overflow-hidden bg-canvas-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30" />

        {/* Clean top-left badge */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5">
          {event.isFeatured ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs">
              <Star className="size-3 fill-brand-600 text-brand-600" aria-hidden />
              <span>Featured</span>
            </span>
          ) : event.isOnline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-950/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
              <Globe className="size-3 text-brand-500" aria-hidden />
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
            <span className="inline-flex items-center rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              {event.categoryName}
            </span>
          </div>
        )}

        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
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
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 border border-brand-200">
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

      {/* Elevated Design Kit Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-line/70 bg-canvas-alt/60 px-5 py-3.5">
        <span
          className={
            isFree
              ? "inline-flex items-center rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
              : "inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 tabular-nums dark:text-brand-500"
          }
        >
          {price}
        </span>

        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-festive-cta text-white shadow-[0_6px_16px_rgba(59,130,246,0.22)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:scale-105"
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
