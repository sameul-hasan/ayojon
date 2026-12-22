import type { DatabaseState, EventRecord, Organization } from "./types";

export const PLATFORM_DOMAIN = "ayojon.select";
export const PLATFORM_CNAME_TARGET = "cname.ayojon.select";

export const PRIMARY_PLATFORM_HOSTS = new Set([
  "ayojon.select",
  "www.ayojon.select",
  "app.ayojon.select",
  "cname.ayojon.select",
]);

export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "api",
  "admin",
  "cname",
  "mail",
  "smtp",
  "ftp",
  "ns1",
  "ns2",
  "app",
  "static",
  "cdn",
]);

/**
 * Derive the default per-event hostname (<slug>.ayojon.select) routed via cname.ayojon.select.
 */
export function defaultEventCname(slug: string): string {
  const cleaned = String(slug || "event")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-+|-+$)/g, "")
    .slice(0, 63);
  const label = cleaned && !RESERVED_SUBDOMAINS.has(cleaned) ? cleaned : "event";
  return `${label}.${PLATFORM_DOMAIN}`;
}

/**
 * Normalize and validate a custom CNAME hostname or short subdomain label.
 * Short labels without dots (e.g. "diu-tech-fest") automatically become "diu-tech-fest.ayojon.select".
 */
export function normalizeCustomCname(raw: string): {
  valid: boolean;
  value: string;
  error?: string;
} {
  let host = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");

  if (!host) {
    return { valid: false, value: "", error: "Please enter a subdomain or custom domain." };
  }

  if (!host.includes(".")) {
    host = `${host}.${PLATFORM_DOMAIN}`;
  }

  if (host === PLATFORM_DOMAIN) {
    return {
      valid: false,
      value: host,
      error: `Use a subdomain like my-event.${PLATFORM_DOMAIN} rather than bare ${PLATFORM_DOMAIN}.`,
    };
  }

  const hostnameRegex =
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (host.length > 253 || !hostnameRegex.test(host)) {
    return {
      valid: false,
      value: host,
      error: "Invalid hostname. Use lowercase letters, numbers, hyphens, and dots.",
    };
  }

  if (isPlatformSubdomain(host)) {
    const subLabel = host.slice(0, -(PLATFORM_DOMAIN.length + 1));
    if (!subLabel || subLabel.includes(".") || RESERVED_SUBDOMAINS.has(subLabel)) {
      return {
        valid: false,
        value: host,
        error: `"${subLabel}" is reserved on ${PLATFORM_DOMAIN}. Choose a unique event or organization handle.`,
      };
    }
  }

  return { valid: true, value: host };
}

export function isPlatformSubdomain(hostname: string): boolean {
  return String(hostname || "").trim().toLowerCase().endsWith(`.${PLATFORM_DOMAIN}`);
}

export function isLocalDevHost(hostname: string): boolean {
  const clean = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
  return (
    clean === "localhost" ||
    clean === "127.0.0.1" ||
    clean === "[::1]" ||
    clean.endsWith(".localhost") ||
    clean.endsWith(".local") ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(clean) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(clean) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(clean)
  );
}

export function isPreviewTunnelHost(hostname: string): boolean {
  const clean = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");
  return (
    clean.endsWith(".trycloudflare.com") ||
    clean.endsWith(".ngrok-free.app") ||
    clean.endsWith(".ngrok-free.dev") ||
    clean.endsWith(".ngrok.io")
  );
}

/**
 * Determine if the current request hostname (or dev `?__cname=` override) targets an event
 * or organization microsite rather than the primary Aayojon platform.
 */
export function extractTenantHostname(hostname: string, search = ""): string | null {
  if (search) {
    try {
      const override = new URLSearchParams(search).get("__cname");
      if (override && override.trim()) {
        const checked = normalizeCustomCname(override);
        if (checked.valid && !PRIMARY_PLATFORM_HOSTS.has(checked.value)) {
          return checked.value;
        }
      }
    } catch {
      // ignore malformed search string
    }
  }

  const host = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");

  if (
    !host ||
    PRIMARY_PLATFORM_HOSTS.has(host) ||
    (!host.endsWith(".localhost") && isLocalDevHost(host)) ||
    isPreviewTunnelHost(host) ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".web.app") ||
    host.endsWith(".firebaseapp.com")
  ) {
    return null;
  }

  if (host.endsWith(".localhost")) {
    const sub = host.slice(0, -".localhost".length);
    if (!sub || sub.includes(".") || RESERVED_SUBDOMAINS.has(sub)) {
      return null;
    }
    return `${sub}.${PLATFORM_DOMAIN}`;
  }

  if (isPlatformSubdomain(host)) {
    const sub = host.slice(0, -(PLATFORM_DOMAIN.length + 1));
    if (!sub || RESERVED_SUBDOMAINS.has(sub)) {
      return null;
    }
    return host;
  }

  return host;
}

/**
 * Auto-generate a collision-safe `<slug>.ayojon.select` hostname for a newly created event.
 */
export function generateUniqueEventCname(
  slug: string,
  existingEvents: ReadonlyArray<{ id?: string; slug: string; custom_cname?: string }>,
  excludeEventId?: string
): string {
  const base = defaultEventCname(slug);
  const taken = new Set(
    existingEvents
      .filter((e) => !excludeEventId || e.id !== excludeEventId)
      .map((e) => (e.custom_cname || defaultEventCname(e.slug)).trim().toLowerCase())
  );

  if (!taken.has(base)) {
    return base;
  }

  const baseLabel = base.slice(0, -(PLATFORM_DOMAIN.length + 1)).slice(0, 56);
  for (let i = 2; i < 1000; i++) {
    const candidate = `${baseLabel}-${i}.${PLATFORM_DOMAIN}`;
    if (!taken.has(candidate)) {
      return candidate;
    }
  }
  return `${baseLabel}-${Date.now().toString(36).slice(-4)}.${PLATFORM_DOMAIN}`;
}

export function buildEventSubdomainUrl(event: {
  slug: string;
  custom_cname?: string | null;
}): string {
  const host = (event.custom_cname || defaultEventCname(event.slug)).trim().toLowerCase();
  return `https://${host}`;
}

export function buildEventPreviewHref(cname: string, currentHostname?: string): string {
  const host =
    currentHostname ?? (typeof window !== "undefined" ? window.location.hostname : "");
  if (isLocalDevHost(host)) {
    return `/?__cname=${encodeURIComponent(cname)}`;
  }
  return `https://${cname}`;
}

export function buildCanonicalPlatformUrl(
  path: string,
  loc?: { protocol?: string; hostname?: string; port?: string }
): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const hostname =
    loc?.hostname ?? (typeof window !== "undefined" ? window.location.hostname : PLATFORM_DOMAIN);

  if (isLocalDevHost(hostname)) {
    const protocol =
      loc?.protocol || (typeof window !== "undefined" ? window.location.protocol : "http:");
    const port = loc?.port ?? (typeof window !== "undefined" ? window.location.port : "");
    return `${protocol}//localhost${port ? `:${port}` : ""}${cleanPath}`;
  }

  return `https://${PLATFORM_DOMAIN}${cleanPath}`;
}

export type HostnameResolutionResult =
  | { kind: "EVENT"; hostname: string; event: EventRecord }
  | { kind: "EVENT_UNPUBLISHED"; hostname: string; event: EventRecord }
  | { kind: "ORG"; hostname: string; organization: Organization; events: EventRecord[] }
  | { kind: "NOT_FOUND"; hostname: string };

/**
 * Resolve an incoming tenant hostname to an Aayojon Event microsite or verified Organization hub.
 * Unpublished/suspended events are intentionally withheld from public rendering.
 */
export function resolveHostnameTarget(
  db: Pick<DatabaseState, "events" | "organizations">,
  rawHostname: string
): HostnameResolutionResult {
  const host = String(rawHostname || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.+$/, "");

  if (!host) {
    return { kind: "NOT_FOUND", hostname: "" };
  }

  const matchedEvent = db.events.find(
    (e) => (e.custom_cname || defaultEventCname(e.slug)).trim().toLowerCase() === host
  );
  if (matchedEvent) {
    if (matchedEvent.status === "PUBLISHED") {
      return { kind: "EVENT", hostname: host, event: matchedEvent };
    }
    return { kind: "EVENT_UNPUBLISHED", hostname: host, event: matchedEvent };
  }

  const matchedOrg = db.organizations.find((o) => {
    if (!o.custom_domain) return false;
    const orgHost = o.custom_domain.trim().toLowerCase();
    if (orgHost !== host) return false;
    return o.custom_domain_status === "VERIFIED" || isPlatformSubdomain(orgHost);
  });

  if (matchedOrg) {
    const events = db.events.filter(
      (e) => e.organization_id === matchedOrg.id && e.status === "PUBLISHED"
    );
    return { kind: "ORG", hostname: host, organization: matchedOrg, events };
  }

  return { kind: "NOT_FOUND", hostname: host };
}

/**
 * Resolve CNAME record over Google DNS-over-HTTPS (free, client-safe) to verify external domains
 * point to cname.ayojon.select.
 */
export async function resolveLiveDnsCname(hostname: string): Promise<{
  matched: boolean;
  observedTarget: string | null;
  reachable: boolean;
}> {
  const cleanHost = String(hostname || "").trim().toLowerCase().replace(/\.+$/, "");
  if (!cleanHost) {
    return { matched: false, observedTarget: null, reachable: false };
  }

  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=CNAME`,
      { headers: { Accept: "application/dns-json" } }
    );
    if (!res.ok) {
      return { matched: false, observedTarget: null, reachable: false };
    }
    const json = (await res.json()) as {
      Answer?: Array<{ type: number; data: string }>;
    };
    const cnameAnswer = (json.Answer || []).find((a) => a.type === 5);
    const observed = cnameAnswer
      ? String(cnameAnswer.data || "").trim().toLowerCase().replace(/\.+$/, "")
      : null;

    return {
      matched: observed === PLATFORM_CNAME_TARGET,
      observedTarget: observed,
      reachable: true,
    };
  } catch {
    return { matched: false, observedTarget: null, reachable: false };
  }
}

export function formatOrgRoleLabel(role: string): string {
  switch (role) {
    case "OWNER":
      return "Owner";
    case "EVENT_MANAGER":
      return "Event Manager";
    case "CHECKIN_STAFF":
      return "Check-in Staff";
    case "FINANCE_VIEWER":
      return "Finance Viewer";
    default:
      return role;
  }
}

export function formatDomainStatusLabel(status?: string): string {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "VERIFIED":
      return "Verified";
    case "PENDING_DNS":
      return "Pending DNS";
    case "ERROR":
      return "DNS Mismatch";
    case "NONE":
    default:
      return "Not configured";
  }
}

/**
 * Validate returnUrl targets so cross-subdomain login redirects only land on
 * relative paths or trusted ayojon.select / *.ayojon.select origins (or localhost in dev).
 */
export function isTrustedReturnUrl(rawUrl: string): boolean {
  const val = String(rawUrl || "").trim();
  if (!val) return false;
  if (val.startsWith("/") && !val.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(val);
    const host = parsed.hostname.toLowerCase();
    if (isLocalDevHost(host)) {
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    }
    if (parsed.protocol !== "https:") {
      return false;
    }
    return host === PLATFORM_DOMAIN || isPlatformSubdomain(host);
  } catch {
    return false;
  }
}
