export const PLATFORM_DOMAIN = "ayojon.select";
export const PLATFORM_CNAME_TARGET = "cname.ayojon.select";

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
