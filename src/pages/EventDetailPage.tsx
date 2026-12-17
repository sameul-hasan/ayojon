import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "@/components/ui/Link";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Flag,
  Globe,
  Mail,
  MapPin,
  Mic2,
  RotateCcw,
  Sparkles,
  Tag,
  Ticket,
  Users,
  Video,
  X,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { BookingPanel } from "@/components/event/BookingPanel";
import { ShareButton } from "@/components/event/ShareButton";
import { FavoriteButton } from "@/components/marketplace/FavoriteButton";
import { EventCard } from "@/components/marketplace/EventCard";
import { categoryIcon, demoEventImage } from "@/components/marketplace/categoryStyle";
import { clientSubmitAbuseReport, useEventDetail } from "@/lib/client-api";
import type { PublicEventDetail } from "@/lib/public-events-shared";
import { useAuth } from "@/lib/firebase/auth-context";
import { buildGoogleCalendarUrl, downloadEventIcs } from "@/lib/calendar";
import {
  buildCanonicalPlatformUrl,
  buildEventSubdomainUrl,
  defaultEventCname,
} from "@/lib/domain-routing";
import { formatBDT } from "@/lib/ui/cn";

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", ...opts });

export function EventDetailPage({
  forcedSlug,
  preloadedEvent,
  isSubdomainMicrosite = false,
}: {
  forcedSlug?: string;
  preloadedEvent?: PublicEventDetail | null;
  isSubdomainMicrosite?: boolean;
} = {}) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const effectiveSlug = forcedSlug || slug || "";
  const { eventDetail: event, loading, error } = useEventDetail(effectiveSlug, preloadedEvent);

  const [copiedCname, setCopiedCname] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Misleading or inaccurate details");
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    if (event?.title) {
      document.title = `${event.title} | Aayojon`;
    } else {
      document.title = "Event Details | Aayojon";
    }
  }, [event?.title]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    if (!currentUser?.uid) {
      navigate(`/login?redirect=${encodeURIComponent(`/events/${event.slug}`)}`);
      return;
    }
    setReporting(true);
    try {
      await clientSubmitAbuseReport({
        eventId: event.id,
        reporterId: currentUser.uid,
        reporterEmail: currentUser.email || "",
        reason: reportReason,
        details: reportDetails,
      });
      setReportStatus("Thank you. Your safety report has been queued for Platform Trust review.");
      setReportDetails("");
      setTimeout(() => {
        setReportOpen(false);
        setReportStatus(null);
      }, 1800);
    } catch (err: any) {
      setReportStatus(err?.message || "Could not submit report.");
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <PublicNavbar />
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 rounded-full border-3 border-brand-600 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-ink-muted">Loading event details...</p>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-canvas">
        <PublicNavbar />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="size-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <Ticket className="size-8" />
          </div>
          <h1 className="text-2xl font-bold text-ink">Event Not Found</h1>
          <p className="mt-2 text-sm text-ink-muted">The requested event could not be found or has been unlisted.</p>
          <div className="mt-6">
            <Link
              to="/events"
              className="rounded-btn bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse All Events
            </Link>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const CategoryIcon = categoryIcon(event.categoryId || "");
  const fullDate = fmt(event.startsAt, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeRange = `${fmt(event.startsAt, {
    hour: "numeric",
    minute: "2-digit",
  })} – ${fmt(event.endsAt, { hour: "numeric", minute: "2-digit" })}`;

  const startingPrice = event.minPriceMinor;
  const eventCname = event.customCname || defaultEventCname(event.slug);
  const publicSubdomainUrl = buildEventSubdomainUrl({
    slug: event.slug,
    custom_cname: eventCname,
  });

  const handleCopyCname = async () => {
    try {
      await navigator.clipboard.writeText(publicSubdomainUrl);
      setCopiedCname(true);
      setTimeout(() => setCopiedCname(false), 2000);
    } catch {
      // ignore clipboard unavailability
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNavbar activeHref="/events" />

      {/* BACK NAVIGATION */}
      <div className="border-b border-line bg-surface/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to={isSubdomainMicrosite ? buildCanonicalPlatformUrl("/events") : "/events"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition"
          >
            <ArrowLeft className="size-3.5" />{" "}
            {isSubdomainMicrosite ? "All Events on Aayojon" : "Back to explore"}
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCname}
              title={`Copy direct event link (${publicSubdomainUrl})`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-brand-50/70 px-3 py-1 font-mono text-[11px] font-semibold text-brand-700 hover:bg-brand-100/70 transition cursor-pointer"
            >
              <Globe className="size-3" aria-hidden />
              <span>{eventCname}</span>
              {copiedCname ? (
                <Check className="size-3 text-emerald-700" aria-hidden />
              ) : (
                <Copy className="size-3 opacity-75" aria-hidden />
              )}
            </button>
            <ShareButton title={event.title} url={publicSubdomainUrl} />
            <FavoriteButton eventId={event.id} title={event.title} />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* MAIN CONTENT (LEFT) */}
          <div className="space-y-8 lg:col-span-8">
            {/* HERO BANNER */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-canvas-alt shadow-card border border-line">
              <img
                src={event.coverImageUrl || demoEventImage(event.categoryId || "")}
                alt={event.title}
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white mb-2">
                  <CategoryIcon className="size-3.5" />
                  <span>{event.categoryName}</span>
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">{event.title}</h1>
                <p className="mt-2 text-sm sm:text-base text-white/90 line-clamp-2">{event.tagline}</p>
              </div>
            </div>

            {/* KEY METRICS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs">
                <div className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <CalendarDays className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-ink-muted">Date & Time</div>
                  <div className="text-sm font-bold text-ink mt-0.5">{fullDate}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{timeRange} (BST)</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() =>
                        downloadEventIcs(
                          {
                            uid: event.id,
                            title: event.title,
                            description: event.tagline,
                            startsAt: event.startsAt,
                            endsAt: event.endsAt,
                            location: `${event.venueName}, ${event.address}`,
                          },
                          `${event.slug}.ics`
                        )
                      }
                      className="inline-flex items-center gap-1 text-brand-600 hover:underline cursor-pointer"
                    >
                      <CalendarPlus className="size-3" />
                      <span>Download .ics</span>
                    </button>
                    <span className="text-ink-muted">·</span>
                    <a
                      href={buildGoogleCalendarUrl({
                        uid: event.id,
                        title: event.title,
                        description: event.tagline,
                        startsAt: event.startsAt,
                        endsAt: event.endsAt,
                        location: `${event.venueName}, ${event.address}`,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 hover:underline"
                    >
                      Google Calendar
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <MapPin className="size-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink-muted">Location</div>
                  <div className="text-sm font-bold text-ink mt-0.5">{event.venueName}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{event.address}</div>
                  {!event.isOnline && (event.venueName || event.address) && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [event.venueName, event.address, event.city, "Bangladesh"].filter(Boolean).join(", ")
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-ink">About This Event</h2>
              <div className="prose prose-sm max-w-none text-ink-muted leading-relaxed whitespace-pre-line">
                {event.description}
              </div>
            </div>

            {/* AGENDA */}
            {event.agenda && event.agenda.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-ink">Event Schedule & Agenda</h2>
                <div className="divide-y divide-line/60">
                  {event.agenda.map((item, idx) => (
                    <div key={idx} className="py-3 flex items-start gap-4">
                      <span className="font-mono text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                        {item.time}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-ink">{item.title}</div>
                        {item.speaker && <div className="text-xs text-ink-muted mt-0.5">Speaker: {item.speaker}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FEATURED SPEAKERS */}
            {event.speakers && event.speakers.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                  <Mic2 className="size-5 text-brand-600" />
                  <span>Featured Speakers & Guests</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {event.speakers.map((sp, idx) => (
                    <div key={idx} className="flex items-start gap-3 rounded-xl border border-line bg-canvas-alt/60 p-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                        {sp.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">{sp.name}</p>
                        <p className="text-xs text-ink-muted">{sp.role}</p>
                        {sp.org && <p className="text-[11px] font-medium text-brand-700 mt-0.5">{sp.org}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OFFICIAL SPONSORS */}
            {event.sponsors && event.sponsors.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                  <Award className="size-5 text-amber-600" />
                  <span>Official Event Partners & Sponsors</span>
                </h2>
                <div className="flex flex-wrap gap-3">
                  {event.sponsors.map((sp) => (
                    <div key={sp.id} className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5">
                      <p className="text-sm font-bold text-ink">{sp.companyName}</p>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">{sp.tier}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORGANIZER, TAGS & POLICIES */}
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="size-4 text-brand-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Hosted By</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-bold text-ink">{event.organizerName}</h3>
                    {event.organizerVerified && (
                      <BadgeCheck className="size-4 text-brand-600" aria-label="Verified organizer" />
                    )}
                  </div>
                  <p className="text-xs text-ink-muted max-w-xl">{event.organizerDescription}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-btn border border-line bg-canvas-alt px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-danger hover:border-rose-300 transition cursor-pointer"
                >
                  <Flag className="size-3.5" />
                  <span>Report Event</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <RotateCcw className="size-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-ink">Refund & Cancellation Policy</p>
                    <p className="text-ink-muted mt-0.5">{event.refundPolicy}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="size-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-ink">Organizer Contact</p>
                    <a href={`mailto:${event.contactEmail}`} className="text-brand-600 hover:underline mt-0.5 block">
                      {event.contactEmail}
                    </a>
                  </div>
                </div>
              </div>

              {event.tags && event.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  <Tag className="size-3.5 text-ink-muted mr-1" />
                  {event.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/events?q=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-line bg-canvas-alt px-2.5 py-0.5 text-[11px] font-medium text-ink-muted hover:border-brand-300 hover:text-brand-700"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* RELATED EVENTS */}
            {event.related && event.related.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-ink">More Events You Might Like</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {event.related.map((rel) => (
                    <EventCard key={rel.id} event={rel} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR BOOKING PANEL (RIGHT) */}
          <div className="lg:col-span-4">
            <div className="sticky top-20 space-y-6">
              <BookingPanel
                eventId={event.id}
                tickets={event.tickets}
                checkoutHref={
                  isSubdomainMicrosite ? "/checkout" : `/events/${event.slug}/checkout`
                }
                ended={event.hasEnded}
              />
            </div>
          </div>
        </div>
      </main>

      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-pop space-y-4">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
              aria-label="Close report modal"
            >
              <X className="size-4" />
            </button>
            <div>
              <h3 className="text-lg font-bold text-ink">Report This Event</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Flag suspicious ticketing, misleading venue info, or policy violations to Aayojon Trust &amp; Safety.
              </p>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-ink mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
                >
                  <option>Misleading or inaccurate details</option>
                  <option>Fraudulent / unauthorized ticketing</option>
                  <option>Prohibited or unsafe content</option>
                  <option>Spam or duplicate listing</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">Additional Details</label>
                <textarea
                  rows={3}
                  required
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share context so Platform Admins can investigate..."
                  className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
                />
              </div>
              {reportStatus && (
                <p className="rounded-lg bg-brand-50 border border-brand-200 p-2.5 text-xs font-semibold text-brand-700">
                  {reportStatus}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-btn border border-line px-3.5 py-2 font-semibold text-ink-muted hover:bg-canvas-alt cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reporting}
                  className="rounded-btn bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {reporting ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE STICKY BOOKING BAR (Eventbrite/Posh mobile UX) */}
      {!event.hasEnded && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-md shadow-pop lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted truncate">{event.title}</p>
              <p className="text-sm font-extrabold text-brand-700 tabular-nums">
                {startingPrice === 0
                  ? "Free Entry"
                  : startingPrice !== null
                    ? `From ${formatBDT(startingPrice)}`
                    : "Tickets open"}
              </p>
            </div>
            <a
              href="#booking"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-btn bg-festive-cta px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-[1.06]"
            >
              <Ticket className="size-3.5" aria-hidden />
              <span>Select Tickets</span>
            </a>
          </div>
        </div>
      )}

      <div className="pb-16 lg:pb-0">
        <PublicFooter />
      </div>
    </div>
  );
}
