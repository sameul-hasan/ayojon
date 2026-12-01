# Aayojon (আয়োজন) — Final System Documentation, Software Requirements Specification & Technical Architecture

> **Interactive Diagram Atlas:** Open [`docs/diagrams/index.html`](diagrams/index.html) in any browser to inspect or print all nine editorial-grade vector diagrams styled using the `cathrynlavery/diagram-design` system (*Instrument Serif* + *Geist* + *Geist Mono*, divisible-by-4 grid, 1px hairline borders, zero drop shadows, 1-accent emerald `#059669`).

---

## Document Control

| Field | Value |
|---|---|
| **System Name** | **Aayojon (আয়োজন)** — Event Discovery, Microsite Hosting, Ticketing & Venue Marketplace Platform |
| **Production Domain** | `https://ayojon.select` & Wildcard Event Microsites (`https://<slug>.ayojon.select`) |
| **Architecture Stack** | React `19.2.8`, Vite `6.4.3`, TypeScript `5.9.3`, Tailwind CSS `4.3.1`, Vercel Serverless (Node CommonJS), Firebase Auth & Cloud Firestore (`ayojon-d3350`), Google Gemini API |
| **Document Status** | Final Production Specification (v1.0) |
| **Date** | December 1, 2026 |
| **Verification Baseline** | `110 / 110` Automated Tests Passing across 6 Suites + `tsc --noEmit` + `vite build` |

---

## Executive Summary

**Aayojon (আয়োজন)** is a multi-tenant event operations platform purpose-built for Bangladesh's university fests, tech conferences, hackathons, cultural concerts, and corporate summits. It unifies event discovery, branded per-event custom subdomains (`<slug>.ayojon.select`), cross-subdomain Single Sign-On (`/api/sso`), atomic BDT ticket checkout, single-use QR gate validation, a verified venue and vendor Request-for-Quotation (RFQ) marketplace, a brand sponsorship exchange, and an AI-powered live-catalog planning assistant (`/api/rag-chat`).

---

## 1. Introduction

### 1.1 Problem Statement
Event ecosystems across Bangladesh suffer from severe operational fragmentation:
1. **Disconnected Discovery & Registration:** Organizers publish static Google Forms and Facebook events while handling ticket payments manually over screenshots (`bKash`/`Nagad`), causing verification delays, forged transaction IDs, and oversold venue capacity.
2. **Branded Microsite Friction & Cross-Domain Session Loss:** Running standalone event websites breaks user identity—attendees who log into a central marketplace appear signed out when visiting a custom event subdomain and face unnecessary redirects or slow cold loads.
3. **Opaque Venue, Vendor & Sponsor Procurement:** Student societies and corporate hosts negotiate venue rentals, sound/AV rigs, catering, and sponsorships through unstandardized phone calls and spreadsheets with no revision history or budget comparison.
4. **Gate Bottlenecks & Duplicate Ticket Fraud:** Spreadsheet-based check-ins allow screenshot sharing, duplicate entries, and zero cross-tenant access boundaries for gate evaluators or judges.

### 1.2 Objective
The primary objectives of Aayojon are to:
1. **Unify the Event Lifecycle:** Deliver one cohesive platform covering draft creation, hosting plan activation, ticketing, venue/vendor RFQs, sponsorship matching, gate check-in, and post-event audit analytics.
2. **Automate Instant Event Microsites:** Provision collision-safe custom CNAME subdomains (`<slug>.ayojon.select` routed via `cname.ayojon.select`) at creation time with fast, cache-warmed rendering (`TenantSubdomainShell`).
3. **Provide Seamless Cross-Subdomain SSO:** Authenticate users once on `ayojon.select` and restore Firebase Auth sessions transparently across every `*.ayojon.select` microsite without redirects or re-login (`__aayojon_sso` HMAC cookie + RS256 Custom Tokens).
4. **Guarantee Transaction & Gate Atomicity:** Prevent ticket overselling and duplicate QR gate entry using atomic transactions (`runTransaction`), idempotent webhook fulfillment, and server-side security rules (`firestore.rules`).
5. **Embed Domain-Grounded AI Assistance:** Equip organizers and attendees with a Gemini-backed Live-DB RAG assistant (`/api/rag-chat`) capable of recommending live events and synthesizing structured venue RFQs within budget.

---

## 2. Key Features

| Module | Key Capabilities | Primary Source Files |
|---|---|---|
| **Multi-Tenant Microsites & CNAMEs** | Automatic `<slug>.ayojon.select` generation, collision avoidance (`-2`, `-3`), custom external domain support verified via Google DNS-over-HTTPS (`resolveLiveDnsCname`). | `src/lib/domain-routing.ts`, `src/components/routing/TenantSubdomainShell.tsx` |
| **Cross-Subdomain SSO** | HttpOnly `Domain=.ayojon.select` HMAC-SHA256 cookie + RS256 Firebase ID token verification + RS256 Custom Token minting (`POST`/`GET`/`DELETE /api/sso`). | `api/sso.ts`, `api/tsconfig.json`, `src/lib/firebase/sso-client.ts`, `src/lib/firebase/auth-context.tsx` |
| **Ticketing & BDT Checkout** | Free registrations & paid BDT checkout (`SSLCommerz`, `bKash`, `Nagad` sandboxes), atomic capacity locks, idempotent payment state machine (`OrderStatus`), `.ics` calendar export. | `src/pages/CheckoutPage.tsx`, `src/lib/firebase/firestore-adapter.ts`, `src/lib/calendar.ts` |
| **Digital Wallet & SVG QR Passes** | Encrypted QR token hash per issued ticket (`QrMatrixSvg`), self-service wallet (`/wallet`), dedicated pass view (`/tickets/:id`). | `src/pages/AttendeeWalletPage.tsx`, `src/pages/TicketDetailPage.tsx`, `src/components/QrMatrixSvg.tsx` |
| **Gate Scanner & Check-In** | Single-use atomic QR verification (`VALID`, `ALREADY_USED`, `CANCELLED`, `GATE_NOT_OPEN`, `GATE_CLOSED_EXPIRED`, `INVALID_EVENT`), assigned-event scoping. | `src/pages/CheckInScannerPage.tsx`, `src/lib/db.ts` |
| **Tiered Hosting & Commission Ledger** | 5% zero-upfront commission (`COMMISSION_5`) or paid hosting tiers lowering commission (`BASIC` ৳799 / 2.5%, `PROMOTED` ৳1,499 / 1.5%, `PLUS` ৳2,699 / 1.0%, `PREMIUM` ৳4,999 / 0.5%, `FEATURED_ADDON` +৳500). | `src/lib/commission.ts`, `src/lib/seed.ts` |
| **Venue & Vendor RFQ Marketplace** | Geo-aware venue discovery (`Dhaka`, `Chattogram`, `Sylhet`, `Rajshahi`, `Khulna`, `Online`), multi-step RFQs, itemized quotations, revision snapshots, Q&A threads, escrow deposit lock (`20%–30%`). | `src/pages/VenuesPage.tsx`, `src/pages/VenueDetailPage.tsx`, `src/pages/ProviderWorkspacePage.tsx` |
| **Sponsor Marketplace** | Discover active sponsorship-seeking events, submit tiered proposals, track `PENDING`/`APPROVED`/`REJECTED` negotiations. | `src/pages/SponsorMarketplacePage.tsx` |
| **Live-DB AI Assistant (RAG)** | Grounded Q&A over real published events & venues plus one-click structured RFQ parameter synthesis using Gemini with deterministic fallback. | `api/rag-chat.ts`, `src/pages/AiAssistantPage.tsx`, `src/components/ai/AIAssistantWidget.tsx` |
| **Governance & RBAC** | 9 system roles, 35 granular permissions, Super Admin moderation (`SUSPENDED` / `PUBLISHED`), `RoleApplication` verification, immutable `AuditLog`. | `src/lib/permissions/rbac.ts`, `src/pages/SuperAdminConsolePage.tsx`, `firestore.rules` |

---

## 3. Scenario Writing

### Scenario 1: University Tech Fest Organizer Launching a Custom Subdomain & Procuring a Venue
*Nusrat*, President of the DIU Computer & Programming Club (**Organization Owner**), wants to host *DIU Tech Fest 2026* for 600 students. She opens the **AI Event Assistant** on `ayojon.select`, enters *"Plan a 600-person university hackathon in Dhaka under ৳1,50,000 with stage audio and catering"*, and generates a structured RFQ sent to three verified Dhaka venues. After comparing itemized quotations and locking a venue booking deposit in `/organizer`, she creates the event draft. Aayojon automatically provisions `diu-tech-fest-2026.ayojon.select`. Nusrat selects the `PROMOTED` hosting tier (`৳1,499`, `1.5%` ticket commission), completes sandbox checkout, and publishes the microsite along with UTM tracking links (`CampaignLink`) and an assigned gate team.

### Scenario 2: Participant Discovering and Booking a Ticket Directly on a Custom Subdomain
*Rafiq*, an undergraduate student (**Event Participant**), previously signed in with Google on `https://ayojon.select`. Later, he clicks a shared social link directly to `https://diu-tech-fest-2026.ayojon.select`. Without redirecting back to the main domain or showing a signed-out navbar, his browser sends the `HttpOnly` `__aayojon_sso` cookie to `/api/sso`, receives a short-lived RS256 Firebase Custom Token, and authenticates seamlessly in place. He chooses a *Standard Competitor Pass*, applies an early-bird promo code on `/checkout`, pays via bKash sandbox, and immediately receives his `VALID` SVG QR pass inside `/wallet`—all without leaving the event subdomain.

### Scenario 3: Judge / Gate Evaluator Verifying Participant Passes and Judging Eligibility
At 8:30 AM on event day, *Mehedi* (**Judge / Gate Verification Staff**, `CHECKIN_STAFF`) opens `/scanner` on a mobile tablet. Because RBAC binds his membership strictly to *DIU Tech Fest 2026*, competitor events hosted by other clubs return `403 FORBIDDEN`. Mehedi scans Rafiq's QR badge: Cloud Firestore executes an atomic transaction transitioning `ticket.status` from `VALID` to `USED` and writes an immutable `CheckInRecord` confirming track eligibility (`Competition Participant`). Ten minutes later, another individual tries to reuse a screenshot of the same QR code; the scanner instantaneously returns `ALREADY_USED` with the original timestamp, blocking duplicate entry.

### Scenario 4: Platform Owner Auditing Revenue, Verifying Providers & Handling Abuse Reports
*Tariq* (**Platform Owner**, `SUPER_ADMIN`) reviews the `/admin` console. He approves two pending `RoleApplication` submissions for a verified Dhaka convention hall (`VENUE_OWNER`) and an AV production vendor (`VENDOR`), reviews an `AbuseReport` flagged against a suspicious third-party listing, suspends the violating event with a mandatory reason, and inspects `AuditLog` entries and the live commission ledger (`COMMISSION_5` `5%` payouts vs `BASIC`/`PROMOTED`/`PLUS`/`PREMIUM` hosting revenue).

---

## 4. Stakeholders

While Aayojon's internal RBAC engine defines 9 granular roles (`ATTENDEE`, `ORGANIZER_OWNER`, `EVENT_MANAGER`, `CHECKIN_STAFF`, `SPONSOR`, `VENUE_OWNER`, `VENDOR`, `ADMIN`, `SUPER_ADMIN`), all system governance and event delivery revolve around **four primary stakeholders** (plus B2B supply partners):

| Primary Stakeholder | Codebase Role Mapping | Core System Responsibilities |
|---|---|---|
| **1. Platform Owner** | `SUPER_ADMIN`, `ADMIN` | Platform governance, abuse moderation, event suspension/restoration, role & venue/vendor verification, global commission ledger oversight, immutable `AuditLog` & `NotificationJob` health monitoring. |
| **2. Organization Owners** | `ORGANIZER_OWNER` *(delegates to `EVENT_MANAGER`)* | Creating organizations & events, configuring `<slug>.ayojon.select` / external CNAMEs, choosing commission/hosting packages, managing ticket tiers & attendees, issuing venue/vendor RFQs, negotiating sponsorships, and tracking UTM attribution & net payouts. |
| **3. Judges (Evaluators & Gate Staff)** | `CHECKIN_STAFF` *(plus assigned event evaluation access)* | Scoped event gate & competition verification via `/scanner`: validating participant QR hashes atomically (`VALID` vs `ALREADY_USED`), verifying category/track passes, preventing multi-entry cheating, and reviewing assigned roster status. |
| **4. Event Participants** | `ATTENDEE` *(unauthenticated starts as `guest`)* | Discovering events via catalog/GPS, seamless cross-subdomain SSO sign-in, free/paid BDT ticket checkout, digital wallet management (`/wallet`), QR pass access (`/tickets/:id`), `.ics` calendar sync, and abuse reporting. |
| *Ecosystem Partners (Supporting)* | `VENUE_OWNER`, `VENDOR`, `SPONSOR` | Responding to RFQs with versioned quotations & booking locks (`/provider`); submitting event sponsorship proposals (`/sponsor`). |

---

## 5. User Profiles (Each Stakeholder)

### 5.1 Platform Owner (`SUPER_ADMIN` / `ADMIN`)
| Attribute | Profile Specification |
|---|---|
| **Typical Persona** | Operations Lead / Platform Founder in Dhaka overseeing marketplace integrity and payouts |
| **Primary Portal** | `/admin` (`SuperAdminConsolePage`) & `/profile` |
| **Technical Proficiency** | High — familiar with moderation workflows, audit logs, DNS status, and financial reconciliation |
| **Core Goals** | Keep marketplace fraud-free, verify legitimate venues/organizers quickly, audit commission revenue accurately, and ensure reliable webhook/email delivery |
| **Key Pain Points Solved** | Eliminates manual database edits to suspend bad listings, surfaces automated commission ledger breakdowns, and preserves an immutable `AuditLog` for every administrative action |

### 5.2 Organization Owner (`ORGANIZER_OWNER`)
| Attribute | Profile Specification |
|---|---|
| **Typical Persona** | University club president, conference convener, hackathon coordinator, or cultural show producer |
| **Primary Portal** | `/organizer` (`OrganizerWorkspacePage`) & `/ai-event-assistant` |
| **Technical Proficiency** | Moderate — comfortable with SaaS forms, UTM sharing links, CSV attendee exports, and DNS CNAME copy-paste |
| **Core Goals** | Launch a branded `<slug>.ayojon.select` page in minutes, book an affordable venue/AV setup via RFQs, minimize ticket commission (`5%` down to `0.5%`), and track real-time ticket sales |
| **Key Pain Points Solved** | Zero coding required for event microsites, single-click AI RFQ budgeting, automated fee calculation, and instant competitor-isolated attendee exports |

### 5.3 Judge / Gate & Competition Evaluator (`CHECKIN_STAFF`)
| Attribute | Profile Specification |
|---|---|
| **Typical Persona** | Competition judge, track coordinator, faculty advisor, or venue check-in volunteer |
| **Primary Portal** | `/scanner` (`CheckInScannerPage`) |
| **Technical Proficiency** | Basic to Moderate — operates fast on smartphones/tablets under crowded venue Wi-Fi or mobile data |
| **Core Goals** | Rapidly verify whether a participant's QR ticket is genuine, belongs to the assigned event, and has not already been redeemed or duplicated |
| **Key Pain Points Solved** | Replaces error-prone paper lists and manual spreadsheets with <1s atomic validation (`VALID`, `ALREADY_USED`, `INVALID_EVENT`) and strict isolation from unrelated events |

### 5.4 Event Participant (`ATTENDEE`)
| Attribute | Profile Specification |
|---|---|
| **Typical Persona** | University student, software engineer, startup founder, or concert-goer across Bangladesh (age 18–35) |
| **Primary Portal** | `/` (`HomePage`), `/events`, `<slug>.ayojon.select`, `/checkout`, `/wallet`, `/tickets/:id` |
| **Technical Proficiency** | Everyday mobile/web user — relies on Google Sign-In, bKash/Nagad checkout, and QR code screenshots/passes |
| **Core Goals** | Find nearby events, sign in once without friction across `ayojon.select` and organizer subdomains, pay safely in BDT, and keep tickets ready offline in the wallet |
| **Key Pain Points Solved** | Instant cross-subdomain login via SSO, guaranteed seat inventory without payment-race failures, and verifiable digital QR passes |

---

## 6. Scope

### 6.1 In-Scope
- **Multi-Tenant Discovery & Hosting:** Public catalog, location/GPS distance filtering ("Near You"), category browsing, auto-generated `<slug>.ayojon.select` microsites, and external CNAME verification (`cname.ayojon.select`).
- **Authentication & Cross-Subdomain SSO:** Firebase Auth (Email/Password, Google Sign-In, Custom Tokens) bridged across `ayojon.select` and `*.ayojon.select` via `/api/sso`.
- **Event Commerce & Ticketing:** Tiered hosting packages, ticket capacity locking, promo/UTM attribution, sandbox BDT payment provider state machines (`SSLCommerz`, `bKash`, `Nagad`), digital wallet, and `.ics` calendar downloads.
- **Venue, Vendor & Sponsor Marketplaces:** Geo-listed venues/vendors, multi-step RFQs, itemized quotations with revision snapshots, clarification messaging, deposit locking, and sponsor bid workflows.
- **Operations & Governance:** Scoped `/scanner` check-in/evaluation portal, `/admin` moderation console, `RoleApplication` approvals, and Gemini Live-DB RAG AI assistant.

### 6.2 Out-of-Scope (Current Release / Future Phase)
- Live production merchant PCI-DSS settlement APIs (current build operates against deterministic `SSLCOMMERZ_SANDBOX`, `BKASH_SANDBOX`, and `NAGAD_SANDBOX` adapters).
- Automated external SSL certificate provisioning on arbitrary third-party root domains outside Vercel's wildcard `*.ayojon.select` + custom domain configuration.
- Dedicated competition rubric scoring tables with multi-judge weighted leaderboards (judges currently leverage `CHECKIN_STAFF` verification + ticket tier/category validation, extensible to a dedicated `JudgeEvaluation` collection).
- Native iOS/Android mobile binaries (delivered today as a responsive PWA-ready React 19 web application).

---

## 7. Feasibility Study

| Dimension | Assessment & Evidence from Implementation |
|---|---|
| **Technical Feasibility** | **Verified & Operational.** Built on battle-tested serverless infrastructure: React 19 + Vite 6 SPA (`1.49s` production build), zero-dependency Node CommonJS Vercel functions (`api/tsconfig.json`), Firebase Auth, and Cloud Firestore with deterministic `MemoryJsonAdapter` fallback for offline/CI execution. Wildcard `*.ayojon.select` routing and RS256 cross-subdomain SSO are live in production (`api/sso.ts`). |
| **Operational Feasibility** | **High Adoption Readiness.** Role-specific portals (`/wallet`, `/organizer`, `/scanner`, `/provider`, `/sponsor`, `/admin`) require minimal training. Organizers do not need DNS expertise (`<slug>.ayojon.select` auto-assigns on creation), and Google Sign-In reduces participant onboarding friction to one click. |
| **Economic Feasibility** | **Self-Sustaining Dual Revenue Model.** Supports zero-barrier organizer onboarding (`COMMISSION_5`: `5.0%` commission on paid ticket sales) alongside tiered upfront BDT plans that lower transaction commission: `BASIC` (`৳799`, `2.5%`), `PROMOTED` (`৳1,499`, `1.5%`), `PLUS` (`৳2,699`, `1.0%`), `PREMIUM` (`৳4,999`, `0.5%`), plus `FEATURED_ADDON` (`+৳500`) and venue escrow booking commissions. Serverless hosting keeps idle infrastructure cost near `৳0`. |
| **Legal & Security Feasibility** | **Compliant by Design.** Passwords are managed exclusively by Google Firebase Auth; SSO cookies use `HttpOnly`, `Secure`, `SameSite=Lax`, and HMAC-SHA256 verification; declarative `firestore.rules` enforce cross-tenant isolation (`403 FORBIDDEN` on competitor reads) and prevent client-side privilege escalation (`status`/`platform_role` protected). |
| **Schedule Feasibility** | **Completed.** All core milestones (Auth/SSO, Firestore Adapter & RBAC, Microsite CNAME Routing, Marketplace & RFQ Engine, AI Live-DB RAG, and 110 Automated Tests) have been implemented and verified. |

---

## 8. Block Diagrams (For Each Stakeholder)

The figure below illustrates the dedicated capability blocks, portal boundaries, and shared security core for **Platform Owner**, **Organization Owners**, **Judges (Gate & Competition Evaluators)**, and **Event Participants**:

![Stakeholder Block Diagrams](diagrams/02-block-diagrams-stakeholders.svg)

| Stakeholder | Core Functional Blocks | Access & Isolation Boundary |
|---|---|---|
| **Platform Owner** | Moderation & Trust Engine (`AbuseReport`, Suspend/Restore), Role & Provider Verification (`RoleApplication`), Revenue & Commission Ledger, Immutable `AuditLog` & Health Queue. | Full platform governance across all organizations (`SUPER_ADMIN` / `ADMIN` permissions in `src/lib/permissions/rbac.ts`). |
| **Organization Owners** | Event Lifecycle Wizard, Subdomain & Custom CNAME Provisioner (`<slug>.ayojon.select`), Venue/Vendor RFQ & AI Procurement, Team Delegation, UTM Attribution & CSV Exports. | Strictly partitioned by `organization_id`; cannot access or mutate competitor events or attendee lists. |
| **Judges** | QR Token Verification Engine, Scope & Gate Timing Guard, Entry & Submission Audit, Live Gate/Evaluation Feed (`/scanner`). | Strictly bound to `eventId` assigned via `OrganizationMember` / staff assignment; competitor event scans rejected. |
| **Event Participants** | Event Discovery & Subdomain Microsites, Cross-Domain SSO Session (`/api/sso`), Atomic BDT Ticket Checkout, Digital Wallet (`/wallet`) & SVG QR Pass (`/tickets/:id`). | Reads/manages only documents matching `auth.uid == user_id`. |

---

## 9. Software Requirements Specification (SRS)

### 9.1 Functional Requirements

#### A. Identity, RBAC & Cross-Subdomain SSO
- **FR-01:** Users shall register and authenticate via Email/Password or Google OAuth popup (`src/lib/firebase/client.ts`).
- **FR-02:** All newly registered accounts shall default strictly to `ATTENDEE`; elevated roles (`ORGANIZER_OWNER`, `VENUE_OWNER`, `VENDOR`, `SPONSOR`) require an approved `RoleApplication`.
- **FR-03:** Upon sign-in on `ayojon.select`, the client shall `POST /api/sso` with a Firebase `idToken`; the server shall verify the RS256 JWT signature (against Google's `securetoken` X.509 certs or `accounts:lookup`) and issue an `HttpOnly`, `Secure`, `SameSite=Lax` cookie scoped to `Domain=.ayojon.select`.
- **FR-04:** On any `*.ayojon.select` subdomain visit with no active local Firebase session, `AuthProvider` shall block premature guest rendering (`loading = true`), `GET /api/sso`, receive a freshly minted RS256 Custom Token, and call `signInWithCustomToken`.
- **FR-05:** Signing out (`DELETE /api/sso`) shall clear Firebase Auth state, local storage session keys, and expire `__aayojon_sso` across `.ayojon.select`.
- **FR-06:** Central RBAC (`src/lib/permissions/rbac.ts`) and `firestore.rules` shall enforce all 35 permissions across 9 platform roles.

#### B. Multi-Tenant Event Lifecycle & Custom Subdomains
- **FR-07:** Organization Owners shall create events initially in `DRAFT` status without immediate payment; drafts shall remain hidden from public discovery.
- **FR-08:** On creation, the system shall assign a collision-safe `<slug>.ayojon.select` CNAME via `generateUniqueEventCname()`.
- **FR-09:** Organizers may customize their subdomain label or external domain CNAME (`normalizeCustomCname()`), rejecting reserved subdomains (`www`, `api`, `admin`, `cname`, `app`, etc.) and duplicate claims.
- **FR-10:** External custom domains shall be verifiable via live DNS-over-HTTPS CNAME inspection (`resolveLiveDnsCname()`) against `cname.ayojon.select`, setting status `VERIFIED` or `ERROR` while keeping default URLs operational.
- **FR-11:** Publishing an event requires either an active paid package entitlement (`BASIC`, `PROMOTED`, `PLUS`, `PREMIUM`) or explicit selection of the `COMMISSION_5` (`5%` post-sale) plan.
- **FR-12:** Visiting `https://<slug>.ayojon.select` shall resolve `TenantSubdomainShell` to the published event page (or `EVENT_UNPUBLISHED` / `NOT_FOUND` screen without leaking private drafts).

#### C. Ticketing, Checkout, Commissions & Wallet
- **FR-13:** Organizers shall configure multiple `TicketType` tiers with independent prices (`price_minor` in paisa), sales windows, and capacities.
- **FR-14:** Ticket checkout on both `/events/:slug/checkout` and subdomain `/checkout` shall execute atomic inventory checks (`runTransaction`) so concurrent buyers cannot oversell remaining seats.
- **FR-15:** Free event registration shall enforce `capacity` limits atomically and reject full-capacity requests.
- **FR-16:** Paid orders (`SSLCOMMERZ_SANDBOX`, `BKASH_SANDBOX`, `NAGAD_SANDBOX`) shall remain `PENDING` until a verified payment webhook confirms payment; browser return redirects without verified webhooks shall never mint tickets.
- **FR-17:** Duplicate webhook callbacks for the same `provider_tx_id` shall execute idempotently—emitting at most one `PAID` transition and one ticket set.
- **FR-18:** Commission payouts (`computeOrganizerNetPayout`) shall deduct `5.0%`, `2.5%`, `1.5%`, `1.0%`, or `0.5%` based on the event's active `PackageCode`.
- **FR-19:** Attendees shall view purchased passes, QR matrices (`QrMatrixSvg`), order history, and `.ics` calendar exports in `/wallet` and `/tickets/:id`.

#### D. Gate Check-In & Judge / Evaluator Verification
- **FR-20:** Judges and assigned `CHECKIN_STAFF` shall scan or enter ticket `qr_token_hash` values in `/scanner`.
- **FR-21:** `validateGateTicket(tokenOrHash, eventId)` shall atomically transition `VALID` -> `USED`, create a `CheckInRecord`, and return `ALREADY_USED` on any subsequent or concurrent duplicate scan.
- **FR-22:** Scans shall validate event assignment (`INVALID_EVENT`), cancellation (`CANCELLED`), and schedule window (`GATE_NOT_OPEN` / `GATE_CLOSED_EXPIRED`).

#### E. Venue, Vendor, Sponsor & AI RAG Ecosystem
- **FR-23:** Organizers shall browse verified Dhaka/Chattogram/Sylhet/Rajshahi/Khulna venues & vendors, filter by capacity/facilities, and submit multi-step `VenueRequest` RFQs.
- **FR-24:** Providers (`/provider`) shall submit itemized `Quotation` bids, create versioned `QuotationRevision` snapshots, exchange scoped `RFQMessage` threads, and lock booking deposits (`20%–30%`).
- **FR-25:** Sponsors (`/sponsor`) shall inspect open sponsorship opportunities and submit tiered bids managed by the host organization.
- **FR-26:** `POST /api/rag-chat` shall answer attendee/organizer queries using live catalog grounding and synthesize structured RFQ JSON (`normalizeStructuredRfq`) when event-planning intent is detected.

#### F. Moderation, Notifications & Audit Governance
- **FR-27:** Platform Owners (`/admin`) shall approve/reject `RoleApplication` submissions, toggle provider verified badges, suspend or restore events/users, and inspect platform-wide `AuditLog` entries.
- **FR-28:** Failed email/notification dispatches shall enqueue retryable `NotificationJob` records without issuing duplicate confirmations.
- **FR-29:** Uploaded event media shall be validated against allowed image/document MIME types and a strict `<= 5 MB` size limit (`QA-011`).

### 9.2 Non-Functional Requirements

| ID | Category | Requirement Specification |
|---|---|---|
| **NFR-01** | **Performance** | Subdomain tenant routes (`TenantSubdomainShell`) preload `EventDetailPage` statically while lazy-loading secondary routes; `/api/sso` completes cookie sync/restore under `10s` client timeout (`AbortSignal.timeout(10000)`). |
| **NFR-02** | **Security (Transport & Cookies)** | All traffic served over HTTPS/TLS; `__aayojon_sso` uses `HttpOnly`, `Secure`, `SameSite=Lax`, HMAC-SHA256 + `crypto.timingSafeEqual`; custom tokens expire in `3600s` (`1h`) and SSO cookies in `604800s` (`7d`). |
| **NFR-03** | **Security (Authorization)** | Zero client trust: `firestore.rules` validates Firebase `request.auth.uid`, role immutability, ownership, and event publication status independently of UI state. |
| **NFR-04** | **Data Consistency** | Ticket capacity decrements (`purchaseTicket`) and QR redemption (`validateGateTicket`) must be ACID-atomic (`runTransaction`) with zero phantom oversells or double check-ins. |
| **NFR-05** | **Availability & Fault Tolerance** | `/api/rag-chat` incorporates multi-model Gemini fallback plus deterministic local catalog synthesis (`buildFallbackRagResponse`) so AI assistance degrades gracefully if external LLM quotas fail. Client database layer supports offline `MemoryJsonAdapter`. |
| **NFR-06** | **Usability & Accessibility** | Clean light palette meeting WCAG 2.1 AA contrast (`bg-slate-50` / `#FAF9F6` surfaces, `text-slate-900` headings), responsive mobile-first layouts across `375px–1440px`, bilingual (`EN`/`BN` Hind Siliguri + Inter) typography support. |
| **NFR-07** | **Maintainability** | Strict TypeScript compilation (`tsc --noEmit`), isolated CommonJS config for Vercel APIs (`api/tsconfig.json`), and decoupled `DatabaseAdapter` interface. |

---

### 9.3 Use Case Diagram

![UML Use Case Diagram](diagrams/03-use-case-diagram.svg)

---

### 9.4 Use Case Descriptions

#### `UC-02`: Authenticate & Sync Cross-Subdomain SSO
| Field | Details |
|---|---|
| **Actors** | Event Participant, Organization Owner, Judge / Staff, Platform Owner |
| **Preconditions** | User visits `ayojon.select` or `*.ayojon.select`; `FIREBASE_SERVICE_ACCOUNT` is configured in Vercel env. |
| **Main Flow** | 1. User signs in via Email/Password or Google popup on `ayojon.select`.<br>2. Client obtains Firebase JWT `idToken` and posts to `/api/sso`.<br>3. `/api/sso` verifies the JWT RS256 signature using Google's X.509 certificates and sets `Set-Cookie: __aayojon_sso=...; Domain=.ayojon.select; HttpOnly; Secure; SameSite=Lax`.<br>4. User navigates to `<slug>.ayojon.select`; `AuthProvider` calls `GET /api/sso`.<br>5. `/api/sso` verifies the HMAC cookie, mints an RS256 Firebase Custom Token, and client calls `signInWithCustomToken()`. |
| **Alternate / Exception** | If `idToken` is invalid/expired, `/api/sso` returns `401`. If user signs in directly with Email/Password on a subdomain `/login`, SSO sync also works seamlessly. Google popup on subdomains redirects through `ayojon.select/login?ssoGoogle=1&returnUrl=...` to satisfy Firebase OAuth authorized domains. |
| **Postconditions** | User holds a valid Firebase Auth session on both root domain and every `*.ayojon.select` subdomain. |

#### `UC-03`: Book Tickets & Complete BDT Checkout on Microsite
| Field | Details |
|---|---|
| **Actors** | Event Participant, Payment Gateway (`SSLCommerz`/`bKash`/`Nagad`) |
| **Preconditions** | Target event is `PUBLISHED`; chosen `TicketType` has `capacity - sold_count >= qty`. |
| **Main Flow** | 1. Participant clicks **Get Tickets** on `events/:slug` or `<slug>.ayojon.select` -> opens `/checkout`.<br>2. Participant selects ticket tier, quantity, and optional promo code.<br>3. For paid orders, system creates `Order (PENDING)` and initiates payment session.<br>4. Payment gateway emits verified webhook callback.<br>5. System executes `runTransaction`: verifies capacity, increments `sold_count`, marks `Order = PAID`, creates `TicketRecord` (`VALID`) with unique `qr_token_hash`, and queues confirmation email. |
| **Alternate / Exception** | If concurrent buyers claim the last seat first, transaction aborts cleanly and alerts the user without minting tickets (`QA-005`). If browser returns without verified webhook, order remains `PENDING`/`AWAITING_VERIFICATION` with zero tickets issued (`QA-008`). |
| **Postconditions** | Issued ticket appears in Participant's `/wallet` and `/tickets/:id`. |

#### `UC-05` & `UC-06`: Create Event, Provision `<slug>.ayojon.select`, Select Plan & Publish
| Field | Details |
|---|---|
| **Actors** | Organization Owner, Payment Gateway, Google DNS-over-HTTPS |
| **Preconditions** | User is authenticated with `ORGANIZER_OWNER` (or `EVENT_MANAGER`) role. |
| **Main Flow** | 1. Owner enters event metadata, schedule, speakers, and ticket tiers in `/organizer`.<br>2. System saves event as `DRAFT` and auto-generates unique `<slug>.ayojon.select`.<br>3. Owner optionally attaches a custom domain CNAME pointing to `cname.ayojon.select` and triggers live DNS check.<br>4. Owner selects `COMMISSION_5` (`5%`) or pays an upfront tier (`BASIC`–`PREMIUM`).<br>5. Once entitlement is verified, event transitions to `PUBLISHED` and resolves publicly on marketplace and subdomain. |
| **Alternate / Exception** | Publishing without verified package payment or commission plan fails (`QA-004`). Duplicate or reserved CNAMEs are blocked (`QA-013B`). |
| **Postconditions** | Microsite URL `https://<slug>.ayojon.select` goes live immediately. |

#### `UC-07` & `UC-08`: Plan Event Budget with AI RAG & Procure Venues/Services
| Field | Details |
|---|---|
| **Actors** | Organization Owner, Venue/Vendor (`VENUE_OWNER`/`VENDOR`), Google Gemini API |
| **Preconditions** | Organizer enters event constraints in `/ai-event-assistant` or `AIAssistantWidget`. |
| **Main Flow** | 1. Client posts conversation + budget prompt to `POST /api/rag-chat`.<br>2. Handler merges live public events/venues catalog, computes relevance scores, and prompts Gemini (falling back deterministically if unavailable).<br>3. Assistant returns grounded recommendations + normalized `structuredRfq` JSON.<br>4. Organizer submits the pre-filled RFQ to matching venues/vendors.<br>5. Providers respond with itemized `Quotation` bids; organizer compares price-per-attendee and accepts one to lock dates via escrow deposit (`20%–30%`). |
| **Postconditions** | Venue booking is locked (`VenueBooking`) and quotations preserve audit revision snapshots (`QuotationRevision`). |

#### `UC-10`: Scan QR Ticket & Verify Entry / Competition Eligibility
| Field | Details |
|---|---|
| **Actors** | Judge / Gate Staff (`CHECKIN_STAFF`), Event Participant |
| **Preconditions** | Evaluator is assigned to the target `eventId`; event gate window is active. |
| **Main Flow** | 1. Judge opens `/scanner` and selects assigned event.<br>2. Judge scans participant's QR code (`qr_token_hash`).<br>3. System runs atomic gate validation transaction.<br>4. If `status === "VALID"` and event matches, status updates to `USED`, `CheckInRecord` is persisted, and UI displays green **VALID** confirmation with attendee & tier details. |
| **Alternate / Exception** | Subsequent scans of the same token return `ALREADY_USED` with timestamp; wrong event returns `INVALID_EVENT`; unauthorized staff returns `403 FORBIDDEN`. |
| **Postconditions** | Single-use entry integrity guaranteed (`QA-009`). |

#### `UC-12`: Platform Moderation, Provider Verification & Audit Review
| Field | Details |
|---|---|
| **Actors** | Platform Owner (`SUPER_ADMIN` / `ADMIN`) |
| **Preconditions** | Authenticated user holds `SUPER_ADMIN` or `ADMIN` role. |
| **Main Flow** | 1. Platform Owner reviews open `AbuseReport` items and `RoleApplication` queue in `/admin`.<br>2. Approves verified organizers/venues/vendors or suspends non-compliant events with a documented reason.<br>3. Every state mutation writes an immutable `AuditLog` (`actor_id`, `action`, `entity_id`, `reason`, timestamp). |
| **Postconditions** | Suspended events disappear from public marketplace and `<slug>.ayojon.select` renders `EVENT_UNPUBLISHED`. |

---

### 9.5 System Design & Detailed Architecture

![Aayojon Multi-Tenant Platform Architecture](diagrams/01-system-architecture.svg)

#### Architectural Layers Explained
1. **Layer 1 — Edge DNS & Multi-Tenant Routing (`src/lib/domain-routing.ts`, `src/components/routing/TenantSubdomainShell.tsx`):**
   - Incoming hostnames are parsed by `extractTenantHostname(hostname, search)` (also supporting `?__cname=` local dev simulation).
   - Requests to `ayojon.select` / `www.ayojon.select` / `*.vercel.app` boot the full marketplace router (`src/App.tsx`).
   - Requests to `<slug>.ayojon.select` or verified external CNAMEs immediately mount `TenantSubdomainShell`, statically importing `EventDetailPage` and serving local `/checkout`, `/login`, `/wallet`, `/profile`, and `/tickets/:id` without bouncing the user back to the main domain.
2. **Layer 2 — Presentation & Dual-Mode Client Gateway (`src/lib/db.ts`, `src/lib/firebase/firestore-adapter.ts`):**
   - React 19 SPA compiled with Vite 6 (`vercel.json` rewrites `/api/(.*)` to serverless functions and `/(.*)` to `/index.html`).
   - All data mutations pass through `DatabaseAdapter`, selecting Cloud Firestore in live environments and `MemoryJsonAdapter` in isolated automated test suites.
3. **Layer 3 — Vercel Serverless Functions (`api/sso.ts`, `api/rag-chat.ts`, `api/tsconfig.json`):**
   - `api/tsconfig.json` compiles `api/*.ts` to CommonJS (`"module": "CommonJS"`, `"moduleResolution": "node"`) so Node executes handlers cleanly without colliding with the frontend `"module": "ESNext"` Vite config.
   - Zero third-party npm dependencies in serverless functions (`crypto` + `fetch`), yielding tiny cold-start latency.
4. **Layer 4 — Identity, Persistence, Payments & AI (`firebase`, `firestore.rules`, Gemini):**
   - Firebase Project `ayojon-d3350` handles Auth and Firestore storage; `firestore.rules` enforces RBAC and field immutability on every read/write.

#### 9.5.1 DFD Level 0 (Context Diagram)

![Data Flow Diagram — Level 0](diagrams/04-dfd-level-0.svg)

#### 9.5.2 DFD Level 1

![Data Flow Diagram — Level 1](diagrams/05-dfd-level-1.svg)

| Process / Store ID | Name | Primary Inputs | Primary Outputs |
|---|---|---|---|
| **1.0** | Auth & Cross-Domain SSO | Email/Google credentials, `idToken`, `__aayojon_sso` cookie | Signed `.ayojon.select` cookie, RS256 Custom Token, `AuthUser` |
| **2.0** | Event & CNAME Routing | Event draft payload, custom CNAME string, Google DoH lookup | Unique `<slug>.ayojon.select`, `PUBLISHED` catalog, `TenantSubdomainShell` |
| **3.0** | Ticketing & Payments | Tier selection, promo code, payment webhook callback | Atomic `Order`, `PaymentRecord`, `TicketRecord` (`qr_token_hash`) |
| **4.0** | Gate Check-In & Judging | Scanned QR hash, assigned `eventId`, staff UID | Atomic `VALID -> USED` state, `CheckInRecord`, audit outcome |
| **5.0** | RFQ & Sponsor Hub | Organizer RFQ parameters, provider bids, sponsor proposals | `Quotation`, `QuotationRevision`, `VenueBooking`, `SponsorInquiry` |
| **6.0** | Live-DB AI RAG Engine | Natural-language prompt, live catalog items | Grounded response + `structuredRfq` JSON budget allocation |
| **7.0** | Governance & Audit | Abuse reports, role applications, moderation actions | `RoleApplication` decisions, `AuditLog`, commission ledger |
| **D1–D6** | Firestore Data Stores | Normalized collections in `ayojon-d3350` | Enforced via `firestore.rules` |

---

### 9.6 Activity Diagram

![End-to-End Swimlane Activity Diagram](diagrams/06-activity-diagram.svg)

---

### 9.7 Sequence Diagram

![Cross-Subdomain SSO & Atomic Ticketing Sequence](diagrams/07-sequence-diagram.svg)

---

### 9.8 Class Diagram

![UML Class Diagram](diagrams/08-class-diagram.svg)

---

### 9.9 Entity-Relationship Diagram (ERD)

![Entity-Relationship Diagram](diagrams/09-erd.svg)

#### Key Firestore Collections & Uniqueness Constraints (`src/lib/firebase/firestore-schema.ts`, `src/lib/types.ts`)
- **`profiles`**: `id` (Firebase `uid`, PK), `email`, `platform_role`, `status` (`ACTIVE`/`SUSPENDED`), `preferred_city`.
- **`organizations`**: `id` (PK), `owner_id` (FK), `slug`, `custom_domain`, `custom_domain_status` (`NONE`/`PENDING_DNS`/`VERIFIED`/`ERROR`).
- **`events`**: `id` (PK), `organization_id` (FK), `slug`, `custom_cname` (Unique), `status` (`DRAFT`/`PUBLISHED`/`CANCELLED`/`SUSPENDED`), `package_code`, `commission_bps`.
- **`ticket_types` & `tickets`**: `ticket_types.event_id` -> `events.id`; `tickets.qr_token_hash` (Unique), `status` (`VALID`/`USED`/`CANCELLED`/`TRANSFERRED`).
- **`orders` & `payments`**: `id` (PK), `order_type` (`TICKET`/`PACKAGE`/`PROMOTION`/`VENUE_BOOKING_DEPOSIT`), `provider_tx_id` (Unique for idempotency).
- **`check_ins` & `audit_logs`**: Append-only operational and governance records.

---

### 9.10 Testing

Aayojon employs a six-suite automated test harness (`npm test` -> `tests/test-runner.ts`) running against TypeScript compiled to CommonJS (`.test-dist`), paired with static type checking (`npx tsc --noEmit`), Vite production bundling (`npm run build`), and isolated Node CommonJS serverless simulation (`tsc -p api/tsconfig.json`).

#### Observed Test Suite Verification Matrix (`110 / 110 Passing`)
| Suite | Script / Scope | Verified Cases | Key Invariants Validated |
|---|---|---|---|
| **Suite 1/6 — Domain QA Invariants** | `tests/qa-suite.test.ts` | **18 / 18 PASS** | Draft visibility (`QA-001`), Basic ৳799 activation (`QA-002`), idempotent duplicate webhooks (`QA-003`), publish block on unpaid package (`QA-004`), concurrent last-ticket race lock (`QA-005`), full-capacity rejection (`QA-006`), redirect-without-webhook guard (`QA-008`), duplicate QR scan -> `ALREADY_USED` (`QA-009`), cross-organizer `403` isolation (`QA-010`), `>5MB` / `.exe` upload block (`QA-011`), custom CNAME collisions (`QA-013B`, `QA-016`), `5%` vs `0.5%–2.5%` commission ledger (`QA-015`), cross-subdomain RS256 SSO & `returnUrl` open-redirect guard (`QA-017`), notification retry (`QA-014`). |
| **Suite 2/6 — Firebase Auth & Middleware** | `tests/firebase-auth.test.ts` | **8 / 8 PASS** | Email/password signup + default role assignment, valid/invalid credentials, sign-out cleanup, session persistence, 5+ role mappings, persona bridge, API token verification middleware (`withAuth`). |
| **Suite 3/6 — Venue & Services Marketplace** | `tests/marketplace-rfq.test.ts` | **8 / 8 PASS** | Partner venue catalog integrity, multi-step RFQ creation, itemized quotation financial invariants, revision audit snapshots, lowest-bid & per-attendee comparisons, scoped Q&A messaging, escrow deposit lock, AI budget synthesis (`VRFQ-001..008`). |
| **Suite 4/6 — Centralized RBAC Security** | `tests/rbac.test.ts` | **15 / 15 PASS** | Guest public read-only vs `401 UNAUTHENTICATED`, cross-attendee ticket isolation (`403`), cross-organizer edit block (`403`), sponsor & assigned scanner scoping, superadmin escalation blocks. |
| **Suite 5/6 — Persona Behavioral Matrix** | `tests/persona-behavioral-matrix.test.ts` | **50 / 50 PASS** | End-to-end multi-persona journeys, permission boundaries, checkout flows, notifications, and multi-role context switching (`0` failures). |
| **Suite 6/6 — AI Assistant & Live-DB RAG** | `tests/ai-rag-assistant.test.ts` | **11 / 11 PASS** | Live catalog merging (`mergeRagCatalogs`), top-K context retrieval, off-topic coach guardrail (`isCoachTopic`), structured RFQ parameter normalization, Gemini multi-endpoint resolution, fallback synthesis. |
| **Build & Serverless Checks** | `tsc --noEmit`, `tsc -p api/tsconfig.json`, `vite build` | **PASS** | `0` TypeScript errors; compiled `api/sso.js` executes cleanly under Node CommonJS returning `200 JSON`; Vite builds 1,984 modules cleanly in `1.49s`. |

---

### 9.11 User Manual

#### A. For Event Participants (`ATTENDEE`)
1. **Discover & Sign In:** Visit `https://ayojon.select` (or `/events`). Click **Sign In** and log in with Google or Email/Password. Your session automatically carries over to every `<slug>.ayojon.select` event link.
2. **Book Tickets:** Open any event microsite, select ticket tier & quantity, click **Get Tickets** to enter `/checkout`, complete registration or BDT sandbox payment, and wait for confirmation.
3. **Access QR Pass:** Open **Wallet** (`/wallet`) from the top navigation bar to view your QR pass (`/tickets/:id`) or click **Add to Calendar** (`.ics`). Present the QR code at the venue gate.

#### B. For Organization Owners (`ORGANIZER_OWNER`)
1. **Apply / Switch to Organizer:** Open **Organizer Workspace** (`/organizer`).
2. **Plan with AI & Book a Venue:** Open `/ai-event-assistant` or the floating AI assistant widget to describe your guest count, city, and budget, then click to convert the generated parameters into a Venue/Vendor **RFQ**. Compare incoming bids in `/organizer` and accept one to lock the venue.
3. **Launch Your Event Microsite:** Click **Create Event**, fill details, ticket tiers, and custom domain slug (auto-assigned `<slug>.ayojon.select`), choose `COMMISSION_5` (`5%`) or an upfront package (`BASIC`–`PREMIUM`), and publish.
4. **Manage Staff & Check Analytics:** Add **Gate/Judge Staff (`CHECKIN_STAFF`)** emails under your organization, generate UTM **Campaign Links**, and export attendee CSV lists.

#### C. For Judges & Gate Evaluators (`CHECKIN_STAFF`)
1. **Open Scanner Terminal:** Sign in with your assigned staff/judge account and open `/scanner`.
2. **Select Assigned Event:** Pick the active event from the scoped dropdown (unrelated competitor events are hidden).
3. **Validate Participant QR:** Scan or paste the participant's QR token. Confirm **VALID** (green) before permitting entry or competition check-in; refuse entry on **ALREADY_USED** or **INVALID_EVENT** alerts.

#### D. For Platform Owner (`SUPER_ADMIN`)
1. **Open Admin Console:** Navigate to `/admin` (`SuperAdminConsolePage`).
2. **Approve Applications & Verify Providers:** Review pending organizer, venue, vendor, and sponsor `RoleApplication` submissions.
3. **Moderate & Audit:** Suspend policy-violating events with an explicit audit reason, verify commission totals across orders, and monitor `NotificationJob` retry queues.

---

## 10. Security, RBAC & Deployment Architecture

### 10.1 Cross-Subdomain SSO Security Model (`api/sso.ts`)
- **Token Issuance (`POST /api/sso`):** Verifies the caller's Firebase ID Token JWT locally using RS256 against Google's `https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com` keys (`aud` & `iss` matched to `project_id`, fallback to `accounts:lookup` with explicit `Referer`).
- **Cookie Security:** Mints an HMAC-SHA256 payload signed with a SHA-256 secret derived from the service account private key (`verifySsoCookieValue` checks with `crypto.timingSafeEqual`) inside cookie `__aayojon_sso` with `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, and `Domain=.ayojon.select`.
- **Session Restoration (`GET /api/sso`):** Reads `__aayojon_sso`, validates HMAC + `exp`, and mints a 1-hour RS256 Firebase Custom Token scoped strictly to `session.uid` without exposing any private key material.
- **Hardening Recommendation:** Adding an explicit `Origin` / `Sec-Fetch-Site` check on `POST`/`DELETE /api/sso` and an optional independent `SSO_SECRET` env var further strengthens CSRF and key-rotation posture.

### 10.2 Production Environment Variables & Deployment (`Vercel` + `Firebase`)
| Variable | Scope | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID` | Client Build + Server | Configures Firebase SDK for project `ayojon-d3350`. |
| `FIREBASE_SERVICE_ACCOUNT` | Vercel Server Only | Service account JSON (raw or base64) used by `/api/sso` to mint RS256 Firebase Custom Tokens. |
| `GEMINI_API_KEY` | Vercel Server Only | Google Gemini API key powering `/api/rag-chat` (optional `GEMINI_API_KEYS` comma-separated pool). |
| `SSO_SECRET` *(optional)* | Vercel Server Only | Optional override HMAC secret when rotating cookie keys independently of `FIREBASE_SERVICE_ACCOUNT`. |

---

## 11. Glossary & Future Roadmap

### 11.1 Glossary
- **CNAME (Canonical Name):** DNS record mapping `<slug>.ayojon.select` or external domains to `cname.ayojon.select`.
- **DoH:** DNS-over-HTTPS (used via `dns.google/resolve` for live CNAME verification in `resolveLiveDnsCname()`).
- **Idempotency:** Guaranteeing duplicate webhook deliveries or repeated QR scans do not apply duplicate state transitions.
- **Minor Units (Paisa):** Integer currency representation where `100 paisa = ৳1 BDT` (`price_minor: 79900` = `৳799`), avoiding IEEE-754 floating-point rounding errors.
- **RAG (Retrieval-Augmented Generation):** Grounding Gemini responses on real-time Firestore catalog items (`events`, `venues`) prior to generation.

### 11.2 Future Roadmap
1. **Live Production Payment Settlement:** Swap `SSLCOMMERZ_SANDBOX` / `BKASH_SANDBOX` / `NAGAD_SANDBOX` with live merchant HMAC-signed IPN webhooks.
2. **Dedicated Judge Evaluation Module:** Extend `CHECKIN_STAFF` with track rubrics, team project submission links, and weighted scoring leaderboards per hackathon/competition.
3. **Automated Custom Domain TLS:** Integrate Vercel Domains API automatically on `POST` when verified organizers connect non-`ayojon.select` apex/CNAME domains.
4. **Origin-Checked & Revocable SSO Sessions:** Enforce `Origin` / `Sec-Fetch-Site` validation on `/api/sso` and check Firebase `tokensValidAfterTime` prior to minting custom tokens.
