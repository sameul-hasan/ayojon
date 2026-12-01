# Automatic `<event>.ayojon.select` Subdomains on Vercel Free Tier ($0/Month)

> **Selected Stack:** **Vercel Hobby Free Tier + Vercel DNS (`ns1.vercel-dns.com` / `ns2.vercel-dns.com`) + Firebase Spark Free Tier** — **$0/month**, zero Cloudflare required, zero per-event DNS API calls.

---

## 1. Architecture Overview

Every event created on Aayojon automatically receives a unique `<slug>.ayojon.select` subdomain (collision-safe via `generateUniqueEventCname`), editable from both **Organizer Studio** and **Platform Admin Console**. On the edge, a single one-time wildcard domain entry (`*.ayojon.select`) routes all unlimited event subdomains to your single Vite SPA deployment (`dist/index.html`).

```mermaid
flowchart LR
    U["Visitor Browser<br/>https://dhaka-ai-summit.ayojon.select"] --> VDNS["Vercel DNS (ns1/ns2.vercel-dns.com)<br/>Wildcard *.ayojon.select + Auto Let's Encrypt SSL"]
    VDNS --> VSPA["Vercel Hobby (Free)<br/>Single Vite SPA (dist/index.html)"]
    VSPA --> APP["Hostname-Aware App.tsx<br/>extractTenantHostname(window.location.hostname)"]
    APP -->|"PUBLISHED Event Match"| EDP["Event Microsite at '/'<br/>(EventDetailPage)"]
    APP -->|"DRAFT / SUSPENDED Event"| GATE["Not Yet Published Notice"]
    APP -->|"Verified Org Custom Domain"| ORG["Organization Event Hub"]
    EDP -->|"Continue to Checkout / Sign In"| CANON["Canonical Origin Handoff<br/>https://ayojon.select/events/:slug/checkout"]
```

### Why Auth & Checkout Hand Off to `https://ayojon.select`
1. **Firebase Auth Domain Rule:** Firebase Authentication (`Authorized Domains`) does not support wildcard entries (`*.ayojon.select`), so Google OAuth (`signInWithPopup`) must execute on the primary authorized domain (`ayojon.select`).
2. **IndexedDB Origin Isolation:** Browsers isolate `IndexedDB` login sessions per hostname. Keeping public event discovery and sharing directly on `https://<event>.ayojon.select/` while linking checkout/sign-in actions to `https://ayojon.select/events/<slug>/checkout?...` guarantees attendees never lose their login state or hit `auth/unauthorized-domain`.

---

## 2. One-Time Vercel Hobby Setup Checklist ($0/Month)

### Step A: Point Registrar Nameservers to Vercel DNS
In the domain registrar where you purchased `ayojon.select`, set custom nameservers to:
- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

*(Using Vercel's nameservers lets Vercel Hobby pass automated `DNS-01` ACME challenges and issue/renew free wildcard HTTPS certificates for `*.ayojon.select` automatically.)*

### Step B: Add Project Domains in Vercel
In **Vercel Dashboard → Project → Settings → Domains**, add:
1. `ayojon.select` *(Primary production domain)*
2. `www.ayojon.select` *(Redirect to `ayojon.select`)*
3. `*.ayojon.select` *(Wildcard covering unlimited event subdomains — consumes just 1 domain slot on Hobby)*
4. `cname.ayojon.select` *(Optional CNAME target record for external verified custom domains)*

### Step C: Enable Cross-Subdomain Shared Login (`FIREBASE_SERVICE_ACCOUNT`)
1. Open **Firebase Console → Project Settings → Service accounts → Generate new private key** to download the service account JSON file.
2. In **Vercel Dashboard → Project → Settings → Environment Variables**, add `FIREBASE_SERVICE_ACCOUNT` (paste the JSON content, or its base64 string) for **Production & Preview**.
3. Ensure `ayojon.select` is listed under **Firebase Console → Authentication → Settings → Authorized domains**.
4. `/api/sso` uses this key to issue a `Domain=.ayojon.select` `HttpOnly; Secure; SameSite=Lax` SSO cookie and mint RS256 custom tokens so attendees stay signed in and complete checkout directly on `<event>.ayojon.select`.

---

## 3. Codebase Components Implemented

- `src/lib/domain-routing.ts`:
  - `extractTenantHostname(hostname, search)`: Separates primary platform hosts (`ayojon.select`, `www.ayojon.select`, `localhost`, `*.vercel.app`) from tenant event/org hostnames, plus supports local preview via `?__cname=<host>` or `<slug>.localhost:5173`.
  - `generateUniqueEventCname(slug, existingEvents, excludeEventId)`: Prevents auto-generated `<slug>.ayojon.select` collisions with already claimed custom CNAMEs.
  - `resolveHostnameTarget(db, hostname)`: Resolves `PUBLISHED` event microsites, blocks `DRAFT`/`SUSPENDED` events (`EVENT_UNPUBLISHED`), and resolves verified organization hubs (`ORG`).
  - `buildEventSubdomainUrl`, `buildEventPreviewHref`, `buildCanonicalPlatformUrl`.
- `src/lib/db.ts`, `src/lib/client-api.ts`, `src/lib/firebase/firestore.ts`: Collision-safe draft CNAME creation, `useHostnameTenant()` hook, and Firestore legacy event CNAME backfill.
- `src/components/routing/TenantSubdomainShell.tsx` & `src/App.tsx`: Hostname-aware entry router serving `<EventDetailPage forcedSlug={...} isSubdomainMicrosite />` at `/`, safe gate on unpublished drafts, Organization Event Hub on verified org domains, and canonical redirect for non-`/` routes.
- `src/pages/EventDetailPage.tsx`, `src/components/OrganizerWorkspaceView.tsx`, `src/components/admin/AdminConsole.tsx`: Copyable subdomain pills and 1-click **Open / Copy** subdomain actions.

---

## 4. Verification

### Automated Verification
```bash
npx tsc --noEmit && npm test && npm run build && rm -rf .test-dist
```
Covered in `tests/qa-suite.test.ts` (`QA-016`): collision-safe auto-CNAME generation, draft/suspended gating, dynamic CNAME rename reflection, verified org resolution, hostname extraction, and canonical URL builders.

### Local Manual Preview (Without Editing `/etc/hosts`)
1. Open `http://localhost:5173/?__cname=dhaka-ai-summit.ayojon.select` or `http://dhaka-ai-summit.localhost:5173/` to preview an event's subdomain microsite directly at `/`.
2. In **Organizer Studio → My Events** or **Custom Domain & Team**, click **Open** or **Copy** next to any event's `<slug>.ayojon.select` handle.
