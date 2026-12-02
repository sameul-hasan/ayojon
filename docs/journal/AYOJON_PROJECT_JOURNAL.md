# Aayojon (আয়োজন) — Project Development Journal & Weekly Capstone Logbook

**Project Title:** Aayojon.Select — Unified Event Discovery, Ticketing, Vendor RFQ & AI Planning Platform  
**Build Period:** November 11, 2026 – December 2, 2026 (4-Week Intensive Capstone Build)  
**Target Domain & Deployment:** `ayojon.select` / `*.ayojon.select` (React 19, Vite 6, TypeScript, Tailwind CSS v4, Firebase Auth, Cloud Firestore, Vercel Serverless)  

---

## 1. Team Roster & Track Division

| Member Name | Student ID | Section | Primary Engineering Track | Key Ownership Areas |
|---|---|---|---|---|
| **Sameul Hasan** | `232-35-334` | `B1` | Systems Architecture, Security, Subdomains & AI Pipeline | React 19 router & SPA rewrites, Firebase Auth (`ayojon-d3350`), Firestore schema & declarative RBAC rules, Wildcard subdomains (`<slug>.ayojon.select`), Cross-subdomain RS256 SSO (`/api/sso`), Live-DB AI RAG pipeline (`/api/rag-chat`), Super Admin Console & Vercel deployment |
| **Jannatul Ferdous Achol** | `232-35-587` | `B1` | Product UI/UX, Commerce Flows, Attendee Portals, SRS & QA | Light festive brand design system & tokens, Event & Venue marketplace discovery, BDT Checkout Terminal (bKash, Nagad, SSLCommerz), Attendee Wallet PWA & single-scan QR Gate Scanner, Venue RFQ & Sponsor Partner Portals, Complete SRS, 14 Technical Diagrams, Manual UI/SIT CSVs & Defense Presentation Suite |

> **Collaboration Model:** Both team members followed a dual-owner pair-review workflow across every sprint—one member led implementation on each module while the other conducted integration testing, edge-case validation, UI contrast/responsiveness review, and documentation verification before merging to `main`.

---

## 2. Module Ownership & Collaboration Matrix

| # | Platform Module | Primary Lead | Collaborator & Reviewer | Key Technical Artifacts & Evidence |
|---|---|---|---|---|
| 1 | **Authentication & Role-Based Access (RBAC)** | Sameul Hasan (`232-35-334`) | Jannatul Ferdous Achol (`232-35-587`) | Firebase Auth Google & Email integration, dynamic RBAC navbar, `9 roles / 35 permissions` |
| 2 | **Firestore Schema, Rules & Atomic Transactions** | Sameul Hasan (`232-35-334`) | Jannatul Ferdous Achol (`232-35-587`) | `firestore.rules` (`isAdmin` + tenant isolation), capacity lock & ticket redemption transactions |
| 3 | **Event & Venue Marketplace Discovery** | Jannatul Ferdous Achol (`232-35-587`) | Sameul Hasan (`232-35-334`) | City/division filter, category chips, GPS `NearYou` proximity discovery, curated Bangladeshi dataset |
| 4 | **Ticketing & BDT Payment Verification** | Jannatul Ferdous Achol (`232-35-587`) | Sameul Hasan (`232-35-334`) | Promo tiers, bKash/Nagad/SSLCommerz terminal, TrxID proof submission, Admin/Org receiving verification |
| 5 | **Attendee Wallet PWA & Single-Scan QR Gate** | Jannatul Ferdous Achol (`232-35-587`) | Sameul Hasan (`232-35-334`) | `/wallet` digital QR pass vault, `.ics` calendar export, `/scanner` atomic `VALID -> USED` validation |
| 6 | **Organizer Studio & Wildcard / Custom CNAME** | Sameul Hasan (`232-35-334`) | Jannatul Ferdous Achol (`232-35-587`) | Event builder wizard, hosting packages, Google DoH CNAME checks, automatic `<slug>.ayojon.select` |
| 7 | **Cross-Subdomain RS256 SSO (`/api/sso`)** | Sameul Hasan (`232-35-334`) | Jannatul Ferdous Achol (`232-35-587`) | CommonJS Vercel serverless signer, `.ayojon.select` shared session cookie & Custom Token minting |
| 8 | **Venue RFQs, Quotations & Sponsor Portals** | Jannatul Ferdous Achol (`232-35-587`) | Sameul Hasan (`232-35-334`) | `RfqBuilderWizard`, itemized quote threads, deposit routing (`/provider`), sponsor proposals (`/sponsor`) |
| 9 | **Live-DB AI Event Assistant (`/api/rag-chat`)** | Sameul Hasan (`232-35-334`) | Jannatul Ferdous Achol (`232-35-587`) | 60s Firestore cache, city-locked top-6 RAG retrieval, Gemini/Groq cascade + 1-click AI-to-RFQ prefill |
| 10 | **SRS, Technical Diagrams, QA Suites & Defense Deck** | Jannatul Ferdous Achol (`232-35-587`) | Sameul Hasan (`232-35-334`) | [AYOJON_SRS.pdf](../srs/AYOJON_SRS.pdf), 14 SVG diagrams, 3 QA CSVs, `/present/*` defense suite |

---

## 3. Weekly Sprint Development Logbook

### Week 1 — Foundation, Firebase Auth, RBAC & Commerce Core (`Nov 11 – Nov 16, 2026`)

**Sprint Objectives:** Establish the unified React 19 + TypeScript architecture, connect live Cloud Firestore & Firebase Auth, enforce dynamic role-based navigation across portals, and launch Bangladeshi event discovery alongside the BDT checkout terminal.

#### Progress Log — Sameul Hasan (`232-35-334`)
- **Nov 11:** Refactored initial prototype into pure React dynamic routing, eliminated static persona/mock fallbacks, and configured the live `ayojon-d3350` Firebase project with Google & email/password authentication.
- **Nov 11–12:** Built declarative Cloud Firestore CRUD bindings (`firestore-schema.ts`), updated `firestore.rules` with `super_admin` and `isAdmin` guards, and added SPA rewrite configurations across Vercel, Netlify, and Firebase Hosting.
- **Nov 12:** Implemented live Super Admin Console data loading from Firestore and stabilized user profile persistence.
- **Nov 13:** Added static-hosting client-API Firestore fallback for `/api/v1/orders` and checkout order creation paths to prevent serverless cold-start failures.

#### Progress Log — Jannatul Ferdous Achol (`232-35-587`)
- **Nov 11:** Designed Aayojon's brand token pipeline (`Inter` + `Hind Siliguri` Bengali typography support), single dynamic RBAC navbar, and dedicated mobile icon header.
- **Nov 12:** Built the dedicated Profile page, streamlined role dropdowns, authored Organizer hosting package guides on `/about`, and aligned domain branding (`ayojon.select`).
- **Nov 13:** Populated verified Bangladeshi multi-region events and venues catalog and launched the upgraded checkout payment terminal with organizer/staff/admin TrxID verification workflows.
- **Nov 13:** Diagnosed and fixed React `useMemo` ordering before early loading returns on the marketplace home view.

#### Joint Collaboration & Review Checkpoint
- Paired together to test end-to-end Firebase Auth state restoration after full page reloads and audited role-dropdown visibility for Attendees, Organizers, Venues, Sponsors, Staff, and Super Admins.
- Jointly verified real Bangladeshi city filtering and checkout calculation totals across promo tiers.

#### Challenges & Resolutions
- **Challenge:** Custom-domain sign-in (`ayojon.select`) initially lost runtime Firebase environment keys and hit 404 errors on deep reloads.  
  **Resolution:** Sameul baked live Firebase configuration safely into build defines and added hosting SPA rewrites, while Achol verified login flows across `/` and `/checkout` routes.

---

### Week 2 — Payment Hardening, Live-DB AI RAG Assistant & Security (`Nov 17 – Nov 23, 2026`)

**Sprint Objectives:** Lock checkout routes behind authenticated sessions, build the retrieval-augmented AI event planning assistant grounded in live Firestore records, and ship curated visual documentation.

#### Progress Log — Sameul Hasan (`232-35-334`)
- **Nov 17:** Protected `/checkout` behind authenticated route guards and hardened server/client TrxID validation logic.
- **Nov 19:** Engineered the `/api/rag-chat` live Firestore RAG endpoint with city-scoped event/venue retrieval, Gemini model cascade fallback, and automatic AI-to-DB RFQ dispatch (`auto-save AI RFQs`).
- **Nov 19:** Scoped RAG lookup strictly to event/venue/planning queries, blocked irrelevant/private database probes, persisted per-user AI chat history across reloads, and tightened `firestore.rules`.

#### Progress Log — Jannatul Ferdous Achol (`232-35-587`)
- **Nov 17:** Aligned light festive UI polish across marketplace and payment cards, resolved `Featured` badge alignment issues, and verified checkout contrast states.
- **Nov 18:** Captured verified workflow screenshots across Marketplace, Wallet, Checkout Steps 1–5, Provider, and Admin views, authoring the visual README pack (`docs/screenshots/`).
- **Nov 19:** Built rich Markdown message rendering inside `AIAssistantWidget`, refined responsive mobile chat drawers, and prevented accidental RFQ cards on casual greetings.

#### Joint Collaboration & Review Checkpoint
- Tested multi-turn AI planning conversations together using realistic BDT budgets in Dhaka, Chattogram, and Sylhet to confirm returned venues matched live database entries rather than LLM hallucinations.
- Audited `firestore.rules` queries to ensure unauthenticated callers cannot trigger checkout writes or read private organizer payouts.

#### Challenges & Resolutions
- **Challenge:** Greeting prompts occasionally triggered unintended structured RFQ drafts in chat, and LLM API quotas occasionally throttled.  
  **Resolution:** Achol updated message parsing and conversational greeting gates in `AIAssistantWidget`, while Sameul added Gemini cascade + Groq/deterministic local fallback in `/api/rag-chat`.

---

### Week 3 — Attendee Wallet PWA, Single-Scan QR Gate & Brand Identity (`Nov 24 – Nov 29, 2026`)

**Sprint Objectives:** Deliver offline-friendly QR ticketing in `/wallet`, zero-duplicate gate validation in `/scanner`, closed-loop RFQ/Sponsor bidding, and unify the lavender/logo visual identity.

#### Progress Log — Sameul Hasan (`232-35-334`)
- **Nov 27:** Completed Phases 5–8 Firestore real-time synchronization, permission hardening across all 5 portals (`resolving all user related role-based problems`), and regression invariant verification across `ai-rag` and `rfq` pipelines.
- **Nov 28:** Wired Admin live receiving-account governance (`bKash`, `Nagad`, `SSLCommerz`), CNAME DNS state tracking on `ayojon.select`, and atomic single-use gate transaction guards.

#### Progress Log — Jannatul Ferdous Achol (`232-35-587`)
- **Nov 27:** Built Phases 1–4 Attendee Wallet PWA (`/wallet`) with digital QR passes and `.ics` calendar export, dedicated Check-In Staff QR Scanner (`/scanner`) with instant `VALID / ALREADY_USED / WRONG_EVENT` feedback, and multi-turn AI-to-RFQ prefill (`RfqBuilderWizard`).
- **Nov 28:** Standardized the light lavender surface palette, `/logo.png` / `/logo-icon.png` identity across navigation bars, zero-fee free-event attendee checkout UX, and admin payment review views.

#### Joint Collaboration & Review Checkpoint
- Executed closed-loop end-to-end rehearsals: Attendee checks out ticket in BDT -> Organizer/Admin approves TrxID -> Ticket appears in `/wallet` -> Gate Staff scans QR twice to confirm second scan strictly rejects as `ALREADY_USED`.
- Tested end-to-end Venue RFQ creation -> Itemized Provider Quotation -> Deposit Account Confirmation -> Sponsor Proposal acceptance.

#### Challenges & Resolutions
- **Challenge:** Race conditions or repeated camera scans at busy entry gates could allow duplicate ticket validation.  
  **Resolution:** Sameul enforced atomic Firestore read-verify-write transactions switching `status` from `VALID` to `USED` once, while Achol built unmistakable green/red scanner result cards and audio/visual state locks in `/scanner`.

---

### Week 4 — Wildcard Subdomains, RS256 SSO, SRS Book, Diagrams & Defense (`Nov 30 – Dec 2, 2026`)

**Sprint Objectives:** Enable instant event microsites on wildcard subdomains with seamless cross-subdomain SSO, compile complete IEEE-aligned SRS + 14 vector diagrams, run formal UI/SIT test suites, and build the capstone defense presentation suite.

#### Progress Log — Sameul Hasan (`232-35-334`)
- **Nov 30:** Implemented `TenantSubdomainShell` and Vercel wildcard routing so every published event resolves on `<slug>.ayojon.select` plus custom external CNAME domains (`resolveLiveDnsCname`).
- **Dec 01:** Built and hardened `/api/sso` CommonJS serverless authentication (`tsconfig` for Vercel CJS functions, multiline service-account PEM parsing, local Firebase ID token verification, `.ayojon.select` shared session cookie + custom token minting) so logged-in users remain signed in across microsites.
- **Dec 02 (Security & Consistency Audit):** Hardened `/api/sso` (`api/sso.ts`) with explicit `Origin` and `Sec-Fetch-Site` validation (`QA-017B`), tightened `firestore.rules` to lock `__platform_payment_accounts__` and `categories` strictly to `isAdmin()` while scoping organization/event writes to owning organizers, unified student IDs and stack references, and resolved final payment status & CNAME edge cases cleanly across `npx tsc --noEmit && npm run build`.

#### Progress Log — Jannatul Ferdous Achol (`232-35-587`)
- **Dec 01–02:** Authored the complete 11-section Software Requirements Specification (`docs/srs/AYOJON_SRS.md` & `AYOJON_SRS.pdf`), One-Page Proposal, and 14 outlined `Times New Roman` technical diagrams (Stakeholder Block Diagrams `Fig. 8.1–8.4`, System Architecture, Use Case, DFD Levels 0/1/2, AI Pipeline, Activity, Sequence, Class, ERD) in `docs/diagrams/svg/` and exported PNGs.
- **Dec 01:** Authored and executed the structured Manual UI Test Cases, Execution Logs, and SIT Defect Report CSVs (`docs/testing/`).
- **Dec 02:** Designed and built the interactive 3-route light presentation suite: Single-Page Proposal (`/present/start` with `1–5` walkthrough & problem-solution pairing), 10-Slide Keynote Deck (`/present/final` with speaker notes, laser pointer & timer), and 3D Interactive SRS Book (`/present/srs` with clickable Page-2 Contents, full-text search, bookmarks & A4 PDF export).

#### Joint Collaboration & Review Checkpoint
- Conducted full pre-defense verification across all 3 `/present/*` routes at `1440×900` desktop resolution and A4/16:9 PDF print exports.
- Cross-checked every requirement ID, diagram figure number, and testing CSV pass count against the live deployed codebase so SRS, slides, and application match 100%.

#### Challenges & Resolutions
- **Challenge:** Firebase Hosting/Vercel serverless CommonJS compilation caused runtime crypto import errors on `/api/sso` across subdomains, and dense tables in the interactive SRS book initially overflowed fixed leaves.  
  **Resolution:** Sameul added a dedicated CommonJS serverless config and local JWT verification in `/api/sso`, while Achol engineered a pixel-budgeted pagination parser in `SrsBookParser.ts` and uniform `580×720` 3D book spreads.

---

## 4. Final Verified Deliverables Summary

| Deliverable Category | Specification / Outcome | Repository Location |
|---|---|---|
| **Multi-Tenant Web Platform** | 5 Isolated Role Portals (`9 roles / 35 permissions`), Real-Time Cloud Firestore, `0%` Duplicate Gate Entry | `src/pages/`, `firestore.rules` |
| **Subdomains & Cross-Domain SSO** | Automatic `<slug>.ayojon.select` microsites + CNAME DoH verification + `/api/sso` RS256 session continuity | `api/sso.ts`, `src/components/routing/` |
| **Live-DB AI Event Assistant** | Grounded Gemini/Groq RAG pipeline with deterministic fallback & 1-click `RfqBuilderWizard` handoff | `api/rag-chat.ts`, `src/components/ai/` |
| **Software Requirements Spec** | Full 11-chapter SRS (`61 uniform book pages` in web reader + downloadable PDF/DOCX) | `docs/srs/AYOJON_SRS.pdf` |
| **Technical Blueprints** | 14 Verified SVG + PNG diagrams (Block, System Architecture, Use Case, DFD 0–2, AI RAG, UML, ERD) | `docs/diagrams/svg/` |
| **Quality Assurance Suites** | `111/111` Automated Tests across 6 Suites (`19` Domain QA, `8` Auth, `8` Marketplace/RFQ, `15` RBAC, `50` Persona E2E, `11` AI RAG) + `16` Manual UI & `6` SIT Cases | `docs/testing/*.csv`, `tests/` |
| **Defense Presentation Suite** | 16:9 Proposal (`/present/start`), 10-Slide Keynote Deck (`/present/final`), 3D SRS Book (`/present/srs`) | `src/pages/Present*.tsx` |

---

## 5. Joint Team Reflection

Building **Aayojon** required balancing rapid iteration across full-stack cloud infrastructure with disciplined engineering documentation. Splitting core backend security, multi-tenant routing, and AI retrieval (**Sameul Hasan**) alongside marketplace UI/UX, BDT commerce, QR ticketing workflows, system modeling, and QA (**Jannatul Ferdous Achol**) enabled us to ship clean weekly vertical slices without integration bottlenecks. Daily end-to-end verification against real Bangladeshi event scenarios caught critical edge cases early—most notably cross-subdomain authentication persistence, atomic QR gate locking, and reliable fallback behavior inside the Live-DB AI planner.

---

## 6. Capstone Team & Supervisor Sign-Off

| Team Role | Name | Student ID | Section | Signature | Date |
|---|---|---|---|---|---|
| **Team Member 1** | Sameul Hasan | `232-35-334` | `B1` | ________________________ | Dec 02, 2026 |
| **Team Member 2** | Jannatul Ferdous Achol | `232-35-587` | `B1` | ________________________ | Dec 02, 2026 |
| **Course Supervisor** | ___________________________ | — | `B1` | ________________________ | ____ / ____ / 2026 |
