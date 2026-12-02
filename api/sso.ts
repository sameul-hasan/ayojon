/**
 * Vercel Serverless Cross-Subdomain SSO Endpoint (/api/sso)
 *
 * Bridges Firebase Auth sessions across ayojon.select and all *.ayojon.select
 * event subdomains using a single Domain=.ayojon.select HttpOnly HMAC cookie
 * and zero-dependency RS256 Firebase Custom Tokens.
 *
 * Requires FIREBASE_SERVICE_ACCOUNT env var (JSON string or base64 JSON).
 */
import * as crypto from "crypto";

export interface ServiceAccountCredentials {
  project_id?: string;
  client_email: string;
  private_key: string;
}

export interface SsoCookiePayload {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  iat: number;
  exp: number;
}

const SSO_COOKIE_NAME = "__aayojon_sso";
const SSO_COOKIE_TTL_SEC = 604800; // 7 days
const CUSTOM_TOKEN_AUD =
  "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";
const DEFAULT_FIREBASE_WEB_API_KEY = "AIzaSyCMkAcVKZoH9_tp7L0Gv83Vh7MM_aLsWXA";
const GOOGLE_SECURETOKEN_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let cachedGoogleCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string> | null> {
  const now = Date.now();
  if (!forceRefresh && cachedGoogleCerts && cachedGoogleCerts.expiresAt > now) {
    return cachedGoogleCerts.certs;
  }

  try {
    const resp = await fetch(GOOGLE_SECURETOKEN_CERTS_URL, {
      signal: AbortSignal.timeout(6000),
    });
    if (!resp.ok) return cachedGoogleCerts?.certs || null;
    const certs = (await resp.json()) as Record<string, string>;
    const cc = resp.headers.get("cache-control") || "";
    const maxAgeMatch = cc.match(/max-age=(\d+)/i);
    const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;
    cachedGoogleCerts = { certs, expiresAt: now + ttlMs };
    return certs;
  } catch {
    return cachedGoogleCerts?.certs || null;
  }
}

async function verifyFirebaseIdTokenJwt(
  idToken: string,
  expectedProjectId?: string
): Promise<{
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
} | null> {
  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8")) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      email?: string;
      name?: string;
      picture?: string;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      header?.alg !== "RS256" ||
      typeof header?.kid !== "string" ||
      !header.kid ||
      typeof payload?.sub !== "string" ||
      !payload.sub ||
      typeof payload?.exp !== "number" ||
      payload.exp <= nowSec - 60
    ) {
      return null;
    }

    if (expectedProjectId) {
      if (
        payload.aud !== expectedProjectId ||
        payload.iss !== `https://securetoken.google.com/${expectedProjectId}`
      ) {
        return null;
      }
    }

    let certs = await getGoogleSecureTokenCerts(false);
    let certPem = certs?.[header.kid];
    if (!certPem) {
      certs = await getGoogleSecureTokenCerts(true);
      certPem = certs?.[header.kid];
    }
    if (!certPem) return null;

    const verified = crypto.verify(
      "RSA-SHA256",
      Buffer.from(`${headerB64}.${payloadB64}`),
      certPem,
      Buffer.from(sigB64, "base64url")
    );
    if (!verified) return null;

    return {
      uid: payload.sub,
      email: String(payload.email || ""),
      displayName: String(
        payload.name || (payload.email ? String(payload.email).split("@")[0] : "User")
      ),
      photoURL: payload.picture ? String(payload.picture) : null,
    };
  } catch {
    return null;
  }
}

export function parseServiceAccountEnv(raw?: string): ServiceAccountCredentials | null {
  let trimmed = String(raw || "").trim();
  if (!trimmed) return null;

  // Strip accidental single/double outer quotes when pasted from .env files
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"') && !trimmed.startsWith('{"'))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }

  let jsonText = trimmed;
  if (!trimmed.startsWith("{")) {
    try {
      jsonText = Buffer.from(trimmed, "base64").toString("utf8").trim();
    } catch {
      return null;
    }
  }

  let parsed: Partial<ServiceAccountCredentials> | null = null;
  try {
    parsed = JSON.parse(jsonText) as Partial<ServiceAccountCredentials>;
  } catch {
    // Handle multi-line JSON pasted with literal unescaped newlines inside private_key
    try {
      const sanitized = jsonText.replace(/\r?\n/g, "\\n");
      parsed = JSON.parse(sanitized) as Partial<ServiceAccountCredentials>;
    } catch {
      const emailMatch = jsonText.match(/"client_email"\s*:\s*"([^"]+)"/);
      const keyMatch = jsonText.match(/"private_key"\s*:\s*"([\s\S]*?)"\s*[,}]/);
      if (emailMatch?.[1] && keyMatch?.[1]) {
        parsed = {
          client_email: emailMatch[1],
          private_key: keyMatch[1],
        };
      }
    }
  }

  if (!parsed?.client_email || !parsed?.private_key) {
    return null;
  }

  return {
    project_id: parsed.project_id,
    client_email: String(parsed.client_email).trim(),
    private_key: String(parsed.private_key).replace(/\\n/g, "\n").replace(/\r\n/g, "\n"),
  };
}

export function mintFirebaseCustomToken(
  sa: ServiceAccountCredentials,
  uid: string,
  nowSec = Math.floor(Date.now() / 1000)
): string {
  const headerB64 = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payloadB64 = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: CUSTOM_TOKEN_AUD,
      iat: nowSec,
      exp: nowSec + 3600,
      uid,
    })
  ).toString("base64url");

  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto.sign("RSA-SHA256", Buffer.from(signingInput), sa.private_key).toString("base64url");
  return `${signingInput}.${sig}`;
}

export function signSsoCookiePayload(payload: SsoCookiePayload, secret: string): string {
  const bodyB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = crypto.createHmac("sha256", secret).update(bodyB64).digest("base64url");
  return `${bodyB64}.${sigB64}`;
}

export function verifySsoCookieValue(
  cookieVal: string,
  secret: string,
  nowSec = Math.floor(Date.now() / 1000)
): SsoCookiePayload | null {
  if (!cookieVal || !secret) return null;
  const dotIdx = cookieVal.indexOf(".");
  if (dotIdx <= 0) return null;

  const bodyB64 = cookieVal.slice(0, dotIdx);
  const sigB64 = cookieVal.slice(dotIdx + 1);
  if (!bodyB64 || !sigB64) return null;

  const expectedSigB64 = crypto.createHmac("sha256", secret).update(bodyB64).digest("base64url");
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSigB64);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(bodyB64, "base64url").toString("utf8")) as SsoCookiePayload;
    if (!parsed?.uid || typeof parsed.exp !== "number" || parsed.exp <= nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildSsoCookieHeader(
  value: string,
  hostHeader: string,
  clear = false
): string {
  const host = String(hostHeader || "").trim().toLowerCase().replace(/:\d+$/, "");
  const isAyojonDomain = host === "ayojon.select" || host.endsWith(".ayojon.select");
  const maxAge = clear ? 0 : SSO_COOKIE_TTL_SEC;
  const encoded = clear ? "" : encodeURIComponent(value);

  const parts = [
    `${SSO_COOKIE_NAME}=${encoded}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (isAyojonDomain) {
    parts.push("Domain=.ayojon.select", "Secure");
  }
  return parts.join("; ");
}

function readCookieFromHeader(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  const prefix = `${name}=`;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return trimmed.slice(prefix.length);
      }
    }
  }
  return null;
}

function isTrustedOriginUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === "ayojon.select" || hostname.endsWith(".ayojon.select")) {
      return parsed.protocol === "https:";
    }
    if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "127.0.0.1") {
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    }
    return false;
  } catch {
    return false;
  }
}

export function isTrustedSsoRequestOrigin(
  req: { headers?: Record<string, any> } | undefined,
  method: string
): boolean {
  const headers = req?.headers || {};
  const origin = String(headers.origin || "").trim();
  const referer = String(headers.referer || "").trim();
  const secFetchSite = String(headers["sec-fetch-site"] || "").trim().toLowerCase();

  if (secFetchSite === "cross-site") {
    return false;
  }

  if (origin && !isTrustedOriginUrl(origin)) {
    return false;
  }

  const normalizedMethod = String(method || "GET").toUpperCase();
  if (normalizedMethod === "POST" || normalizedMethod === "DELETE") {
    if (!origin && referer && !isTrustedOriginUrl(referer)) {
      return false;
    }
    if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "same-site") {
      return false;
    }
  }

  return true;
}

export default async function handler(req: any, res: any) {
  try {
    res.setHeader?.("Cache-Control", "no-store");

    const method = String(req?.method || "GET").toUpperCase();
    if (!isTrustedSsoRequestOrigin(req, method)) {
      return res.status(403).json({ ok: false, error: "Untrusted request origin" });
    }
    const hostHeader = String(req?.headers?.["x-forwarded-host"] || req?.headers?.host || "")
      .split(",")[0]
      .trim();
    const serviceAccount = parseServiceAccountEnv(process.env.FIREBASE_SERVICE_ACCOUNT);
    const hmacSecret = serviceAccount
      ? crypto.createHash("sha256").update(serviceAccount.private_key).digest("hex")
      : String(process.env.SSO_SECRET || "");

    if (method === "DELETE") {
      res.setHeader?.("Set-Cookie", buildSsoCookieHeader("", hostHeader, true));
      return res.status(200).json({ ok: true });
    }

    if (method === "GET") {
      if (!serviceAccount || !hmacSecret) {
        return res.status(200).json({ ok: true, configured: false, authenticated: false });
      }

      try {
        crypto.createPrivateKey(serviceAccount.private_key);
      } catch (keyErr: any) {
        console.error("[api/sso] Invalid FIREBASE_SERVICE_ACCOUNT private_key:", keyErr);
        return res.status(200).json({
          ok: false,
          configured: false,
          authenticated: false,
          error: "Invalid FIREBASE_SERVICE_ACCOUNT private_key",
        });
      }

      const rawCookie = readCookieFromHeader(req?.headers?.cookie, SSO_COOKIE_NAME);
      const session = rawCookie ? verifySsoCookieValue(rawCookie, hmacSecret) : null;
      if (!session) {
        return res.status(200).json({ ok: true, configured: true, authenticated: false });
      }

      try {
        const customToken = mintFirebaseCustomToken(serviceAccount, session.uid);
        return res.status(200).json({
          ok: true,
          configured: true,
          authenticated: true,
          customToken,
          user: {
            uid: session.uid,
            email: session.email,
            displayName: session.displayName,
            photoURL: session.photoURL,
          },
        });
      } catch (mintErr: any) {
        console.error("[api/sso] Custom token mint error:", mintErr);
        return res.status(200).json({
          ok: false,
          configured: false,
          authenticated: false,
          error: "Invalid FIREBASE_SERVICE_ACCOUNT private_key",
        });
      }
    }

    if (method === "POST") {
      if (!serviceAccount || !hmacSecret) {
        return res.status(200).json({ ok: false, configured: false });
      }

      let body: any = {};
      try {
        body =
          typeof req?.body === "string"
            ? JSON.parse(req.body || "{}")
            : Buffer.isBuffer(req?.body)
            ? JSON.parse(req.body.toString("utf8") || "{}")
            : (req?.body || {});
      } catch {
        return res.status(400).json({ ok: false, error: "Invalid JSON body" });
      }

      const idToken = String(body?.idToken || "").trim();
      if (!idToken) {
        return res.status(400).json({ ok: false, error: "Missing idToken" });
      }

      let verifiedUser = await verifyFirebaseIdTokenJwt(idToken, serviceAccount.project_id);

      if (!verifiedUser) {
        const webApiKey =
          process.env.FIREBASE_WEB_API_KEY ||
          process.env.VITE_FIREBASE_API_KEY ||
          DEFAULT_FIREBASE_WEB_API_KEY;
        const refererHost = hostHeader.replace(/:\d+$/, "") || "ayojon.select";

        const lookupResp = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(webApiKey)}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Referer: `https://${refererHost}/`,
            },
            body: JSON.stringify({ idToken }),
            signal: AbortSignal.timeout(8000),
          }
        );
        if (lookupResp.ok) {
          const lookupJson = (await lookupResp.json()) as {
            users?: Array<{
              localId?: string;
              email?: string;
              displayName?: string;
              photoUrl?: string;
            }>;
          };
          const acc = lookupJson?.users?.[0];
          if (acc?.localId) {
            verifiedUser = {
              uid: acc.localId,
              email: acc.email || "",
              displayName: acc.displayName || acc.email?.split("@")[0] || "User",
              photoURL: acc.photoUrl || null,
            };
          }
        }
      }

      if (!verifiedUser) {
        return res.status(401).json({ ok: false, error: "Invalid ID token" });
      }

      const nowSec = Math.floor(Date.now() / 1000);
      const signed = signSsoCookiePayload(
        {
          uid: verifiedUser.uid,
          email: verifiedUser.email,
          displayName: verifiedUser.displayName,
          photoURL: verifiedUser.photoURL,
          iat: nowSec,
          exp: nowSec + SSO_COOKIE_TTL_SEC,
        },
        hmacSecret
      );

      res.setHeader?.("Set-Cookie", buildSsoCookieHeader(signed, hostHeader, false));
      return res.status(200).json({ ok: true, configured: true, uid: verifiedUser.uid });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err: any) {
    console.error("[api/sso] Handler error:", err);
    return res.status(500).json({
      ok: false,
      error: err?.message || "Internal SSO error",
    });
  }
}
