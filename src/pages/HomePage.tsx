import React from "react";
import { Link } from "@/components/ui/Link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Sparkles,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventSearch } from "@/components/marketplace/EventSearch";
import { EventGrid } from "@/components/marketplace/EventCard";
import {
  AlponaRosette,
  FolkCampusBlooms,
  FramingAlponaStage,
  JaliVerticalPanel,
  JamdaniBorderStrip,
  RoyalSunburstMedallion,
} from "@/components/ui/AlponaPattern";
import { usePublicCatalog } from "@/lib/client-api";
import { eventHref, type PublicEvent } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "@/components/marketplace/categoryStyle";

function Hero({
  cities,
  slides,
}: {
  cities: string[];
  slides: PublicEvent[];
}) {
  const [slideIdx, setSlideIdx] = React.useState(0);

  const totalSlides = slides.length;
  const safeIdx = totalSlides > 0 ? slideIdx % totalSlides : 0;
  const active = slides[safeIdx];

  const activePrice =
    active?.minPriceMinor === 0
      ? "Free Entry"
      : active?.minPriceMinor
        ? `From ${formatBDT(active.minPriceMinor)}`
        : "Tickets open";

  const prevSlide = () => {
    if (totalSlides <= 1) return;
    setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const nextSlide = () => {
    if (totalSlides <= 1) return;
    setSlideIdx((prev) => (prev + 1) % totalSlides);
  };

  return (
    <section className="border-b border-line bg-festive-wash bg-dot-matrix">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8 space-y-5">
        {/* Cinematic Featured Event Carousel Stage */}
        {active ? (
          <div className="relative min-h-[300px] sm:min-h-[340px] lg:aspect-[24/9] max-h-[410px] w-full overflow-hidden rounded-[20px] border border-line bg-pine-950 shadow-pop">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.coverImageUrl || demoEventImage(active.categoryId)}
              alt={active.title}
              className="absolute inset-0 h-full w-full object-cover transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/50 to-[#09090B]/25" />

            {/* Top bar inside stage: Featured badge + Slide counter & arrows */}
            <div className="relative z-10 flex items-center justify-between gap-3 p-5 sm:p-7">
              <span className="inline-flex min-w-0 items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                <span className="size-2 shrink-0 rounded-full bg-volt-400" aria-hidden />
                <span className="truncate">
                  Featured · {active.isOnline ? "Online" : active.city} · {active.categoryName}
                </span>
              </span>

              {totalSlides > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-md">
                    {safeIdx + 1} / {totalSlides}
                  </span>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous featured event"
                    className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 cursor-pointer"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next featured event"
                    className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 cursor-pointer"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Bottom stage content */}
            <div className="relative z-10 mt-10 sm:mt-0 sm:absolute sm:inset-x-0 sm:bottom-0 flex flex-col sm:flex-row sm:items-end justify-between gap-5 p-5 sm:p-8">
              <div className="max-w-3xl space-y-2 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD] tabular-nums">
                  {new Date(active.startsAt).toLocaleString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "Asia/Dhaka",
                  })}{" "}
                  BST ·{" "}
                  {active.isOnline
                    ? "Live Virtual Stream"
                    : [active.venueName, active.city].filter(Boolean).join(", ")}
                </p>
                <h1 className="font-display text-[clamp(1.85rem,1.25rem+2.5vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white text-balance">
                  {active.title}
                </h1>
              </div>

              <Link
                to={eventHref(active)}
                className="btn-aurora inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold transition"
              >
                <span>Get tickets · {activePrice}</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-surface p-8 sm:p-12 text-center space-y-3">
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.03em] text-ink">
              Every Gathering in Bangladesh, One Pass Away.
            </h1>
            <p className="mx-auto max-w-2xl text-sm sm:text-base text-ink-muted">
              Concerts, campus fests, tech summits, and verified venues across Bangladesh with instant bKash &amp; Nagad ticketing.
            </p>
          </div>
        )}

        {/* Search Bar */}
        <EventSearch cities={cities} />
      </div>
      <JamdaniBorderStrip className="text-brand-600/60 dark:text-[#93C5FD]/85" />
    </section>
  );
}

export function HomePage() {
  const { catalog, loading, error } = usePublicCatalog();

  const events = catalog?.events || [];
  const categories = catalog?.categories || [];
  const cities = catalog?.cities || [];

  // Curate 4 featured categories for the homepage showcase (must run before early return)
  const prioritySlugs = ["tech-workshops", "conferences", "university-clubs", "cultural-festivals"];
  const homeCategories = React.useMemo(() => {
    if (!categories.length) return [];
    const prioritized = prioritySlugs
      .map((slug) => categories.find((c) => c.slug === slug))
      .filter((c): c is typeof categories[0] => Boolean(c));

    if (prioritized.length < 4) {
      const remaining = categories.filter((c) => !prioritySlugs.includes(c.slug));
      prioritized.push(...remaining.slice(0, 4 - prioritized.length));
    }

    return prioritized.slice(0, 4);
  }, [categories]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <PublicNavbar activeHref="/" />
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 rounded-full border-3 border-brand-600 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-ink-muted">Loading Ayojon experiences...</p>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const [quickFilter, setQuickFilter] = React.useState<
    "all" | "campus" | "tech" | "cultural" | "soonest" | "free" | "dhaka"
  >("all");

  const featured = events.filter((e) => e.isFeatured);
  const popular = React.useMemo(() => {
    if (quickFilter === "soonest") {
      return [...events]
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
        .slice(0, 8);
    }
    const sorted = [...events].sort((a, b) => b.popularity - a.popularity);
    if (quickFilter === "campus") {
      return sorted
        .filter(
          (e) =>
            e.categoryId === "cat-university-clubs" ||
            e.categoryName.toLowerCase().includes("university") ||
            e.categoryName.toLowerCase().includes("campus") ||
            /\b(buet|diu|nsu|du|brac|sust|cuet|campus|club|iupc)\b/i.test(
              `${e.title} ${e.venueName} ${e.organizerName}`
            )
        )
        .slice(0, 8);
    }
    if (quickFilter === "tech") {
      return sorted
        .filter(
          (e) =>
            e.categoryId === "cat-tech-workshops" ||
            e.categoryName.toLowerCase().includes("tech") ||
            e.categoryName.toLowerCase().includes("ai")
        )
        .slice(0, 8);
    }
    if (quickFilter === "cultural") {
      return sorted
        .filter(
          (e) =>
            e.categoryId === "cat-cultural-festivals" ||
            e.categoryName.toLowerCase().includes("cultural") ||
            e.categoryName.toLowerCase().includes("music")
        )
        .slice(0, 8);
    }
    if (quickFilter === "free") return sorted.filter((e) => e.minPriceMinor === 0).slice(0, 8);
    if (quickFilter === "dhaka") return sorted.filter((e) => !e.isOnline && e.city.toLowerCase() === "dhaka").slice(0, 8);
    return sorted.slice(0, 8);
  }, [events, quickFilter]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNavbar activeHref="/" />

      <Hero cities={cities} slides={featured.length > 0 ? featured.slice(0, 5) : popular.slice(0, 5)} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 py-10">
        {/* BLOCK 2: TRENDING & CAMPUS GATHERINGS (Single-Line Responsive Alpona Filter Rail) */}
        <section className="space-y-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
                  Trending &amp; Campus Gatherings
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
                  Curated fests, hackathons, summits, and cultural nights across Bangladesh
                </p>
              </div>

              <Link
                to="/events?sort=popularity"
                className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 group transition"
              >
                <span>View all</span>
                <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="flex items-center">
              <div
                role="tablist"
                aria-label="Quick event filter"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full border border-line bg-surface/90 p-1 shadow-xs dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 dark:shadow-[0_4px_20px_rgba(37,99,235,0.16)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "campus", label: "Campus & Uni" },
                    { id: "tech", label: "Tech & AI" },
                    { id: "cultural", label: "Cultural & Music" },
                    { id: "soonest", label: "Happening Soon" },
                    { id: "free", label: "Free Entry" },
                    { id: "dhaka", label: "Dhaka" },
                  ] as const
                ).map((pill, idx) => {
                  const active = quickFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setQuickFilter(pill.id)}
                      className={`relative inline-flex shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] text-white shadow-xs dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                          : "text-ink-muted hover:text-ink"
                      }`}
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
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {popular.length > 0 ? (
            <EventGrid events={popular} categories={categories} />
          ) : (
            <div className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted">
              No events match this filter right now.{" "}
              <button
                type="button"
                onClick={() => setQuickFilter("all")}
                className="font-semibold text-brand-600 hover:underline cursor-pointer"
              >
                Show all gatherings
              </button>
            </div>
          )}
        </section>

        {/* BLOCK 3: UNIVERSITY & CAMPUS FEST HUB (Folk Blooms + Royal Sunburst Medallion) */}
        <section className="relative overflow-hidden rounded-[28px] border border-brand-200/80 bg-gradient-to-br from-[#EFF6FF] via-surface to-[#DBEAFE]/80 p-6 shadow-card dark:border-[#60A5FA]/35 dark:from-[#0B1224] dark:via-[#111C36] dark:to-[#1E3A8A]/90 dark:shadow-[0_12px_40px_rgba(37,99,235,0.22)] sm:p-10">
          <FolkCampusBlooms className="absolute inset-0 h-full w-full opacity-80 dark:opacity-100" />
          <RoyalSunburstMedallion
            className="absolute -bottom-8 -right-8 size-40 text-brand-500 opacity-[0.22] dark:text-[#93C5FD] dark:opacity-[0.4]"
          />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl text-balance">
                Built for Bangladesh&apos;s Campus Fests, Hackathons &amp; Cultural Nights
              </h2>

              <p className="text-sm leading-relaxed text-ink-muted sm:text-base text-pretty">
                From IUPC contests and tech fests to Pohela Boishakh, Basanta Utshob, and rag days across DIU, BUET, DU, NSU, BRACU, SUST &amp; CUET — launch free or paid club events in minutes.
              </p>

              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                  8% Campus Management Fee
                </span>
                <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                  ৳0 Free Club Events
                </span>
                <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                  Instant bKash &amp; Nagad
                </span>
                <span className="rounded-full border border-brand-200/80 bg-surface/90 px-3 py-1 text-ink dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/35 dark:text-[#DBEAFE]">
                  Offline QR Gate Scanner
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                to="/events?category=university-clubs"
                className="btn-aurora group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Explore Campus Events</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link
                to="/services#quote-builder"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-surface/90 px-5 py-2.5 text-xs font-semibold text-ink backdrop-blur-xs transition hover:border-brand-400 hover:text-brand-600 dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white dark:hover:border-[#93C5FD]/60 dark:hover:bg-[#1E3A8A]/45"
              >
                Request Campus Quote
              </Link>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTED DUAL CTA: EVENT CREATOR & VENUE MARKETPLACE */}
        <section className="relative overflow-hidden rounded-[28px] border border-brand-200/70 bg-gradient-to-br from-[#EFF6FF] via-surface to-[#DBEAFE]/70 p-6 shadow-card dark:border-[#60A5FA]/35 dark:from-[#0B1224] dark:via-[#0F172A] dark:to-[#1E3A8A]/85 dark:shadow-[0_14px_44px_rgba(37,99,235,0.24)] sm:p-10 lg:p-12">
          {/* Layered Sapphire Gradient & Orbital Background Elements */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden">
            <div className="absolute -right-24 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.22)_0%,transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(59,130,246,0.32)_0%,transparent_68%)]" />
            <div className="absolute -bottom-24 -left-24 size-80 rounded-full bg-[radial-gradient(circle,rgba(96,165,250,0.22)_0%,transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(30,64,175,0.38)_0%,transparent_68%)]" />
            <div className="absolute inset-0 bg-dot-matrix opacity-70" />
            <svg
              className="absolute inset-0 h-full w-full opacity-30 dark:opacity-55"
              viewBox="0 0 1200 620"
              fill="none"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="gathering-arc-1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#1E40AF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gathering-arc-2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.4" />
                  <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M-80 480 C 260 220, 620 560, 1280 140"
                stroke="url(#gathering-arc-1)"
                strokeWidth="2.5"
              />
              <path
                d="M-40 540 C 340 280, 740 600, 1300 220"
                stroke="url(#gathering-arc-2)"
                strokeWidth="1.5"
              />
              <circle cx="1060" cy="110" r="190" stroke="url(#gathering-arc-2)" strokeWidth="1.25" />
            </svg>
            <FramingAlponaStage className="absolute inset-0 h-full w-full opacity-75 dark:opacity-95" />
          </div>

          <div className="relative z-10 space-y-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-[#60A5FA]">
                  For Hosts &amp; Managed Productions
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl text-balance">
                  Power Your Next Gathering with Ayojon
                </h2>
                <p className="max-w-[60ch] text-base leading-relaxed text-ink-muted text-pretty">
                  Whether you are self-publishing a campus festival or handing full production to Ayojon&apos;s managed event firm, we handle ticketing, decor, lighting, security, printings, and gate verification.
                </p>
              </div>
              <Link
                to="/services"
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-btn border border-line bg-surface/90 px-4 py-2.5 text-xs font-semibold text-ink backdrop-blur-sm transition hover:border-brand-300 hover:text-brand-600 dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white dark:hover:border-[#93C5FD]/60 sm:text-sm"
              >
                <span>Explore Host &amp; Production Hub</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* CTA 1: EVENT HOSTS & ORGANIZERS */}
              <div className="group relative flex flex-col overflow-hidden rounded-[20px] border border-brand-200/80 bg-gradient-to-br from-surface/95 via-surface/90 to-[#EFF6FF]/95 text-ink shadow-card backdrop-blur-md transition-all duration-200 hover:border-brand-500/45 hover:shadow-pop dark:border-[#60A5FA]/30 dark:from-[#09090B] dark:via-[#0F172A] dark:to-[#1E3A8A]/90 dark:text-white dark:shadow-[0_10px_32px_rgba(30,64,175,0.28)] dark:hover:border-[#93C5FD]/55">
                <div aria-hidden className="h-[3px] w-full shrink-0 bg-festive-ribbon" />
                {/* Internal Sapphire Radial Glow & Vertical Jali Rail */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <JaliVerticalPanel className="absolute inset-y-0 right-0 w-12 text-brand-500 opacity-20 dark:text-[#93C5FD] dark:opacity-45" />
                  <div className="absolute -right-16 -top-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16)_0%,transparent_70%)] blur-xl dark:bg-[radial-gradient(circle,rgba(96,165,250,0.28)_0%,transparent_70%)]" />
                  <svg className="absolute right-0 top-0 size-44 opacity-20 dark:opacity-45" viewBox="0 0 180 180" fill="none">
                    <circle cx="150" cy="30" r="95" stroke="#60A5FA" strokeWidth="1" />
                    <circle cx="150" cy="30" r="65" stroke="#3B82F6" strokeWidth="1" />
                  </svg>
                </div>

                <div className="relative z-10 flex flex-1 flex-col justify-between space-y-6 p-7 sm:p-9">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex size-12 items-center justify-center rounded-[14px] border border-brand-200 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-brand-600 shadow-xs dark:border-brand-500/35 dark:from-[#60A5FA]/25 dark:to-[#1E40AF]/30 dark:text-[#60A5FA]">
                        <Calendar className="size-6" />
                      </div>
                      <span className="rounded-full border border-brand-200 bg-brand-50/90 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-xs dark:border-white/15 dark:bg-white/10 dark:text-[#93C5FD]">
                        5% Self-Serve · 10% Managed
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-extrabold text-ink dark:text-white">Host &amp; Publish Your Event</h3>
                      <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-muted text-pretty dark:text-[#A1A1AA]">
                        Publish single or multi-track events, configure tier pricing in BDT, and reach enthusiastic attendees across Bangladesh.
                      </p>
                    </div>

                    <ul className="space-y-2.5 rounded-xl border border-brand-200/60 bg-surface/75 p-4 text-xs font-medium text-ink backdrop-blur-xs dark:border-white/10 dark:bg-white/[0.04] dark:text-white/90">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>Instant checkout via bKash, Nagad &amp; Cards with webhook verification</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>Encrypted offline QR passes sent straight to attendee digital wallets</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>Real-time attendee rosters, CSV export, and high-speed gate check-in scanner</span>
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-line/80 pt-4 dark:border-white/10 sm:flex-row">
                    <Link
                      to="/services?role=hosts"
                      className="btn-aurora group inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-btn px-5 py-3 text-sm font-semibold"
                    >
                      <span>Explore Host Solutions</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      to="/organizer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-line bg-surface/90 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-canvas-alt dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white dark:hover:border-[#93C5FD]/60 dark:hover:bg-[#1E3A8A]/45"
                    >
                      <span>Organizer Studio</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* CTA 2: FULL-SERVICE EVENT MANAGEMENT FIRM */}
              <div className="group relative flex flex-col overflow-hidden rounded-[20px] border border-brand-200/80 bg-gradient-to-br from-surface/95 via-surface/90 to-[#EFF6FF]/95 shadow-card backdrop-blur-md transition-all duration-200 hover:border-brand-500/45 hover:shadow-pop dark:border-[#60A5FA]/30 dark:from-[#18181B]/95 dark:via-[#18181B]/90 dark:to-[#172554]/60 dark:shadow-[0_10px_32px_rgba(30,64,175,0.28)] dark:hover:border-[#93C5FD]/55">
                <div aria-hidden className="h-[3px] w-full shrink-0 bg-festive-ribbon" />
                {/* Internal Sapphire Radial Glow & Corner Arcs */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <JaliVerticalPanel className="absolute inset-y-0 right-0 w-12 text-brand-500 opacity-20 dark:text-[#93C5FD] dark:opacity-45" />
                  <div className="absolute -bottom-16 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16)_0%,transparent_70%)] blur-xl dark:bg-[radial-gradient(circle,rgba(96,165,250,0.22)_0%,transparent_70%)]" />
                  <svg className="absolute bottom-0 right-0 size-44 opacity-20 dark:opacity-45" viewBox="0 0 180 180" fill="none">
                    <circle cx="150" cy="150" r="95" stroke="#3B82F6" strokeWidth="1" />
                    <circle cx="150" cy="150" r="65" stroke="#60A5FA" strokeWidth="1" />
                  </svg>
                </div>

                <div className="relative z-10 flex flex-1 flex-col justify-between space-y-6 p-7 sm:p-9">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex size-12 items-center justify-center rounded-[14px] border border-brand-200 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-brand-600 dark:border-brand-500/30 dark:from-[#1E3A8A]/40 dark:to-[#172554]/60 dark:text-[#60A5FA]">
                        <Layers className="size-6" />
                      </div>
                      <span className="rounded-full border border-brand-200 bg-brand-50/90 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-500/25 dark:bg-brand-600/15 dark:text-[#93C5FD]">
                        New · Managed Firm
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-extrabold text-ink">Full-Service Event Management</h3>
                      <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-muted text-pretty">
                        Let Ayojon handle everything end-to-end under one itemized quotation — from venue decoration, lighting, security, tables &amp; chairs, and printings to ticket keeping and gate maintenance.
                      </p>
                    </div>

                    <ul className="space-y-2.5 rounded-xl border border-brand-200/60 bg-surface/75 p-4 text-xs font-medium text-ink backdrop-blur-xs dark:border-white/10 dark:bg-white/[0.03]">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>Venue decoration, stage lighting, AV sound, tables, chairs &amp; printings</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>Trained security, crowd marshals, ticket keeping &amp; gate maintenance</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600 dark:text-[#60A5FA]" />
                        <span>12% management fee (8% Campus/Enterprise) · 30% / 50% / 20% milestones</span>
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2.5 border-t border-line/80 pt-4 dark:border-white/10">
                    <Link
                      to="/services#quote-builder"
                      className="btn-aurora group inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-btn px-5 py-3 text-sm font-semibold"
                    >
                      <span>Request a Quotation</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      to="/services"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-line bg-surface/90 px-4 py-3 text-sm font-semibold text-ink transition hover:bg-canvas-alt dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white dark:hover:border-[#93C5FD]/60 dark:hover:bg-[#1E3A8A]/45"
                    >
                      <span>Explore Services</span>
                    </Link>
                    <Link
                      to="/ai-event-assistant"
                      className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-btn border border-line bg-surface/90 px-4 py-3 text-sm font-semibold text-ink transition hover:bg-canvas-alt dark:border-[#60A5FA]/35 dark:bg-[#1E293B]/80 dark:text-white dark:hover:border-[#93C5FD]/60 dark:hover:bg-[#1E3A8A]/45"
                    >
                      <Sparkles className="size-4 text-brand-600 dark:text-[#60A5FA]" />
                      <span>AI Planner</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
