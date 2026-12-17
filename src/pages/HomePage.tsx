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
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventSearch } from "@/components/marketplace/EventSearch";
import { CategoryCard } from "@/components/marketplace/CategoryCard";
import { EventGrid } from "@/components/marketplace/EventCard";
import { CategoryStrip } from "@/components/marketplace/CategoryStrip";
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
  spotlight,
}: {
  cities: string[];
  spotlight?: PublicEvent;
}) {
  const spotlightPrice =
    spotlight?.minPriceMinor === 0
      ? "Free Entry"
      : spotlight?.minPriceMinor
        ? `From ${formatBDT(spotlight.minPriceMinor)}`
        : "Tickets open";

  return (
    <section className="border-b border-line bg-festive-wash bg-dot-matrix">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-6">
            <div className="space-y-3">
              <h1 className="text-[clamp(2.1rem,1.35rem+2.7vw,3.45rem)] font-black leading-[1.06] tracking-tight text-ink text-balance">
                Every Gathering in Bangladesh,{" "}
                <span className="text-festive-gradient font-black">One Pass Away.</span>
              </h1>
              <p className="max-w-[54ch] text-base sm:text-lg text-ink-muted leading-relaxed text-pretty">
                Discover concerts, campus fests, tech summits, and verified venues across Bangladesh—with instant bKash, Nagad &amp; offline QR passes.
              </p>
            </div>

            <div className="max-w-2xl">
              <EventSearch cities={cities} compact />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-ink-muted mr-1">Popular hubs:</span>
              {BD_QUICK_HUBS.map((hub) => (
                <Link
                  key={hub.label}
                  to={hub.href}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                >
                  {hub.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="size-3.5 text-brand-600" aria-hidden />
                <span>bKash, Nagad &amp; Cards</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-brand-600" aria-hidden />
                <span>Offline QR gate passes</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-3.5 text-brand-600" aria-hidden />
                <span>Verified partner venues</span>
              </span>
            </div>
          </div>

          {/* Spotlight Event Preview Card (Tickify Deep Pine + Volt-Lime stage) */}
          {spotlight ? (
            <article className="group relative overflow-hidden rounded-3xl border border-pine-800 bg-pine-900 text-white shadow-pop transition-all duration-200 hover:border-volt-400/50">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-pine-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spotlight.coverImageUrl || demoEventImage(spotlight.categoryId)}
                  alt={spotlight.title}
                  className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pine-950/90 via-black/35 to-transparent" />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-coral px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
                    <Sparkles className="size-3" aria-hidden />
                    Spotlight in {spotlight.isOnline ? "Online" : spotlight.city}
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-volt-400">
                    {spotlight.categoryName}
                  </p>
                  <h2 className="mt-0.5 line-clamp-2 font-display text-xl font-extrabold leading-snug">
                    {spotlight.title}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-pine-900 p-5">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold text-white tabular-nums">
                    {new Date(spotlight.startsAt).toLocaleString("en-GB", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "Asia/Dhaka",
                    })}
                  </p>
                  <p className="truncate text-xs text-white/75">
                    {spotlight.isOnline
                      ? "Live Virtual Stream"
                      : [spotlight.venueName, spotlight.city].filter(Boolean).join(", ")}
                  </p>
                </div>

                <Link
                  to={eventHref(spotlight)}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-btn bg-volt-cta px-4 py-2 text-xs font-extrabold shadow-sm transition"
                >
                  <span>{spotlightPrice} · Book Pass</span>
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          ) : (
            <div className="rounded-3xl border border-line bg-surface/80 p-8 shadow-card">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                  <QrCode className="size-3.5" aria-hidden />
                  Instant Digital Pass
                </span>
                <h2 className="font-display text-xl font-bold text-ink">
                  Built for Dhaka &amp; Campus Gatherings
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Skip paper rosters and slow cash queues. Book in BDT with bKash or Nagad and scan offline QR passes at the gate.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function MoodPlannerBar() {
  const [vibe, setVibe] = React.useState("");
  const [city, setCity] = React.useState("");

  const buildPlanHref = () => {
    const qs = new URLSearchParams();
    if (vibe === "free") {
      qs.set("price", "free");
    } else if (vibe) {
      qs.set("category", vibe);
    }
    if (city === "online") {
      qs.set("q", "online");
    } else if (city) {
      qs.set("city", city);
    }
    const str = qs.toString();
    return str ? `/events?${str}` : "/events";
  };

  return (
    <section
      aria-label="Event mood planner"
      className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-semibold text-ink">
          <span className="text-ink-muted">Not sure where to go? I&apos;m looking for</span>
          <select
            aria-label="Select event vibe"
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            className="rounded-lg border border-line bg-canvas-alt px-3 py-1.5 text-sm font-bold text-brand-600 focus:border-brand-600 focus:outline-none cursor-pointer"
          >
            <option value="">any vibe</option>
            <option value="tech-workshops">tech &amp; AI</option>
            <option value="university-clubs">campus fest</option>
            <option value="conferences">conferences</option>
            <option value="cultural-festivals">cultural &amp; music</option>
            <option value="free">free entry</option>
          </select>
          <span className="text-ink-muted">in</span>
          <select
            aria-label="Select city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-line bg-canvas-alt px-3 py-1.5 text-sm font-bold text-brand-600 focus:border-brand-600 focus:outline-none cursor-pointer"
          >
            <option value="">anywhere in BD</option>
            <option value="Dhaka">Dhaka</option>
            <option value="Chattogram">Chattogram</option>
            <option value="Sylhet">Sylhet</option>
            <option value="Rajshahi">Rajshahi</option>
            <option value="online">online</option>
          </select>
        </div>

        <Link
          to={buildPlanHref()}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-btn bg-volt-cta px-4 py-2 text-xs font-extrabold shadow-xs transition"
        >
          <span>Find my plan</span>
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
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
            <p className="text-sm font-medium text-ink-muted">Loading Aayojon experiences...</p>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const featured = events.filter((e) => e.isFeatured);
  const popular = [...events].sort((a, b) => b.popularity - a.popularity).slice(0, 6);
  const soonest = [...events].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()).slice(0, 6);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNavbar activeHref="/" />

      <Hero cities={cities} spotlight={featured[0] || popular[0] || events[0]} />

      {categories.length > 0 && <CategoryStrip categories={categories} />}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 py-10">
        {/* MOOD PLANNER (Bick Foundation / Tickify conversational discovery) */}
        <MoodPlannerBar />

        {/* CATEGORIES SECTION */}
        <section id="categories" className="scroll-mt-20">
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {homeCategories.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        </section>

        {/* POPULAR EXPERIENCES */}
        <Section title="Popular Experiences" subtitle="Most-viewed and highly anticipated events" href="/events?sort=popularity">
          <EventGrid events={popular} categories={categories} />
        </Section>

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
              { name: "Dhaka", bn: "ঢাকা", tone: "bg-teal-50 text-teal-700 border-teal-200" },
              { name: "Chattogram", bn: "চট্টগ্রাম", tone: "bg-sky-50 text-sky-700 border-sky-200" },
              { name: "Sylhet", bn: "সিলেট", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
              { name: "Rajshahi", bn: "রাজশাহী", tone: "bg-amber-50 text-amber-700 border-amber-200" },
              { name: "Khulna", bn: "খুলনা", tone: "bg-rose-50 text-rose-700 border-rose-200" },
              { name: "Online", bn: "অনলাইন", tone: "bg-slate-100 text-slate-700 border-slate-200" },
            ].map((hub) => {
              const count =
                hub.name === "Online"
                  ? events.filter((e) => e.isOnline).length
                  : events.filter((e) => !e.isOnline && e.city.toLowerCase() === hub.name.toLowerCase()).length;
              return (
                <Link
                  key={hub.name}
                  to={hub.name === "Online" ? "/events?q=online" : `/events?city=${encodeURIComponent(hub.name)}`}
                  className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs transition hover:border-brand-500 hover:shadow-card"
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${hub.tone}`}
                  >
                    {hub.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink group-hover:text-brand-700">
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
        <section className="space-y-8 pt-6 border-t border-line">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-wide text-ink-muted">
              Organizer &amp; Venue Solutions
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl text-balance">
              Power Your Next Gathering with Aayojon
            </h2>
            <p className="max-w-[60ch] text-base text-ink-muted leading-relaxed text-pretty">
              Whether you are organizing a university festival or booking a premier auditorium in Dhaka, we streamline ticketing, venues, and gate verification.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* CTA 1: EVENT ORGANIZER STUDIO */}
            <div className="group relative overflow-hidden rounded-3xl border border-line bg-surface shadow-card hover:border-brand-200 hover:shadow-pop transition-all duration-200 flex flex-col">
              <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 text-brand-700">
                      <Calendar className="size-6" />
                    </div>
                    <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                      ৳0 Initial Setup Fee
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-ink">Host &amp; Publish Your Event</h3>
                    <p className="mt-2 max-w-[56ch] text-sm text-ink-muted leading-relaxed text-pretty">
                      Publish single or multi-track events, configure tier pricing in BDT, and reach enthusiastic attendees across Bangladesh.
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-1 text-xs font-medium text-ink">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Instant checkout via bKash, Nagad &amp; Cards with webhook verification</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Encrypted offline QR passes sent straight to attendee digital wallets</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Real-time attendee rosters, CSV export, and high-speed gate check-in scanner</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-line">
                  <Link
                    to="/organizer"
                    className="inline-flex w-full min-h-12 items-center justify-center gap-2.5 rounded-xl bg-festive-cta py-3 text-sm font-semibold text-white shadow-sm hover:brightness-[1.06] hover:shadow-md transition-all group"
                  >
                    <span>Launch Organizer Studio</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>

            {/* CTA 2: VENUE & PRODUCTION MARKETPLACE */}
            <div className="group relative overflow-hidden rounded-3xl border border-line bg-surface shadow-card hover:border-brand-200 hover:shadow-pop transition-all duration-200 flex flex-col">
              <div aria-hidden className="h-[3px] w-full bg-brand-600 shrink-0" />
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-2xl border border-pink-200 bg-pink-50 text-pink-700">
                      <Building2 className="size-6" />
                    </div>
                    <span className="rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-700">
                      Direct Venue RFQs
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-ink">Discover Premier Event Venues</h3>
                    <p className="mt-2 max-w-[56ch] text-sm text-ink-muted leading-relaxed text-pretty">
                      Find auditoriums, convention centers, and university halls. Or submit an RFQ to receive competitive itemized quotes from certified production crews.
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-1 text-xs font-medium text-ink">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Certified acoustical isolation, central AC, and 200kVA generator backup</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Direct quotation bidding with stage lighting, sound, and catering vendors</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Secure escrow date lock with guaranteed venue availability</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-line flex flex-col sm:flex-row gap-3">
                  <Link
                    to="/venues"
                    className="inline-flex flex-1 min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 transition-all group"
                  >
                    <span>Browse Venues</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    to="/ai-event-assistant"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-canvas-alt transition"
                  >
                    <Sparkles className="size-4 text-brand-600" />
                    <span>AI Assistant</span>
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
