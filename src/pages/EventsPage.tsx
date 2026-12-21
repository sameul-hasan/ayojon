import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Link } from "@/components/ui/Link";
import { LayoutGrid, List as ListIcon, CalendarDays, MapPin, ArrowRight, RotateCcw } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventSearch } from "@/components/marketplace/EventSearch";
import { EventGrid, formatEventDate } from "@/components/marketplace/EventCard";
import {
  AlponaRosette,
  CornerQuarterMandalas,
  JamdaniBorderStrip,
  RoyalSunburstMedallion,
} from "@/components/ui/AlponaPattern";
import { EmptyState } from "@/components/ui/States";
import { filterEvents, eventHref, type EventFilters } from "@/lib/public-events-shared";
import { usePublicCatalog } from "@/lib/client-api";
import { cn, formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "@/components/marketplace/categoryStyle";

export function EventsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { catalog, loading } = usePublicCatalog();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    document.title = "Explore Events | Ayojon";
  }, []);

  const q = searchParams.get("q") || undefined;
  const city = searchParams.get("city") || undefined;
  const category = searchParams.get("category") || undefined;
  const from = searchParams.get("from") || undefined;
  const priceParam = searchParams.get("price");
  const price = priceParam === "free" || priceParam === "paid" ? priceParam : undefined;
  const sortParam = searchParams.get("sort");
  const sort = ["soonest", "price_asc", "price_desc", "popularity"].includes(sortParam || "")
    ? (sortParam as any)
    : "soonest";

  const filters: EventFilters = {
    q,
    city,
    category,
    from,
    price,
    sort,
  };

  const results = catalog ? filterEvents(catalog.events, filters, catalog.categories) : [];
  const hasFilters = Object.values(filters).some(Boolean);

  const priceHref = (p?: "free" | "paid") => {
    const qs = new URLSearchParams(searchParams);
    if (p) qs.set("price", p);
    else qs.delete("price");
    const s = qs.toString();
    return s ? `/events?${s}` : "/events";
  };

  const sortHref = (s?: string) => {
    const qs = new URLSearchParams(searchParams);
    if (s) qs.set("sort", s);
    else qs.delete("sort");
    const str = qs.toString();
    return str ? `/events?${str}` : "/events";
  };

  const categoryHref = (slug?: string) => {
    const qs = new URLSearchParams(searchParams);
    if (slug) qs.set("category", slug);
    else qs.delete("category");
    const str = qs.toString();
    return str ? `/events?${str}` : "/events";
  };

  const cityHref = (c?: string) => {
    const qs = new URLSearchParams(searchParams);
    if (c) qs.set("city", c);
    else qs.delete("city");
    const str = qs.toString();
    return str ? `/events?${str}` : "/events";
  };

  const BD_HUB_CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"];

  const categoryPills = React.useMemo(() => {
    const base = [{ slug: undefined as string | undefined, label: "All" }];
    const cats = catalog?.categories || [];
    for (const c of cats) {
      base.push({ slug: c.slug, label: c.name });
    }
    return base;
  }, [catalog?.categories]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ink">
      <PublicNavbar activeHref="/events" />

      {/* COMPACT HEADER WITH A1 CORNER MANDALAS + SEARCH + JAMDANI STRIP */}
      <section className="relative overflow-hidden border-b border-line bg-festive-wash">
        <CornerQuarterMandalas className="text-[#1E40AF]/22 dark:text-[#93C5FD]/36" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-7 sm:px-6 sm:pt-11 sm:pb-9 lg:px-8 space-y-5">
          <div className="max-w-3xl">
            <h1 className="text-[clamp(1.85rem,1.25rem+2vw,2.75rem)] font-extrabold tracking-tight text-ink text-balance">
              Explore Events in Bangladesh
            </h1>
            <p className="mt-1.5 max-w-[60ch] text-sm sm:text-base text-ink-muted text-pretty">
              Concerts, tech summits, cultural festivals, and university campus gatherings with instant bKash &amp; Nagad ticketing.
            </p>
          </div>
          <EventSearch cities={catalog?.cities || []} defaults={{ q, city, category, from }} />
        </div>
        <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8 space-y-6">
        {/* SINGLE-LINE SCROLLABLE ALPONA CATEGORY RAIL + COMPACT CONTROLS */}
        <div className="space-y-3 border-b border-line pb-4">
          <div className="flex items-center">
            <div
              role="tablist"
              aria-label="Event categories"
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full border border-line bg-surface/90 p-1 shadow-xs dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 dark:shadow-[0_4px_20px_rgba(37,99,235,0.16)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categoryPills.map((pill, idx) => {
                const active = (!pill.slug && !category) || category === pill.slug;
                return (
                  <Link
                    key={pill.slug || "all"}
                    to={categoryHref(pill.slug)}
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      "relative inline-flex shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                      active
                        ? "bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] text-white shadow-xs dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {active && (
                      <AlponaRosette
                        variant={(idx % 4) as 0 | 1 | 2 | 3}
                        className="absolute -right-1.5 top-1/2 size-8 -translate-y-1/2 text-[#93C5FD] opacity-30 dark:text-white"
                      />
                    )}
                    <span className="relative z-10">{pill.label}</span>
                    {active && (
                      <span aria-hidden="true" className="relative z-10 text-[9px] text-[#93C5FD] dark:text-white/90">
                        ✦
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by city"
                value={city || ""}
                onChange={(e) => navigate(cityHref(e.target.value || undefined))}
                className="h-8 rounded-full border border-line bg-surface/90 px-3 text-xs font-semibold text-ink focus:border-brand-600 focus:outline-none dark:border-[#60A5FA]/30 dark:bg-[#18181B]"
              >
                <option value="">All cities</option>
                {BD_HUB_CITIES.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center rounded-full border border-line bg-surface/90 p-0.5 dark:border-[#60A5FA]/30 dark:bg-[#18181B]">
                {(
                  [
                    { id: undefined, label: "All" },
                    { id: "free", label: "Free" },
                    { id: "paid", label: "Paid" },
                  ] as const
                ).map((p) => {
                  const active = price === p.id;
                  return (
                    <Link
                      key={p.label}
                      to={priceHref(p.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold transition",
                        active ? "btn-aurora" : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {p.label}
                    </Link>
                  );
                })}
              </div>

              {hasFilters && (
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface/90 px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-brand-400 hover:text-ink transition"
                >
                  <RotateCcw className="size-3" aria-hidden />
                  <span>Reset</span>
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-full border border-line bg-surface/90 p-0.5 dark:border-[#60A5FA]/30 dark:bg-[#18181B]"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                    viewMode === "grid" ? "btn-aurora" : "text-ink-muted hover:text-ink"
                  )}
                >
                  <LayoutGrid className="size-3.5" aria-hidden />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-pressed={viewMode === "list"}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                    viewMode === "list" ? "btn-aurora" : "text-ink-muted hover:text-ink"
                  )}
                >
                  <ListIcon className="size-3.5" aria-hidden />
                  <span>List</span>
                </button>
              </div>

              <select
                aria-label="Sort events"
                value={sort}
                onChange={(e) => navigate(sortHref(e.target.value))}
                className="h-8 rounded-full border border-line bg-surface/90 px-3 text-xs font-semibold text-ink focus:border-brand-600 focus:outline-none dark:border-[#60A5FA]/30 dark:bg-[#18181B]"
              >
                <option value="soonest">Happening Soonest</option>
                <option value="popularity">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* RESULTS GRID */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="size-8 rounded-full border-3 border-brand-600 border-t-transparent animate-spin" />
          </div>
        ) : results.length > 0 ? (
          <div>
            <div className="mb-4 text-xs font-medium text-ink-muted">
              Showing {results.length} {results.length === 1 ? "event" : "events"}
            </div>
            {viewMode === "grid" ? (
              <EventGrid events={results} categories={catalog?.categories || []} />
            ) : (
              <div className="space-y-3.5">
                {results.map((ev) => {
                  const isFree = ev.minPriceMinor === 0;
                  const priceHead = isFree ? "Admission" : "Starts from";
                  const priceVal =
                    ev.minPriceMinor === null
                      ? "TBA"
                      : isFree
                        ? "Free"
                        : formatBDT(ev.minPriceMinor);
                  const d = new Date(ev.startsAt);
                  const monthLabel = d.toLocaleString("en-US", { month: "short", timeZone: "Asia/Dhaka" });
                  const dayLabel = d.toLocaleString("en-US", { day: "2-digit", timeZone: "Asia/Dhaka" });
                  return (
                    <Link
                      key={ev.id}
                      to={eventHref(ev)}
                      className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface/95 p-3.5 sm:p-4 shadow-xs transition hover:border-brand-500/45 hover:shadow-card dark:border-[#60A5FA]/25 dark:bg-[#18181B]/90 dark:hover:border-[#93C5FD]/50"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="relative size-20 sm:size-24 shrink-0 overflow-hidden rounded-xl bg-canvas-alt">
                          <img
                            src={ev.coverImageUrl || demoEventImage(ev.categoryId)}
                            alt={ev.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent" />
                          <div className="absolute left-2 top-1.5 text-white drop-shadow">
                            <p className="text-[9px] font-semibold leading-none opacity-90">{monthLabel}</p>
                            <p className="text-sm font-extrabold leading-tight tabular-nums">{dayLabel}</p>
                          </div>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <span className="inline-flex items-center rounded-full border border-brand-200/80 bg-brand-50/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:border-[#60A5FA]/30 dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]">
                            {ev.categoryName}
                          </span>
                          <h3 className="truncate text-sm sm:text-base font-bold text-ink group-hover:text-brand-600 dark:group-hover:text-[#93C5FD]">
                            {ev.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <CalendarDays className="size-3.5 text-brand-600 dark:text-[#60A5FA]" aria-hidden />
                              {formatEventDate(ev.startsAt)}
                            </span>
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin className="size-3.5 text-brand-600 dark:text-[#60A5FA]" aria-hidden />
                              {ev.isOnline ? "Online" : [ev.venueName, ev.city].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="relative flex items-center justify-between sm:justify-end gap-3.5 shrink-0 overflow-hidden rounded-xl border border-[#BFDBFE]/70 bg-gradient-to-r from-[#EFF6FF] via-[#DBEAFE]/80 to-[#EFF6FF] px-3.5 py-2.5 dark:border-[#60A5FA]/35 dark:from-[#0F1B33] dark:via-[#172554]/90 dark:to-[#1E3A8A]/70">
                        <RoyalSunburstMedallion className="absolute -bottom-4 -right-4 size-20 text-[#1E40AF] opacity-[0.16] dark:text-[#93C5FD] dark:opacity-[0.32]" />
                        <div className="relative z-10 text-left sm:text-right">
                          <p className="text-[10px] font-medium leading-tight text-ink-muted">{priceHead}</p>
                          <p className="text-sm font-extrabold leading-tight text-ink tabular-nums">{priceVal}</p>
                        </div>
                        <span className="btn-aurora relative z-10 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold">
                          <span>{isFree ? "Register" : "Book now"}</span>
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="No events match your criteria"
            description="Try clearing some filters or searching for something else."
            action={
              hasFilters ? (
                <Link
                  to="/events"
                  className="btn-aurora inline-flex items-center justify-center rounded-btn px-4 py-2 text-xs font-semibold"
                >
                  Clear all filters
                </Link>
              ) : undefined
            }
          />
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
