import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, Globe, Sparkles } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { EventGrid } from "@/components/marketplace/EventCard";
import { EventDetailPage } from "@/pages/EventDetailPage";
import { useHostnameTenant } from "@/lib/client-api";
import { buildCanonicalPlatformUrl } from "@/lib/domain-routing";

function cleanTenantQuery(search: string): string {
  if (!search) return "";
  try {
    const params = new URLSearchParams(search);
    params.delete("__cname");
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  } catch {
    return search;
  }
}

export function TenantSubdomainShell({ tenantHost }: { tenantHost: string }) {
  const location = useLocation();
  const { loading, resolution, orgCatalogEvents, categories } = useHostnameTenant(tenantHost);
  const cleanSearch = cleanTenantQuery(location.search);

  useEffect(() => {
    if (location.pathname === "/") return;

    if (location.pathname === "/checkout" || location.pathname.endsWith("/checkout")) {
      if (loading) return;
      if (resolution?.kind === "EVENT") {
        window.location.replace(
          buildCanonicalPlatformUrl(`/events/${resolution.event.slug}/checkout${cleanSearch}`)
        );
      } else {
        window.location.replace(buildCanonicalPlatformUrl(`/events${cleanSearch}`));
      }
      return;
    }

    window.location.replace(buildCanonicalPlatformUrl(`${location.pathname}${cleanSearch}`));
  }, [location.pathname, cleanSearch, loading, resolution]);

  if (location.pathname !== "/" || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center py-24 px-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="size-8 animate-spin rounded-full border-3 border-brand-600 border-t-transparent" />
            <p className="text-sm font-medium text-ink-muted">
              Loading <span className="font-mono text-brand-700">{tenantHost}</span>...
            </p>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (resolution?.kind === "EVENT") {
    return <EventDetailPage forcedSlug={resolution.event.slug} isSubdomainMicrosite />;
  }

  if (resolution?.kind === "EVENT_UNPUBLISHED") {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full rounded-3xl border border-line bg-surface p-8 text-center shadow-card space-y-4">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 text-brand-700">
              <Sparkles className="size-6" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-alt px-3 py-1 font-mono text-xs text-brand-700">
              <Globe className="size-3.5" />
              <span>{tenantHost}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-ink">This Event Page Is Not Live Yet</h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              This Aayojon event subdomain is reserved for{" "}
              <strong className="text-ink">{resolution.event.title}</strong>, which is not currently published for public access.
            </p>
            <div className="pt-2">
              <a
                href={buildCanonicalPlatformUrl("/events")}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-festive-cta px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-[1.06] transition"
              >
                <span>Explore Live Events on Aayojon</span>
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (resolution?.kind === "ORG") {
    const { organization } = resolution;
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <PublicNavbar activeHref="/events" />
        <section className="border-b border-line bg-festive-wash">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <Globe className="size-3.5" />
                <span className="font-mono">{tenantHost}</span>
              </span>
              {organization.verified_badge && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="size-3.5" />
                  <span>Verified Organizer</span>
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
              {organization.name}
            </h1>
            {organization.description && (
              <p className="max-w-2xl text-sm sm:text-base text-ink-muted leading-relaxed">
                {organization.description}
              </p>
            )}
          </div>
        </section>

        <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-ink">
              Hosted Events ({orgCatalogEvents.length})
            </h2>
            <a
              href={buildCanonicalPlatformUrl("/events")}
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              <span>Browse all Aayojon events</span>
              <ArrowRight className="size-4" />
            </a>
          </div>
          {orgCatalogEvents.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
              No published events scheduled yet under {organization.name}.
            </div>
          ) : (
            <EventGrid events={orgCatalogEvents} categories={categories} />
          )}
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full rounded-3xl border border-line bg-surface p-8 text-center shadow-card space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-line bg-canvas-alt text-brand-700">
            <Globe className="size-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Subdomain Not Connected</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            <span className="font-mono font-semibold text-ink">{tenantHost}</span> is not currently mapped to an active Aayojon event or verified partner space.
          </p>
          <div className="pt-2">
            <a
              href={buildCanonicalPlatformUrl("/events")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
            >
              <span>Browse Events on Aayojon</span>
              <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export default TenantSubdomainShell;
