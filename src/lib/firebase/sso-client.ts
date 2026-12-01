import { signInWithCustomToken, type Auth, type FirebaseUser } from "./client";

const SSO_SYNC_CACHE_KEY = "aayojon_sso_synced_v1";
const SSO_SYNC_TTL_MS = 20 * 60 * 1000;

export async function syncSsoCookieFromUser(
  fbUser: any,
  opts?: { force?: boolean }
): Promise<boolean> {
  if (typeof window === "undefined" || !fbUser || typeof fbUser.getIdToken !== "function") {
    return false;
  }

  try {
    const uid = String(fbUser.uid || "");
    if (!uid) return false;

    if (!opts?.force) {
      try {
        const rawCached = window.sessionStorage.getItem(SSO_SYNC_CACHE_KEY);
        if (rawCached) {
          const parsed = JSON.parse(rawCached) as { uid?: string; at?: number };
          if (parsed.uid === uid && parsed.at && Date.now() - parsed.at < SSO_SYNC_TTL_MS) {
            return true;
          }
        }
      } catch {
        // ignore sessionStorage access errors
      }
    }

    const idToken = await fbUser.getIdToken();
    if (!idToken || idToken.startsWith("mock-")) {
      return false;
    }

    const res = await fetch("/api/sso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(4000),
    });

    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("application/json")) {
      return false;
    }

    const json = (await res.json()) as { ok?: boolean };
    if (json?.ok) {
      try {
        window.sessionStorage.setItem(
          SSO_SYNC_CACHE_KEY,
          JSON.stringify({ uid, at: Date.now() })
        );
      } catch {
        // ignore storage errors
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function restoreSessionFromSsoCookie(
  authInstance: Auth
): Promise<FirebaseUser | null> {
  if (typeof window === "undefined" || !authInstance?._sdkAuth) {
    return null;
  }

  try {
    const res = await fetch("/api/sso", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("application/json")) {
      return null;
    }

    const json = (await res.json()) as {
      authenticated?: boolean;
      customToken?: string;
      user?: {
        uid?: string;
        email?: string;
        displayName?: string;
        photoURL?: string | null;
      };
    };

    if (!json?.authenticated || !json.customToken) {
      return null;
    }

    const { user } = await signInWithCustomToken(authInstance, json.customToken, json.user);
    return user;
  } catch {
    return null;
  }
}

export async function clearSsoCookie(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SSO_SYNC_CACHE_KEY);
  } catch {
    // ignore storage errors
  }

  try {
    await fetch("/api/sso", {
      method: "DELETE",
      credentials: "include",
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // ignore network errors
  }
}
