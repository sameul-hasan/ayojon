import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Link } from "@/components/ui/Link";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventSearch } from "@/components/marketplace/EventSearch";
import { EventGrid } from "@/components/marketplace/EventCard";
import { CategoryStrip } from "@/components/marketplace/CategoryStrip";
import { CategoryCard } from "@/components/marketplace/CategoryCard";
import { EmptyState } from "@/components/ui/States";
import { filterEvents, type EventFilters } from "@/lib/public-events-shared";
import { usePublicCatalog } from "@/lib/client-api";
import { cn } from "@/lib/ui/cn";

export function EventsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { catalog, loading } = usePublicCatalog();

  useEffect(() => {
    document.title = "Explore Events | Aayojon";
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

  const BD_HUB_CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi"];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <PublicNavbar activeHref="/events" />

      <section className="border-b border-line bg-festive-wash py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-wide text-ink-muted mb-2">
              Live Discovery · <span lang="bn">আয়োজন</span>
            </p>
            <h1 className="text-[clamp(1.85rem,1.25rem+2vw,2.75rem)] font-semibold tracking-tight text-ink text-balance">
              Explore Events in Bangladesh
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm sm:text-base text-ink-muted text-pretty">
              Concerts, tech summits, cultural festivals, and university campus gatherings with instant bKash &amp; Nagad ticketing.
            </p>
          </div>
          <EventSearch cities={catalog?.cities || []} defaults={{ q, city, category, from }} />
        </div>
      </section>

      {catalog?.categories && catalog.categories.length > 0 && (
        <CategoryStrip
          categories={catalog.categories}
          activeSlug={category}
          buildHref={categoryHref}
        />
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8 space-y-7">
        {/* CITY HUBS, PRICE PILLS & SORT */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted">City:</span>
            <Link
              to={cityHref(undefined)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition",
                !city ? "bg-brand-600 text-white shadow-xs" : "bg-surface border border-line text-ink hover:bg-canvas-alt"
              )}
            >
              All
            </Link>
            {BD_HUB_CITIES.map((hub) => (
              <Link
                key={hub}
                to={cityHref(hub)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  city?.toLowerCase() === hub.toLowerCase()
                    ? "bg-brand-600 text-white shadow-xs"
                    : "bg-surface border border-line text-ink hover:bg-canvas-alt"
                )}
              >
                {hub}
              </Link>
            ))}

            <span className="mx-1 h-4 w-px bg-line hidden sm:inline-block" aria-hidden />

            <span className="text-xs font-semibold text-ink-muted">Price:</span>
            <Link
              to={priceHref(undefined)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                !price ? "bg-festive-cta text-white shadow-xs" : "bg-surface border border-line text-ink hover:bg-canvas-alt"
              )}
            >
              All
            </Link>
            <Link
              to={priceHref("free")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                price === "free" ? "bg-festive-cta text-white shadow-xs" : "bg-surface border border-line text-ink hover:bg-canvas-alt"
              )}
            >
              Free
            </Link>
            <Link
              to={priceHref("paid")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                price === "paid" ? "bg-festive-cta text-white shadow-xs" : "bg-surface border border-line text-ink hover:bg-canvas-alt"
              )}
            >
              Paid
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted">Sort:</span>
            <select
              aria-label="Sort events"
              value={sort}
              onChange={(e) => {
                navigate(sortHref(e.target.value));
              }}
              className="rounded-btn border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink focus:border-brand-600 focus:outline-none"
            >
              <option value="soonest">Happening Soonest</option>
              <option value="popularity">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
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
            <EventGrid events={results} categories={catalog?.categories || []} />
          </div>
        ) : (
          <EmptyState
            title="No events match your criteria"
            description="Try clearing some filters or searching for something else."
            action={
              hasFilters ? (
                <Link
                  to="/events"
                  className="rounded-btn bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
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
