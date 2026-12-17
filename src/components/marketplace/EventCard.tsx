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

function getDateOverlay(iso: string): { monthDayLabel: string; dayNum: string } {
  const d = new Date(iso);
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "Asia/Dhaka" });
  const weekday = d.toLocaleString("en-US", { weekday: "short", timeZone: "Asia/Dhaka" });
  const dayNum = d.toLocaleString("en-US", { day: "2-digit", timeZone: "Asia/Dhaka" });
  return { monthDayLabel: `${month} · ${weekday}`, dayNum };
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
  const { monthDayLabel, dayNum } = getDateOverlay(event.startsAt);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-pine-900/30 hover:shadow-pop motion-reduce:transform-none">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-canvas-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/25" />

        {/* Tickify-inspired crisp floating date pill (high-contrast over bright photos) */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-xl bg-pine-950/80 px-2.5 py-1.5 text-white shadow-sm backdrop-blur-xs ring-1 ring-white/15">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-volt-400 leading-none">
            {monthDayLabel}
          </span>
          <span className="mt-0.5 block font-display text-xl font-black leading-none tabular-nums">
            {dayNum}
          </span>
        </div>

        <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
          {event.isFeatured ? (
            <span className="inline-flex items-center rounded-full bg-coral px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
              Featured
            </span>
          ) : event.isOnline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-pine-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
              <Globe className="size-3 text-volt-400" aria-hidden />
              <span>Online</span>
            </span>
          ) : null}
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            {event.categoryName}
          </p>

          <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand-600">
            <Link href={eventHref(event)} className="after:absolute after:inset-0 focus-visible:outline-offset-[-2px]">
              {event.title}
            </Link>
          </h3>

          <div className="space-y-1 pt-0.5">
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

        <div className="space-y-3 pt-1">
          <div className="flex min-w-0 items-center gap-2">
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

          {/* Tickify-inspired rounded bottom price + Book now tray */}
          <div className="mt-auto flex items-center justify-between gap-2 rounded-xl bg-canvas-alt px-3.5 py-2.5">
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                Starts from
              </span>
              <span
                className={
                  isFree
                    ? "block text-sm font-extrabold text-emerald-700"
                    : "block text-sm font-extrabold text-ink tabular-nums"
                }
              >
                {price}
              </span>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-pine-900 px-3 py-1.5 text-xs font-bold text-volt-400 transition-colors group-hover:bg-volt-400 group-hover:text-pine-950">
              <span>{isFree ? "Register" : "Book now"}</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </span>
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
