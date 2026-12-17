import React from "react";
import Link from "@/components/ui/Link";
import { CalendarDays, MapPin, BadgeCheck, ArrowRight, Globe } from "lucide-react";
import type { PublicCategory, PublicEvent } from "@/lib/public-events-shared";
import { eventHref } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { Badge } from "@/components/ui/Badge";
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

function getDateParts(iso: string): { month: string; day: string } {
  const d = new Date(iso);
  const month = d
    .toLocaleString("en-US", { month: "short", timeZone: "Asia/Dhaka" })
    .toUpperCase();
  const day = d.toLocaleString("en-US", { day: "2-digit", timeZone: "Asia/Dhaka" });
  return { month, day };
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
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-pop motion-reduce:transform-none">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-canvas-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />

        {/* Single high-signal top-left pill (no stacked overlay clutter) */}
        <div className="absolute left-3 top-3 z-10">
          {event.isFeatured ? (
            <span className="inline-flex items-center rounded-full bg-festive-promo px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm ring-1 ring-white/30">
              Featured
            </span>
          ) : event.isOnline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
              <Globe className="size-3 text-emerald-300" aria-hidden />
              <span>Online</span>
            </span>
          ) : isFree ? (
            <span className="inline-flex items-center rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
              Free Entry
            </span>
          ) : null}
        </div>

        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            {event.categoryName}
          </p>

          <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand-700">
            <Link href={eventHref(event)} className="after:absolute after:inset-0 focus-visible:outline-offset-[-2px]">
              {event.title}
            </Link>
          </h3>

          <div className="space-y-1 pt-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted tabular-nums">
              <CalendarDays className="size-3.5 shrink-0 text-brand-600" aria-hidden />
              <span className="truncate">{formatEventDate(event.startsAt)}</span>
            </p>
            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <MapPin className="size-3.5 shrink-0 text-brand-600" aria-hidden />
              <span className="truncate">
                {event.isOnline ? "Live Virtual Stream" : [event.venueName, event.city].filter(Boolean).join(", ")}
                {distanceKm !== undefined && ` · ${distanceKm.toFixed(1)} km`}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700 border border-brand-200">
              {orgInitial}
            </span>
            <p className="flex min-w-0 items-center gap-1 text-xs font-medium text-ink-muted">
              <span className="truncate">{event.organizerName}</span>
              {event.organizerVerified && (
                <BadgeCheck className="size-3.5 shrink-0 text-brand-600" aria-label="Verified organizer" />
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={
                isFree
                  ? "rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700"
                  : "text-sm font-extrabold text-brand-700 tabular-nums"
              }
            >
              {price}
            </span>
            <ArrowRight className="size-3.5 text-brand-600 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" aria-hidden />
          </div>
        </div>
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
