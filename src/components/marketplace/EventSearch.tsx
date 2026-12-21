import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Search, X } from "lucide-react";
import { usePublicCatalog } from "@/lib/client-api";
import { eventHref, type PublicEvent } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "@/components/marketplace/categoryStyle";

/**
 * Responsive event search bar with instant SPA navigation and live event suggestions.
 * Keeps backward-compatible props (`cities`, `defaults`, `compact`).
 */
export function EventSearch({
  cities,
  defaults,
  compact,
}: {
  cities: string[];
  defaults?: { q?: string; city?: string; from?: string; category?: string };
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const { catalog } = usePublicCatalog();

  const [q, setQ] = useState(defaults?.q ?? "");
  const [city, setCity] = useState(defaults?.city ?? "");
  const [from, setFrom] = useState(defaults?.from ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    setQ(defaults?.q ?? "");
    setCity(defaults?.city ?? "");
    setFrom(defaults?.from ?? "");
  }, [defaults?.q, defaults?.city, defaults?.from]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const trimmedQuery = q.trim();
  const showDropdown = isOpen && trimmedQuery.length >= 1;

  const suggestions = useMemo<PublicEvent[]>(() => {
    if (!trimmedQuery || !catalog?.events?.length) return [];
    const needle = trimmedQuery.toLowerCase();
    const cityLower = city.trim().toLowerCase();

    return catalog.events
      .filter((ev) => {
        if (cityLower && ev.city.toLowerCase() !== cityLower) return false;
        if (from && /^\d{4}-\d{2}-\d{2}$/.test(from) && ev.endsAt.slice(0, 10) < from) return false;
        const haystack = `${ev.title} ${ev.venueName} ${ev.city} ${ev.categoryName} ${ev.tagline} ${ev.organizerName}`.toLowerCase();
        return haystack.includes(needle);
      })
      .slice(0, 5);
  }, [catalog?.events, trimmedQuery, city, from]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [trimmedQuery, city, from]);

  const buildSearchUrl = (nextQ = q, nextCity = city, nextFrom = from) => {
    const params = new URLSearchParams();
    const tq = nextQ.trim();
    if (tq) params.set("q", tq);
    if (nextCity) params.set("city", nextCity);
    if (nextFrom) params.set("from", nextFrom);
    if (defaults?.category) params.set("category", defaults.category);
    const qs = params.toString();
    return qs ? `/events?${qs}` : "/events";
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsOpen(false);
    setActiveIndex(-1);
    navigate(buildSearchUrl());
  };

  const handleSelectEvent = (ev: PublicEvent) => {
    setIsOpen(false);
    setActiveIndex(-1);
    navigate(eventHref(ev));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    } else if (e.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      handleSelectEvent(suggestions[activeIndex]);
    }
  };

  const field =
    "h-11 sm:h-12 w-full min-w-0 rounded-btn border border-line bg-surface pl-9 sm:pl-10 pr-3 text-sm leading-normal text-ink placeholder:text-ink-muted transition-colors focus:border-brand-600 focus:outline-none focus:ring-[3px] focus:ring-brand-600/20";

  return (
    <div ref={containerRef} className="relative z-30">
      <form
        action="/events"
        method="get"
        role="search"
        aria-label="Search events"
        onSubmit={handleSubmit}
        className={`grid grid-cols-1 gap-2 rounded-2xl border border-line bg-surface p-2 shadow-pop ${
          compact
            ? "sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_0.95fr_auto]"
            : "sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_0.95fr_auto]"
        }`}
      >
        {defaults?.category && <input type="hidden" name="category" value={defaults.category} />}

        {/* Query input (full width on mobile & tablet row 1) */}
        <div className="relative sm:col-span-2 lg:col-span-1">
          <label htmlFor="es-q" className="sr-only">
            Search events
          </label>
          <Search
            className="pointer-events-none absolute left-3 sm:left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="es-q"
            name="q"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search events, venues, or topics..."
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? listboxId : undefined}
            aria-activedescendant={
              showDropdown && activeIndex >= 0 && suggestions[activeIndex]
                ? `${listboxId}-opt-${suggestions[activeIndex].id}`
                : undefined
            }
            className={`${field} pr-9 [&::-webkit-search-cancel-button]:hidden`}
          />
          {q.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>

        {/* Mobile side-by-side wrapper for Location + Date; unwrapped on sm+ */}
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <div className="relative min-w-0">
            <label htmlFor="es-city" className="sr-only">
              Location
            </label>
            <MapPin
              className="pointer-events-none absolute left-3 sm:left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <select
              id="es-city"
              name="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={`${field} cursor-pointer truncate pr-2 sm:pr-3 text-xs sm:text-sm`}
            >
              <option value="">All locations</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-0">
            <label htmlFor="es-from" className="sr-only">
              From date
            </label>
            <CalendarDays
              className="pointer-events-none absolute left-3 sm:left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <input
              id="es-from"
              name="from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={`${field} appearance-none pr-2 sm:pr-3 text-xs sm:text-sm`}
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 sm:min-h-12 cursor-pointer items-center justify-center gap-2 rounded-btn bg-festive-cta px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-[1.06] sm:col-span-2 lg:col-span-1"
        >
          <Search className="size-4" aria-hidden />
          <span>Search</span>
        </button>
      </form>

      {/* Instant live search suggestions popover */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Matching events"
          className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-card border border-line bg-surface shadow-pop"
        >
          {suggestions.length > 0 ? (
            <>
              <div className="divide-y divide-line">
                {suggestions.map((ev, idx) => {
                  const selected = idx === activeIndex;
                  const shortDate = new Date(ev.startsAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    timeZone: "Asia/Dhaka",
                  });
                  const priceLabel =
                    ev.minPriceMinor === 0
                      ? "Free"
                      : ev.minPriceMinor !== null
                        ? formatBDT(ev.minPriceMinor)
                        : "Tickets";

                  return (
                    <button
                      key={ev.id}
                      id={`${listboxId}-opt-${ev.id}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectEvent(ev);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                        selected ? "bg-brand-50/80 dark:bg-brand-600/15" : "hover:bg-canvas"
                      }`}
                    >
                      <img
                        src={ev.coverImageUrl || demoEventImage(ev.categoryId)}
                        alt=""
                        className="size-11 shrink-0 rounded-lg border border-line object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{ev.title}</p>
                        <p className="truncate text-xs text-ink-muted">
                          {shortDate} · {ev.isOnline ? "Online" : ev.city || ev.venueName}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-semibold text-ink tabular-nums">
                        {priceLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  navigate(buildSearchUrl());
                }}
                className="flex w-full cursor-pointer items-center justify-between border-t border-line bg-canvas/70 px-4 py-2.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-canvas"
              >
                <span className="truncate">See all results for &ldquo;{trimmedQuery}&rdquo;</span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden />
              </button>
            </>
          ) : (
            <div className="px-4 py-3.5 text-xs text-ink-muted">
              No instant matches for &ldquo;<span className="font-semibold text-ink">{trimmedQuery}</span>&rdquo; — press Enter to browse all events.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
