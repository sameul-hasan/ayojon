import React from "react";
import { Link } from "@/components/ui/Link";
import {
  ArrowRight,
  Heart,
  Megaphone,
  Music,
  PartyPopper,
  QrCode,
  Sparkles,
  Ticket,
  Calendar,
  Users,
  CheckCircle2,
  Building2,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  Smartphone,
  MapPin,
  Activity,
  Layers,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventSearch } from "@/components/marketplace/EventSearch";
import { CategoryCard } from "@/components/marketplace/CategoryCard";
import { EventGrid } from "@/components/marketplace/EventCard";
import { NearYou } from "@/components/marketplace/NearYou";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { usePublicCatalog } from "@/lib/client-api";
import { eventHref, type PublicEvent } from "@/lib/public-events-shared";
import { formatBDT } from "@/lib/ui/cn";
import { demoEventImage } from "@/components/marketplace/categoryStyle";

function Section({
  id,
  title,
  subtitle,
  href,
  children,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
        </div>
        {href && (
          <Link to={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const BD_QUICK_HUBS = [
  { label: "Dhaka", href: "/events?city=Dhaka" },
  { label: "Chattogram", href: "/events?city=Chattogram" },
  { label: "Sylhet", href: "/events?city=Sylhet" },
  { label: "Campus Fest", href: "/events?category=university-clubs" },
  { label: "Free Entry", href: "/events?price=free" },
];

function Hero({
  cities,
  slides,
}: {
  cities: string[];
  slides: PublicEvent[];
}) {
  const [slideIdx, setSlideIdx] = React.useState(0);
  const [dhakaTime, setDhakaTime] = React.useState(() =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: "Asia/Dhaka",
    })
  );

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setDhakaTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
          timeZone: "Asia/Dhaka",
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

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
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-volt-cta px-6 py-3 text-sm font-extrabold shadow-pop transition"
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

        {/* Live Dhaka BST Clock & Quick Hub Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted mr-1">Popular hubs:</span>
            {BD_QUICK_HUBS.map((hub) => (
              <Link
                key={hub.label}
                to={hub.href}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink hover:border-brand-600 hover:text-brand-600 transition-colors"
              >
                {hub.label}
              </Link>
            ))}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-xs font-semibold text-ink tabular-nums">
            <Clock className="size-3.5 text-brand-600" aria-hidden />
            <span className="text-ink-muted">Dhaka (BST)</span>
            <span className="font-mono font-bold text-ink">{dhakaTime}</span>
          </div>
        </div>
      </div>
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

  const [quickFilter, setQuickFilter] = React.useState<"all" | "free" | "online" | "dhaka">("all");

  const featured = events.filter((e) => e.isFeatured);
  const popular = React.useMemo(() => {
    const sorted = [...events].sort((a, b) => b.popularity - a.popularity);
    if (quickFilter === "free") return sorted.filter((e) => e.minPriceMinor === 0).slice(0, 6);
    if (quickFilter === "online") return sorted.filter((e) => e.isOnline).slice(0, 6);
    if (quickFilter === "dhaka") return sorted.filter((e) => !e.isOnline && e.city.toLowerCase() === "dhaka").slice(0, 6);
    return sorted.slice(0, 6);
  }, [events, quickFilter]);
  const soonest = [...events].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()).slice(0, 6);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNavbar activeHref="/" />

      <Hero cities={cities} slides={featured.length > 0 ? featured.slice(0, 5) : popular.slice(0, 5)} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 py-8">
        {/* POPULAR EXPERIENCES FIRST (Mobbin Direction A: Eventbrite / Meetup / Luma) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
                Popular Experiences
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
                Most-viewed and highly anticipated events across Bangladesh
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="Quick event filter" className="inline-flex items-center gap-1 rounded-btn border border-line bg-surface p-1">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "free", label: "Free Entry" },
                    { id: "online", label: "Online" },
                    { id: "dhaka", label: "Dhaka" },
                  ] as const
                ).map((pill) => {
                  const active = quickFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setQuickFilter(pill.id)}
                      className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-festive-cta text-white shadow-xs"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <Link
                to="/events?sort=popularity"
                className="inline-flex items-center gap-1 px-2 text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 group transition"
              >
                <span>View all</span>
                <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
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
                Show all popular events
              </button>
            </div>
          )}
        </section>

        {/* CATEGORIES SECTION */}
        <section id="categories" className="scroll-mt-20 border-t border-line pt-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
                Browse by Category
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
                Explore verified events across all categories
              </p>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 group transition"
            >
              <span>All events</span>
              <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {homeCategories.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        </section>

        {/* HAPPENING SOON */}
        <Section title="Happening Soon" subtitle="Gatherings taking place in the next few days" href="/events?sort=soonest">
          <EventGrid events={soonest} categories={categories} />
        </Section>

        {/* NEAR YOU */}
        {events.length > 0 && <NearYou events={events} categories={categories} />}

        {/* EXPLORE LOCAL HUBS IN BANGLADESH (Luma-inspired local discovery grid) */}
        <section className="space-y-4 border-t border-line pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
                Explore Local Hubs
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
                Browse gatherings by city across Bangladesh
              </p>
            </div>
            <Link
              to="/events"
              className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              <span>All cities</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { name: "Dhaka", bn: "ঢাকা" },
              { name: "Chattogram", bn: "চট্টগ্রাম" },
              { name: "Sylhet", bn: "সিলেট" },
              { name: "Rajshahi", bn: "রাজশাহী" },
              { name: "Khulna", bn: "খুলনা" },
              { name: "Online", bn: "অনলাইন" },
            ].map((hub) => {
              const count =
                hub.name === "Online"
                  ? events.filter((e) => e.isOnline).length
                  : events.filter((e) => !e.isOnline && e.city.toLowerCase() === hub.name.toLowerCase()).length;
              return (
                <Link
                  key={hub.name}
                  to={hub.name === "Online" ? "/events?q=online" : `/events?city=${encodeURIComponent(hub.name)}`}
                  className="group flex items-center gap-3 rounded-card border border-line bg-surface p-3.5 shadow-card transition-all duration-150 hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-pop"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-brand-200 bg-brand-50 text-sm font-bold text-brand-700 dark:text-brand-500 transition-colors group-hover:bg-festive-cta group-hover:text-white group-hover:border-transparent">
                    {hub.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink group-hover:text-brand-600 transition-colors">
                      {hub.name}
                    </p>
                    <p className="text-[11px] font-medium text-ink-muted tabular-nums">
                      <span lang="bn">{hub.bn}</span> · {count} {count === 1 ? "event" : "events"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* HIGHLIGHTED DUAL CTA: EVENT CREATOR & VENUE MARKETPLACE */}
        <section className="space-y-8 pt-8 border-t border-line">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                For Hosts, Venues &amp; Vendors
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl text-balance">
                Power Your Next Gathering with Ayojon
              </h2>
              <p className="max-w-[60ch] text-base text-ink-muted leading-relaxed text-pretty">
                Whether you are organizing a university festival or booking a premier auditorium in Dhaka, we streamline ticketing, venues, and gate verification.
              </p>
            </div>
            <Link
              to="/partners"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-btn border border-line bg-surface px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-600 transition group"
            >
              <span>Explore Hosts &amp; Vendors Hub</span>
              <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* CTA 1: EVENT HOSTS & ORGANIZERS (Dark Sapphire Showcase) */}
            <div className="group relative overflow-hidden rounded-[20px] border border-[#27272A] bg-sapphire-dark text-white shadow-pop transition-all duration-200 flex flex-col">
              <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-[14px] border border-brand-500/30 bg-brand-600/20 text-[#60A5FA]">
                      <Calendar className="size-6" />
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#60A5FA]">
                      ৳0 Initial Setup Fee
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-extrabold text-white">Host &amp; Publish Your Event</h3>
                    <p className="mt-2 max-w-[56ch] text-sm text-[#A1A1AA] leading-relaxed text-pretty">
                      Publish single or multi-track events, configure tier pricing in BDT, and reach enthusiastic attendees across Bangladesh.
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-1 text-xs font-medium text-white/90">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-[#60A5FA] shrink-0" />
                      <span>Instant checkout via bKash, Nagad &amp; Cards with webhook verification</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-[#60A5FA] shrink-0" />
                      <span>Encrypted offline QR passes sent straight to attendee digital wallets</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-[#60A5FA] shrink-0" />
                      <span>Real-time attendee rosters, CSV export, and high-speed gate check-in scanner</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                  <Link
                    to="/partners?role=hosts"
                    className="inline-flex flex-1 min-h-12 items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.28)] hover:brightness-[1.06] transition-all group"
                  >
                    <span>Explore Host Solutions</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    to="/organizer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
                  >
                    <span>Organizer Studio</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* CTA 2: VENUES & PRODUCTION PARTNERS */}
            <div className="group relative overflow-hidden rounded-[20px] border border-line bg-surface shadow-card hover:border-brand-500/40 hover:shadow-pop transition-all duration-200 flex flex-col">
              <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-[14px] border border-brand-200 bg-brand-50 text-brand-600">
                      <Building2 className="size-6" />
                    </div>
                    <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:text-brand-500">
                      Direct Venue RFQs
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-extrabold text-ink">Discover Premier Event Venues</h3>
                    <p className="mt-2 max-w-[56ch] text-sm text-ink-muted leading-relaxed text-pretty">
                      Find auditoriums, convention centers, and university halls. Or submit an RFQ to receive competitive itemized quotes from certified production crews.
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-1 text-xs font-medium text-ink">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-brand-600 shrink-0" />
                      <span>Certified acoustical isolation, central AC, and 200kVA generator backup</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-brand-600 shrink-0" />
                      <span>Direct quotation bidding with stage lighting, sound, and catering vendors</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-brand-600 shrink-0" />
                      <span>Secure escrow date lock with guaranteed venue availability</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-line flex flex-wrap gap-2.5">
                  <Link
                    to="/partners?role=vendors"
                    className="inline-flex flex-1 min-h-12 items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(59,130,246,0.18)] hover:brightness-[1.06] transition-all group"
                  >
                    <span>Partner with Ayojon</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    to="/venues"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink hover:bg-canvas-alt transition"
                  >
                    <span>Browse Venues</span>
                  </Link>
                  <Link
                    to="/ai-event-assistant"
                    className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-btn border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink hover:bg-canvas-alt transition"
                  >
                    <Sparkles className="size-4 text-brand-600" />
                    <span>AI Planner</span>
                  </Link>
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
