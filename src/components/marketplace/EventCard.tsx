import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import type { PublicCategory, PublicEvent } from "@/lib/public-events-shared";
import { eventHref } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "./categoryStyle";
import { FavoriteButton } from "./FavoriteButton";
import { AlponaMandala } from "@/components/ui/AlponaPattern";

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

function formatPosterDateParts(startsAt: string, endsAt?: string) {
  const tz = "Asia/Dhaka";
  const start = new Date(startsAt);
  const shortMonth = start.toLocaleString("en-US", { month: "short", timeZone: tz });
  const shortWeekday = start.toLocaleString("en-US", { weekday: "short", timeZone: tz });
  const startDay = start.toLocaleString("en-US", { day: "numeric", timeZone: tz });
  const startMonthYear = start.toLocaleString("en-US", { month: "numeric", year: "numeric", timeZone: tz });

  let dayDisplay = startDay;
  if (endsAt) {
    const end = new Date(endsAt);
    const endDay = end.toLocaleString("en-US", { day: "numeric", timeZone: tz });
    const endMonthYear = end.toLocaleString("en-US", { month: "numeric", year: "numeric", timeZone: tz });
    if (endMonthYear === startMonthYear && endDay !== startDay) {
      dayDisplay = `${startDay}–${endDay}`;
    }
  }

  const timeStr = start.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: tz,
  });

  return { shortMonth, shortWeekday, dayDisplay, timeStr };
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
  const priceLabel = isFree
    ? "Admission"
    : event.minPriceMinor !== null
      ? "Starts from"
      : "Tickets";
  const priceValue = isFree
    ? "Free"
    : event.minPriceMinor !== null
      ? formatBDT(event.minPriceMinor)
      : "Soon";

  const imageUrl = event.coverImageUrl || demoEventImage(event.categoryId);
  const { shortMonth, shortWeekday, dayDisplay, timeStr } = formatPosterDateParts(
    event.startsAt,
    event.endsAt
  );
  const locationText = event.isOnline
    ? "Online"
    : [event.venueName, event.city].filter(Boolean).join(", ");

  return (
    <article className="group relative flex min-w-0 flex-col">
      {/* 1. Poster-First Rounded Media Stage */}
      <div className="relative aspect-[4/4.1] w-full overflow-hidden rounded-[20px] bg-canvas-alt shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={event.title}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#09090B]/70 via-[#09090B]/20 to-transparent"
        />

        {/* Top-left Date Overlay */}
        <div className="pointer-events-none absolute left-4 top-3.5 z-10 text-white">
          <p className="text-xs font-medium tracking-wide text-white/90 drop-shadow-xs">
            {shortMonth} · {shortWeekday}
          </p>
          <p className="mt-0.5 text-[24px] font-extrabold leading-none tracking-tight tabular-nums drop-shadow-sm">
            {dayDisplay}
          </p>
        </div>

        {/* Top-right Favorite Action */}
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      </div>

      {/* 2. Clean Title & Single-Line Location + Time Row */}
      <div className="min-w-0 pt-3.5 space-y-1.5">
        <h3 className="truncate text-[16px] font-bold tracking-tight text-ink transition-colors group-hover:text-brand-600">
          <Link href={eventHref(event)} className="after:absolute after:inset-0 focus-visible:outline-offset-2">
            {event.title}
          </Link>
        </h3>

        <div className="flex items-center justify-between gap-2.5 text-xs text-ink-muted">
          <p className="flex min-w-0 items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-ink-muted/80" aria-hidden />
            <span className="truncate">
              {locationText}
              {distanceKm !== undefined && ` · ${distanceKm.toFixed(1)} km`}
            </span>
          </p>
          <p className="flex shrink-0 items-center gap-1 tabular-nums">
            <Clock className="size-3.5 shrink-0 text-ink-muted/80" aria-hidden />
            <span>{timeStr}</span>
          </p>
        </div>
      </div>

      {/* 3. Detached Soft Sapphire Gradient Booking Bar */}
      <div className="relative mt-3.5 flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#BFDBFE]/70 bg-gradient-to-r from-[#EFF6FF] via-[#DBEAFE]/80 to-[#EFF6FF] px-4 py-3 transition-colors group-hover:border-brand-500/45 dark:border-[#3B82F6]/25 dark:from-[#0F172A] dark:via-[#172554]/85 dark:to-[#0F172A]">
        <AlponaMandala className="absolute -right-2 top-1/2 size-16 -translate-y-1/2 text-brand-500 opacity-[0.14] dark:text-[#60A5FA]" />
        <div className="relative z-10 min-w-0">
          <p className="text-[11px] font-medium leading-tight text-ink-muted">{priceLabel}</p>
          <p className="mt-0.5 text-[15px] font-extrabold leading-tight text-ink tabular-nums">
            {priceValue}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-festive-cta px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(59,130,246,0.28)] transition-all group-hover:brightness-[1.08] group-hover:shadow-[0_8px_20px_rgba(59,130,246,0.4)]"
        >
          <span>Book now</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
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
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {events.map((e) => (
        <EventCard key={e.id} event={e} category={byId.get(e.categoryId)} />
      ))}
    </div>
  );
}
