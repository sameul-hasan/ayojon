import { useEffect } from "react";

export const SITE_ORIGIN = "https://ayojon.select";
export const DEFAULT_TITLE = "Ayojon — Discover Campus Fests, Concerts & Managed Events";
export const DEFAULT_DESCRIPTION =
  "Discover campus fests, concerts, hackathons, and cultural events across Bangladesh — with instant bKash & Nagad ticketing, offline QR passes, and full-service event management.";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;

export interface PageMetaOptions {
  title: string;
  description?: string;
  canonicalPath?: string;
  image?: string;
  robots?: string;
  type?: string;
}

function upsertMeta(attr: "name" | "property", key: string, content: string): void {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function resolveAbsoluteUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export function applyPageMeta(meta: PageMetaOptions): void {
  if (typeof document === "undefined") return;
  const title = meta.title || DEFAULT_TITLE;
  const description = meta.description || DEFAULT_DESCRIPTION;
  const canonicalUrl = resolveAbsoluteUrl(meta.canonicalPath || "/");
  const imageUrl = resolveAbsoluteUrl(meta.image || DEFAULT_OG_IMAGE);
  const robots = meta.robots || "index, follow";
  const ogType = meta.type || "website";

  document.title = title;
  upsertMeta("name", "description", description);
  upsertMeta("name", "robots", robots);
  upsertCanonical(canonicalUrl);

  upsertMeta("property", "og:type", ogType);
  upsertMeta("property", "og:site_name", "Ayojon");
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:image", imageUrl);

  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", title);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", imageUrl);
}

export function usePageMeta(meta: PageMetaOptions | null): void {
  const title = meta?.title;
  const description = meta?.description;
  const canonicalPath = meta?.canonicalPath;
  const image = meta?.image;
  const robots = meta?.robots;
  const type = meta?.type;

  useEffect(() => {
    if (!title) return;
    applyPageMeta({
      title,
      description,
      canonicalPath,
      image,
      robots,
      type,
    });
  }, [title, description, canonicalPath, image, robots, type]);
}

export function useJsonLd(id: string, data: Record<string, unknown> | null): void {
  const serialized = data ? JSON.stringify(data) : null;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const selector = `script[type="application/ld+json"][data-ayojon-ld="${id}"]`;
    const existing = document.head.querySelector<HTMLScriptElement>(selector);

    if (!serialized) {
      if (existing) existing.remove();
      return;
    }

    const scriptEl = existing || document.createElement("script");
    scriptEl.type = "application/ld+json";
    scriptEl.setAttribute("data-ayojon-ld", id);
    scriptEl.textContent = serialized;
    if (!existing) {
      document.head.appendChild(scriptEl);
    }

    return () => {
      scriptEl.remove();
    };
  }, [id, serialized]);
}

export function getRouteMeta(pathname: string): PageMetaOptions {
  const cleanPath = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  if (cleanPath === "/") {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalPath: "/",
      robots: "index, follow",
    };
  }

  if (cleanPath === "/events") {
    return {
      title: "Explore Events in Bangladesh | Ayojon",
      description:
        "Browse upcoming university fests, tech hackathons, concerts, workshops, and community gatherings across Bangladesh.",
      canonicalPath: "/events",
      robots: "index, follow",
    };
  }

  if (cleanPath.startsWith("/events/") && !cleanPath.endsWith("/checkout")) {
    return {
      title: "Event Details | Ayojon",
      description: DEFAULT_DESCRIPTION,
      canonicalPath: cleanPath,
      robots: "index, follow",
    };
  }

  if (cleanPath === "/services") {
    return {
      title: "Host Events & Full-Service Event Management | Ayojon",
      description:
        "Self-publish events with instant bKash & Nagad ticketing or partner with Ayojon's full-service production firm for end-to-end execution.",
      canonicalPath: "/services",
      robots: "index, follow",
    };
  }

  if (cleanPath === "/ai-event-assistant") {
    return {
      title: "AI Event Planner & Budget Estimator | Ayojon",
      description:
        "Plan your campus fest, conference, or concert in seconds with Ayojon's AI Event Planner, budget estimator, and itemized production checklist.",
      canonicalPath: "/ai-event-assistant",
      robots: "index, follow",
    };
  }

  if (cleanPath === "/about") {
    return {
      title: "About Ayojon | Event Discovery & Managed Production",
      description:
        "Learn how Ayojon connects organizers, attendees, and production crews across Bangladesh with transparent ticketing and managed event execution.",
      canonicalPath: "/about",
      robots: "index, follow",
    };
  }

  if (cleanPath === "/login") {
    return {
      title: "Sign In | Ayojon",
      description: "Sign in to access your Ayojon ticket wallet, organizer studio, or partner workspace.",
      canonicalPath: "/login",
      robots: "index, follow",
    };
  }

  if (cleanPath.startsWith("/wallet")) {
    return {
      title: "My Ticket Wallet | Ayojon",
      description: "Access your digital QR admission passes and order history on Ayojon.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/tickets/")) {
    return {
      title: "Admission Pass | Ayojon",
      description: "Digital QR admission pass and entry verification details.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/checkout/") || cleanPath.endsWith("/checkout")) {
    return {
      title: "Checkout | Ayojon",
      description: "Complete your ticket booking securely on Ayojon.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/profile")) {
    return {
      title: "Account Profile | Ayojon",
      description: "Manage your Ayojon account settings and preferences.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/organizer")) {
    return {
      title: "Organizer Studio | Ayojon",
      description: "Manage events, ticket tiers, attendee rosters, and payouts on Ayojon.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/scanner")) {
    return {
      title: "Gate Check-In Scanner | Ayojon",
      description: "Fast offline-ready QR pass verification for event gates.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/provider")) {
    return {
      title: "Production Partner Workspace | Ayojon",
      description: "Respond to RFQs and manage event production quotes on Ayojon.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/sponsor")) {
    return {
      title: "Sponsor Marketplace | Ayojon",
      description: "Discover and sponsor campus fests and flagship events on Ayojon.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  if (cleanPath.startsWith("/admin")) {
    return {
      title: "Platform Administration | Ayojon",
      description: "Ayojon platform administration console.",
      canonicalPath: cleanPath,
      robots: "noindex, nofollow",
    };
  }

  return {
    title: "Page Not Found | Ayojon",
    description: DEFAULT_DESCRIPTION,
    canonicalPath: cleanPath,
    robots: "noindex, nofollow",
  };
}
