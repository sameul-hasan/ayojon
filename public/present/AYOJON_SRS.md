# AAYOJON.SELECT — Software Requirements Specification (SRS)

## Document Overview

This document describes **Aayojon.Select** (**Aayojon / আয়োজন**), a web platform that helps people discover events across Bangladesh and gives event organizers tools to publish branded event pages, sell tickets, arrange venues and vendors, manage gate entry, and route payments cleanly. It is written as a clear, professional Software Requirements Specification (SRS) explaining what the system does, who uses it, and how its core components work together.

| Item | Description |
|---|---|
| **Project Name** | Aayojon (আয়োজন) / Aayojon.Select |
| **Capstone Team (Section B1)** | Sameul Hasan (`232-35-334`) & Jannatul Ferdous Achol (`232-35-587`) |
| **Main Purpose** | Event discovery, custom event microsites, ticketing, live payment account routing, venue/vendor RFQs, and gate check-in operations |
| **Main Users** | Platform Owner, Organization Owners, Check-In / Gate Staff, Event Participants *(plus Venue Owners, Vendors, and Sponsors)* |
| **Technology** | React 19, Vite 6, TypeScript, Tailwind CSS, Vercel Serverless (Node CommonJS), Firebase Auth & Cloud Firestore, Google Gemini API |
| **Document Basis** | Verified Aayojon.Select architecture, codebase, and automated/manual test results |

---

## Contents

1. Introduction (`1.1 Problem Statement`, `1.2 Objective`)  
2. Key Features  
3. Scenario Writing  
4. Stakeholders  
5. User Profiles  
6. Scope  
7. Feasibility Study  
8. Stakeholder Block Diagrams (`Fig. 8.1` – `Fig. 8.4`)  
9. Software Requirements Specification  
   - 9.1 Functional Requirements  
   - 9.2 Non-Functional Requirements  
   - 9.3 Use Case Diagram (`Fig. 9.3`)  
   - 9.4 Use Case Descriptions  
   - 9.5 System Design (`Fig. 9.5`, `9.5.1 DFD Level 0`, `9.5.2 DFD Level 1`, `9.5.3 DFD Level 2`, `9.5.4 AI RAG Pipeline`)  
   - 9.6 Activity Diagram (`Fig. 9.6`)  
   - 9.7 Sequence Diagram (`Fig. 9.7`)  
   - 9.8 Class Diagram (`Fig. 9.8`)  
   - 9.9 Entity-Relationship Diagram (`Fig. 9.9`)  
   - 9.10 Testing (`9.10.1 Manual UI Testing`, `9.10.2 Automation Testing`)  
   - 9.11 User Manual  
10. Security and Deployment  
11. Glossary and Future Work  

---

## 1. Introduction

Finding events, registering participants, collecting payments, and checking tickets are often handled through separate tools. An organizer may create a social media event, collect registrations through an external form, confirm payments by inspecting screenshots, and prepare a spreadsheet for the entrance team. These disconnected steps consume time and frequently cause errors.

**Aayojon.Select** brings these activities into one unified web platform. Participants can search for events, sign in once across subdomains, pay using live platform payment accounts, and keep their QR tickets in a digital wallet. Organizers can create branded event microsites, configure receiving accounts for payouts, set ticket tiers, and request venue or vendor quotations. Assigned check-in staff can scan tickets at the entrance, while the Platform Owner manages account settings, verifications, moderation, and audit records.

### 1.1 Problem Statement
1. **Manual and Fragmented Registration:** Many event organizers in Bangladesh depend on static forms and manual payment screenshots, making it hard to keep attendance lists and seat counts accurate.
2. **Payment Verification Delays and Missing Account Controls:** Without centralized Admin payment account settings and stakeholder receiving accounts, payment numbers become outdated and payouts or booking deposits are difficult to route cleanly.
3. **Broken Sign-In Across Custom Event Subdomains:** When an event uses its own custom subdomain, users who already signed in on the main site often appear signed out or get redirected back to the main site to complete checkout.
4. **Duplicate Ticket Fraud at the Gate:** Paper guest lists and spreadsheets cannot reliably detect whether a shared QR screenshot has already been used at another entrance.
5. **Unstructured Venue and Vendor Hiring:** Organizers have limited ways to request, compare, and revise itemized venue or vendor quotations alongside event budgets.

### 1.2 Objective
1. **Simplify Event Discovery and Registration:** Make browsing, filtering, and ticket checkout straightforward for participants on desktop and mobile.
2. **Provide Automated Event Subdomains and Shared Sign-In:** Generate collision-free `<slug>.ayojon.select` event microsites and keep user sessions active across `ayojon.select` and all `*.ayojon.select` subdomains via `/api/sso`.
3. **Ensure Safe Ticketing and Single-Use Gate Entry:** Manage ticket capacity and QR redemption using atomic database operations so seats cannot oversell and a ticket cannot be redeemed twice.
4. **Enable Dynamic Payment and Receiving Accounts:** Let the Platform Owner update live bKash, Nagad, and SSLCommerz numbers in the Admin Panel, and let Organizers, Venue Owners, Vendors, and Participants configure their own receiving accounts.
5. **Support Venue/Vendor Quotations and AI Planning:** Help organizers request and compare itemized quotes and use a catalog-grounded AI assistant to plan budgets and generate RFQs.
6. **Equip Platform Governance:** Give the Platform Owner tools to approve role applications, verify providers, review abuse reports, and inspect immutable audit logs.

---

## 2. Key Features

| Feature | How It Helps Users |
|---|---|
| **Event Discovery** | Participants browse published events by category, city, search keyword, and GPS distance. |
| **Event Microsites & Custom CNAMEs** | Each event receives an automatic `<slug>.ayojon.select` subdomain; custom external domains can also be configured and verified via DNS-over-HTTPS. |
| **Cross-Subdomain Single Sign-On (SSO)** | Firebase Authentication (Email/Password and Google) paired with `/api/sso` keeps users signed in across `ayojon.select` and all `*.ayojon.select` pages. |
| **Dynamic Platform & Receiving Accounts** | Admins update live bKash, Nagad, and SSLCommerz payment numbers; Organizers, Providers, and Participants save receiving accounts for payouts, deposits, and refunds. |
| **Ticket Registration & Checkout** | Supports free registration and paid BDT checkout with atomic capacity checks, promo codes (`HALF50`), live payment numbers, and TrxID verification. |
| **Digital Wallet & QR Ticket** | Participants open verified tickets in `/wallet` or `/tickets/:id`, present the SVG QR code at the gate, and download `.ics` calendar invites. |
| **Gate Scanner (`CHECKIN_STAFF`)** | Assigned check-in staff scan QR tickets in `/scanner`; valid tickets are marked `USED` once, while repeat scans are flagged `ALREADY_USED`. |
| **Organizer Packages & Commission** | Organizers can publish immediately under a `5%` commission plan (`COMMISSION_5`) or choose paid tiers (`BASIC` ৳799, `PROMOTED` ৳1,499, `PLUS` ৳2,699, `PREMIUM` ৳4,999) to reduce ticket commission (`2.5%–0.5%`). |
| **Venue & Vendor RFQ Marketplace** | Organizers send structured RFQs, receive itemized quotations, compare revisions, exchange clarification messages, and confirm booking deposits. |
| **Sponsor Marketplace** | Sponsors browse events seeking sponsorship and submit tiered proposals directly to organizers. |
| **AI Event Planning Assistant** | Grounded in live event and venue catalog data via `/api/rag-chat` (Gemini with Groq and deterministic fallback), generating budget breakdowns and pre-filled RFQ parameters. |
| **Admin Moderation & Audit Trail** | Role-based permissions (`9` roles, `35` permissions), role application approvals, abuse report review, event suspension/restoration, and immutable `AuditLog` records. |

---

## 3. Scenario Writing

### Scenario 1: An Organizer Prepares a University Event
Nusrat is organizing a university technology festival for around 600 students. After receiving `ORGANIZER_OWNER` approval, she opens `/organizer` -> **Orders & Invoices** and saves her club's bKash Merchant number so ticket payouts can be settled cleanly. She uses the AI Event Assistant to estimate a Dhaka venue budget and sends an RFQ to matching providers, comparing itemized quotes and locking a venue booking deposit. She creates the event draft, receives the automatic subdomain `diu-tech-fest-2026.ayojon.select`, chooses the `PROMOTED` hosting plan using the live platform account shown on screen, and publishes the microsite.

### Scenario 2: A Participant Registers Directly on an Event Subdomain
Rafiq signed in with Google on `https://ayojon.select` earlier. Today, he opens a shared link to `https://diu-tech-fest-2026.ayojon.select`. His browser sends the cross-subdomain SSO cookie (`__aayojon_sso`) to `/api/sso` and signs him in automatically on the subdomain without redirecting back to the main domain. He selects a ticket tier, sees the live bKash account number set by the Platform Owner, completes payment, submits his TrxID, and accesses his verified SVG QR pass in `/wallet`.

### Scenario 3: Check-In Staff Verify a Ticket at the Gate
On event day, Mehedi signs into `/scanner` with his assigned `CHECKIN_STAFF` account. Because access is scoped strictly to assigned events, he only sees the festival he is staffing. He scans Rafiq's QR code; the system validates the ticket atomically and marks it `USED`. Ten minutes later, someone tries to enter using a screenshot of the same QR code; the scanner immediately rejects it with `ALREADY_USED`.

### Scenario 4: The Platform Owner Updates Payment Numbers and Reviews a Report
Tariq, the Platform Owner, opens `/admin`. Under **Platform Receiving Account Settings**, he updates the official bKash and Nagad numbers so all checkouts immediately display the new accounts. He then verifies pending TrxID submissions, checks which organizers have configured receiving accounts in the payout ledger, approves a pending venue partner application, and suspends a reported spam listing with an audit reason.

---

## 4. Stakeholders

| Stakeholder | Main Responsibilities |
|---|---|
| **Platform Owner (`SUPER_ADMIN` / `ADMIN`)** | Manage platform-wide settings, update live platform payment account numbers, verify role applications and providers, verify TrxID payments, review abuse reports, suspend/restore listings, and inspect audit records. |
| **Organization Owner (`ORGANIZER_OWNER` / `EVENT_MANAGER`)** | Create and manage organizations and events, configure subdomains/CNAMEs, set receiving accounts for ticket payouts, configure ticket tiers and hosting packages, assign check-in staff, send RFQs, and manage sponsorship requests. |
| **Check-In / Gate Staff (`CHECKIN_STAFF`)** | Work on assigned events in `/scanner`, scan and validate participant QR tickets at event gates, prevent duplicate entry, and view live check-in logs. |
| **Event Participants (`ATTENDEE`)** | Discover events, register or buy tickets, stay signed in across subdomains, store QR passes in `/wallet`, save a personal receiving account for refunds, and report suspicious listings. |
| **Venue Owners, Vendors & Sponsors *(Supporting)*** | Respond to venue/vendor RFQs with itemized quotations, configure receiving accounts for booking deposits in `/provider`, or submit event sponsorship proposals in `/sponsor`. |

---

## 5. User Profiles

### 5.1 Platform Owner (`SUPER_ADMIN` / `ADMIN`)
The Platform Owner is the operations lead or small administrative team responsible for keeping Aayojon reliable and trustworthy. They use `/admin` to update live platform merchant numbers, verify role applications, review abuse reports, approve pending TrxIDs, and inspect payout ledgers and immutable audit logs.

### 5.2 Organization Owner (`ORGANIZER_OWNER`)
An Organization Owner may be a university club president, conference coordinator, or concert producer. They are comfortable with web forms and spreadsheets but do not need web-hosting or DNS expertise. Their goal is to launch a branded event microsite (`<slug>.ayojon.select`), procure venues/vendors, sell tickets, delegate gate staff, and receive net payouts cleanly.

### 5.3 Check-In / Gate Staff (`CHECKIN_STAFF`)
Check-In Staff are event team members or venue volunteers operating `/scanner` on a smartphone or tablet during busy entry hours. They need a fast, single-screen QR scanner with unmistakable `VALID` or `ALREADY_USED` feedback, scoped strictly to the events assigned to them.

### 5.4 Event Participant (`ATTENDEE`)
Event Participants are university students, professionals, and general attendees across Bangladesh (typically age 18–35). Most browse on mobile phones, sign in with Google or email, pay via bKash/Nagad/SSLCommerz, and expect their QR ticket to remain accessible in `/wallet` without friction across subdomains.

---

## 6. Scope

### 6.1 Included in the Current System
- Event listing, search, category browsing, and GPS distance discovery.
- Organization and event creation, automatic `<slug>.ayojon.select` subdomains, and external CNAME verification.
- Firebase Authentication and cross-subdomain SSO (`/api/sso`) across `ayojon.select` and `*.ayojon.select`.
- Dynamic Admin platform payment account settings (`bKash`, `Nagad`, `SSLCommerz`) and stakeholder receiving accounts (`Profile`, `Organization`, `VenueProfile`, `VendorServiceListing`).
- Free registration, paid ticket checkout with atomic capacity checks, TrxID proof verification, digital wallet (`/wallet`), `.ics` calendar export, and single-use QR gate check-in (`/scanner`).
- Organizer hosting packages and tiered commission calculation (`5%` down to `0.5%`).
- Venue/vendor RFQs, itemized quotations, revisions, Q&A threads, booking deposit locks, and sponsor proposals.
- Catalog-grounded AI planning assistant (`/api/rag-chat`) with deterministic fallback.
- Role-based access control (`9` roles, `35` permissions), moderation, and immutable audit logging.

### 6.2 Not Included in the Current Release
- Live production merchant banking IPN callbacks (payment adapters currently run as sandbox + TrxID verification workflows).
- Native iOS or Android app store binaries (delivered as a responsive web application).
- Automated TLS/domain provisioning for arbitrary third-party apex domains outside supported wildcard hosting.
- Dedicated competition judging scorecards or multi-judge leaderboards (no Judge role exists in the current system).

---

## 7. Feasibility Study

| Area | Assessment |
|---|---|
| **Technical** | **Verified.** Built on React 19, Vite 6, TypeScript, Tailwind CSS, Vercel CommonJS Serverless Functions (`api/tsconfig.json`), Firebase Auth, Cloud Firestore (`firestore.rules`), and Google Gemini API, with an offline `MemoryJsonAdapter` for testing. |
| **Operational** | **High.** Role-specific portals (`/admin`, `/organizer`, `/scanner`, `/provider`, `/sponsor`, `/wallet`) keep tasks focused. Event subdomains auto-provision with zero DNS setup required for `<slug>.ayojon.select`. |
| **Economic** | **Sustainable.** Zero-upfront `COMMISSION_5` (`5%`) lowers organizer barriers, while paid tiers (`BASIC` ৳799 to `PREMIUM` ৳4,999) reduce commissions (`2.5%–0.5%`). Serverless hosting keeps idle infrastructure costs near zero. |
| **Security** | **Strong.** Firebase Auth manages credentials; `/api/sso` uses `HttpOnly`, `Secure`, `SameSite=Lax`, HMAC-SHA256, and RS256 verification; `firestore.rules` enforces ownership, prevents role escalation, and protects atomic transactions. |
| **Schedule** | **Completed.** All core modules, payment account controls, 16 manual UI test cases, and 111 automated test cases across 6 suites have been implemented and verified. |

---

## 8. Stakeholder Block Diagrams

### 8.1 Admin (Platform Owner) Block Diagram (`Fig. 8.1`)
![Fig. 8.1: Block Diagram — Admin (Platform Owner)](../diagrams/svg/02a-block-platform-owner.svg)

### 8.2 Organization Owner Block Diagram (`Fig. 8.2`)
![Fig. 8.2: Block Diagram — Organization Owner](../diagrams/svg/02b-block-organization-owner.svg)

### 8.3 Check-In / Gate Staff Block Diagram (`Fig. 8.3`)
![Fig. 8.3: Block Diagram — Check-In / Gate Staff](../diagrams/svg/02c-block-checkin-staff.svg)

### 8.4 Event Participant Block Diagram (`Fig. 8.4`)
![Fig. 8.4: Block Diagram — Event Participant](../diagrams/svg/02d-block-event-participant.svg)

---

## 9. Software Requirements Specification

### 9.1 Functional Requirements

| ID | Requirement |
|---|---|
| **FR-01** | The system shall allow visitors to browse and filter published events by keyword, category, city, and GPS distance. |
| **FR-02** | The system shall allow users to register and sign in via Email/Password or Google Sign-In, defaulting all new accounts to `ATTENDEE`. |
| **FR-03** | The system shall issue an `HttpOnly`, `Secure`, `SameSite=Lax` cookie (`__aayojon_sso`) on `.ayojon.select` via `POST /api/sso` and restore sessions across `*.ayojon.select` via `GET /api/sso`. |
| **FR-04** | The system shall expire `__aayojon_sso` and clear Firebase/local session state on sign-out (`DELETE /api/sso`). |
| **FR-05** | The system shall allow organization owners to create and edit event drafts (`DRAFT`) without exposing them publicly. |
| **FR-06** | The system shall auto-generate a collision-safe `<slug>.ayojon.select` subdomain and support external CNAME verification via DNS-over-HTTPS. |
| **FR-07** | The system shall enforce publishing prerequisites (`COMMISSION_5` plan or verified paid hosting package `BASIC`–`PREMIUM`). |
| **FR-08** | The system shall allow Platform Admins to update live bKash, Nagad, and SSLCommerz account numbers, labels, types, and instructions in `/admin`. |
| **FR-09** | The system shall allow Organizers, Venue Owners, Vendors, Sponsors, Staff, and Participants to configure their own receiving accounts in `/profile`, `/organizer`, and `/provider`. |
| **FR-10** | The system shall display live Admin platform payment numbers in Ticket/Package Checkout and provider/escrow receiving accounts in Venue Booking Confirmation. |
| **FR-11** | The system shall check ticket capacity atomically before confirming free registrations or paid orders. |
| **FR-12** | The system shall process verified payment proofs/callbacks idempotently without minting duplicate tickets. |
| **FR-13** | The system shall provide participants with `/wallet`, `/tickets/:id` SVG QR passes, and `.ics` calendar exports. |
| **FR-14** | The system shall allow assigned `CHECKIN_STAFF` to scan QR codes in `/scanner`, marking `VALID` tickets `USED` atomically and rejecting repeats as `ALREADY_USED`. |
| **FR-15** | The system shall restrict `/scanner` access strictly to events assigned to the staff member (`403 FORBIDDEN` otherwise). |
| **FR-16** | The system shall calculate tiered platform commissions (`5%`, `2.5%`, `1.5%`, `1.0%`, `0.5%`) and display organizer receiving accounts in the Admin Payout Ledger. |
| **FR-17** | The system shall allow organizers to create multi-step venue/vendor RFQs, compare itemized quotations with revision history, exchange RFQ messages, and lock booking deposits. |
| **FR-18** | The system shall allow sponsors to submit proposals to eligible events and organizers to approve or reject them. |
| **FR-19** | The system shall provide AI-assisted event planning and `structuredRfq` synthesis via `/api/rag-chat` grounded in live catalog data. |
| **FR-20** | The system shall allow users to submit abuse reports, Admins to approve role applications and moderate listings, and record critical actions in `AuditLog`. |

### 9.2 Non-Functional Requirements

| ID | Requirement |
|---|---|
| **NFR-01 Performance** | Subdomain microsites preload `EventDetailPage` statically and fetch public catalog data in a single parallel batch for prompt response. |
| **NFR-02 Security** | Authentication, RBAC (`35` permissions), `firestore.rules`, HMAC-SHA256 cookies, and RS256 token verification protect all sensitive actions and data. |
| **NFR-03 Data Privacy** | Users can access only records permitted by their role and organization/event scope (`403 FORBIDDEN` on cross-tenant reads). |
| **NFR-04 Reliability** | Ticket capacity decrements and QR check-in redemptions execute as atomic transactions to prevent overselling and duplicate entry. |
| **NFR-05 Resilience** | `/api/rag-chat` falls back cleanly across Gemini models, Groq, and deterministic local catalog synthesis if external LLM services are unavailable. |
| **NFR-06 Usability** | Responsive light-mode UI (`375px–1440px`) meeting WCAG 2.1 AA contrast with English and Bengali typography support. |
| **NFR-07 Maintainability** | Strict TypeScript interfaces, isolated CommonJS serverless build (`api/tsconfig.json`), and decoupled `DatabaseAdapter`. |

---

### 9.3 Use Case Diagram (`Fig. 9.3`)

![Fig. 9.3: UML Use Case Diagram](../diagrams/svg/03-use-case-diagram.svg)

---

### 9.4 Use Case Descriptions

- **UC-01 Discover an Event:** *Participant* browses or filters `/events` and opens an event page to review date, venue, and ticket tiers.
- **UC-02 Authenticate & Sync Cross-Subdomain SSO:** *Any User* signs in on `ayojon.select`; `POST /api/sso` sets `__aayojon_sso`; visiting `<slug>.ayojon.select` invokes `GET /api/sso` to mint a 1-hour Custom Token and restore the session without redirect.
- **UC-03 Register, Buy Ticket & Submit TrxID:** *All Authenticated Users (Participant, Organizer, Staff, Sponsor, Venue/Vendor, Admin)* select tier/qty on `/checkout`, view live Admin payment account numbers, submit TrxID (or complete free registration), and receive a verified QR pass in `/wallet`.
- **UC-04 Set Receiving / Payout Account:** *All Authenticated Users* configure their bKash, Nagad, Rocket, or Bank receiving account on `/profile` (plus *Organization Owners* in `/organizer` -> Orders & Invoices and *Venue/Vendor Providers* in `/provider` -> Bookings).
- **UC-05 & UC-06 Create Event, Pay Hosting Plan & Verify Ticket TrxID:** *Organization Owner* (and *Admin*) sets their payout account, creates an event draft (`<slug>.ayojon.select`), pays hosting packages (`BASIC`–`PREMIUM`) or selects `COMMISSION_5`, verifies ticket TrxID proofs for their own events, and publishes.
- **UC-07 AI Chat Assistant (`/api/rag-chat`):** *All Users (Guest, Participant, Organization Owner, Venue/Vendor, Check-In Staff, Sponsor, Admin)* query live events/venues, budget estimates, and structured RFQ plans.
- **UC-08 Quote & Set Deposit Account:** *Organization Owner*, *Venue / Vendor*, and *Admin* exchange RFQs, submit/revise itemized quotations, configure deposit receiving accounts, and confirm booking deposits.
- **UC-09 Submit Sponsor Proposal & Sponsored Event Overview:** *Sponsor*, *Organization Owner*, and *Admin* browse sponsorship-ready events, submit proposals, and review sponsored event overviews/approvals.
- **UC-10 Scan Ticket at the Gate:** *Check-In Staff* (and *Admin*) selects an assigned event in `/scanner` and scans a QR code; valid tickets become `USED` once, while repeat or unassigned scans are rejected.
- **UC-12 Update Platform Accounts & Full System Administration:** *Admin* holds full system access across all modules, updates live bKash/Nagad/SSLCommerz platform numbers in `/admin`, verifies hosting/ticket TrxIDs, approves `RoleApplication` requests, moderates `AbuseReport` items, and logs reasons in `AuditLog`.

#### Payment System Access Matrix
| Payment Action | Event Participant | Organization Owner | Venue / Vendor | Sponsor | Check-In Staff | Admin |
|---|---|---|---|---|---|---|
| **Ticket Checkout & Submit TrxID** | Yes | Yes | Yes | Yes | Yes | Yes |
| **Set Personal / Refund Receiving Account (`/profile`)** | Yes | Yes | Yes | Yes | Yes | Yes |
| **Set Org Payout Account & Verify Own Ticket TrxIDs** | No | Yes | No | No | No | Yes |
| **Pay Hosting Plan (`BASIC`–`PREMIUM`)** | No | Yes | No | No | No | Yes |
| **Set Provider Deposit Account & Receive Venue Deposit** | No | Pays Deposit | Receives & Quotes | No | No | Yes |
| **Verify Hosting Plans & Global Payout Ledger** | No | No | No | No | No | Yes |
| **Update Live Platform Payment Numbers (`/admin`)** | No | No | No | No | No | Yes |

---

### 9.5 System Design (`Fig. 9.5`)

![Fig. 9.5: Aayojon Multi-Tenant System Architecture](../diagrams/svg/01-system-architecture.svg)

| Layer | Main Responsibility |
|---|---|
| **Edge DNS & Routing** | Main domain (`ayojon.select`), wildcard `<slug>.ayojon.select` subdomains (`TenantSubdomainShell`), and external CNAME verification (`resolveLiveDnsCname`). |
| **Web Client (React + Vite)** | Event marketplace, microsites, `/checkout`, `/wallet`, `/organizer`, `/scanner`, `/provider`, `/sponsor`, `/profile`, and `/admin`. |
| **Serverless APIs (`/api/*`)** | `/api/sso` (RS256 token verification, `.ayojon.select` cookie, Custom Token minting) and `/api/rag-chat` (Live-DB RAG + RFQ synthesis). |
| **Identity & Persistence** | Firebase Authentication (`ayojon-d3350`), Cloud Firestore, `firestore.rules`, and `MemoryJsonAdapter` test fallback. |
| **External Services** | bKash/Nagad/SSLCommerz sandbox flows, Google Gemini / Groq APIs, and Google DNS-over-HTTPS. |

#### 9.5.1 DFD Level 0 (`Fig. 9.5.1`)
![Fig. 9.5.1: Data Flow Diagram — Level 0](../diagrams/svg/04-dfd-level-0.svg)

#### 9.5.2 DFD Level 1 (`Fig. 9.5.2`)
![Fig. 9.5.2: Data Flow Diagram — Level 1](../diagrams/svg/05-dfd-level-1.svg)

#### 9.5.3 DFD Level 2 — Ticketing & Payment Routing (`Fig. 9.5.3`)
![Fig. 9.5.3: Data Flow Diagram — Level 2 (Ticketing & Payment Routing)](../diagrams/svg/05c-dfd-level-2.svg)

DFD Level 2 decomposes **Process 3.0 (Ticketing & Payment Routing)** into seven atomic sub-processes (`3.1` seat selection & capacity reservation, `3.2` live Admin payment account loading, `3.3` TrxID proof submission, `3.4` Admin/Organizer payment verification, `3.5` atomic ticket minting, `3.6` commission & payout account routing, and `3.7` wallet & gate check-in sync) across data stores `D1–D6`.

#### 9.5.4 AI Live-DB RAG & Structured RFQ Pipeline (`Fig. 9.5.4`)
![Fig. 9.5.4: AI Live-DB RAG & Structured RFQ Pipeline](../diagrams/svg/05b-ai-pipeline.svg)

The AI pipeline (`api/rag-chat.ts`) runs six stages: (1) Query parsing & off-topic guardrail (`isOffTopic`), (2) Live Firestore + `PARTNER_VENUES` catalog retrieval (60s TTL cache), (3) City-locked top-6 prompt augmentation (`retrieveTopContext`), (4) Multi-model Gemini generation with Groq & deterministic catalog fallbacks, (5) `normalizeStructuredRfq()` JSON output, and (6) One-click pre-fill into `RfqBuilderWizard`.

---

### 9.6 Activity Diagram (`Fig. 9.6`)

![Fig. 9.6: End-to-End Swimlane Activity Diagram](../diagrams/svg/06-activity-diagram.svg)

---

### 9.7 Sequence Diagram (`Fig. 9.7`)

![Fig. 9.7: Cross-Subdomain SSO & Atomic Ticketing Sequence Diagram](../diagrams/svg/07-sequence-diagram.svg)

---

### 9.8 Class Diagram (`Fig. 9.8`)

![Fig. 9.8: UML Class Diagram](../diagrams/svg/08-class-diagram.svg)

---

### 9.9 Entity-Relationship Diagram (`Fig. 9.9`)

![Fig. 9.9: Entity-Relationship Diagram (ERD)](../diagrams/svg/09-erd.svg)

---

### 9.10 Testing (Test Case & Execution)

#### 9.10.1 Manual UI Testing

> **Exportable CSV Sheets:** Formatted to match the SQA Test Report template and ready for Google Sheets / Excel import: [`docs/testing/aayojon-manual-ui-test-cases.csv`](../testing/aayojon-manual-ui-test-cases.csv), [`docs/testing/aayojon-manual-ui-test-execution.csv`](../testing/aayojon-manual-ui-test-execution.csv), and [`docs/testing/aayojon-sit-and-defect-report.csv`](../testing/aayojon-sit-and-defect-report.csv).

##### Document Information
| Field | Value |
|---|---|
| **Document Name** | Test Report on Aayojon.Select Event Management, Ticketing & Marketplace Platform |
| **Issue Date** | 2026-12-01 |
| **Approver** | Platform Owner / Project Supervisor |
| **Issue Status** | Final Verified |
| **Tested By (Author)** | Sameul Hasan (`232-35-334`) & Jannatul Ferdous Achol (`232-35-587`) — Aayojon QA & Engineering Team |

##### Document History
| Date | Version | Description | Revised by |
|---|---|---|---|
| 2026-12-01 | Version 1.0 | Initial Manual UI, SIT, Defect & Retest Report for Aayojon.Select | Sameul Hasan & Jannatul Ferdous Achol |

**i) Purpose:** Record Manual UI Test Cases, Execution Results, Issue Reports, System Integration Testing (SIT), and Retest Results for Aayojon.Select.  
**ii) Scope:** Covers Participant, Organizer, Check-In / Gate, Admin, and Marketplace & AI modules across `ayojon.select` and `*.ayojon.select`.  
**iii) Content:** a) Test Case · b) Test Case Execution · c) Issue Report · d) SIT Report · e) Retest Report

##### a) Test Case & b) Test Case Execution (`Project Name: Aayojon.Select | Date: 2026-12-01`)

| Test Case ID# | Use Case ID# | Test Case-Name | Test Scenario | Pre-Condition | Post-Condition | Test Steps | Test Data | Expected Result | Actual Result | Status | Defect ID | Comment |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **TC-01** | UC-01 | Discover Events & Filter | Browse public events and filter by city/category | User visits `/events`; published events exist | Matching published events shown | 1. Open `/events`<br>2. Filter by Dhaka & Tech<br>3. Inspect cards | City: Dhaka, Cat: Tech | Only matching PUBLISHED events shown | Only matching PUBLISHED events shown | Pass | — | Verified |
| **TC-02** | UC-02 | Cross-Subdomain SSO Sign-In | Sign in on `ayojon.select` and visit `<slug>.ayojon.select` | Valid Google/Email account; `/api/sso` live | Authenticated on subdomain without redirect | 1. Sign in at `/login`<br>2. Open `<slug>.ayojon.select`<br>3. Check navbar | Valid credentials | `GET /api/sso` mints customToken; navbar shows user | Session restored silently via `/api/sso` | Pass | AYJ-001, AYJ-002 (Solved) | Fixed in `10fdf94` |
| **TC-03** | UC-03 | Paid Ticket Checkout (Live Account) | Select tier, view live Admin number & submit TrxID | Signed in; event PUBLISHED with seats | Order saved as `AWAITING_VERIFICATION` | 1. Click Get Tickets<br>2. Fill details -> Payment<br>3. Copy live bKash # & submit TrxID | Tier: Standard, TrxID: `BKA9X2M7Q4` | Live Admin number + Copy button shown; TrxID saved | Live Admin number shown & TrxID recorded | Pass | AYJ-003 (Solved) | Live config |
| **TC-04** | UC-03 | Checkout Invalid TrxID Validation | Submit <6 char TrxID on Payment step | On Step 4 of `/checkout` | Error shown; invalid submit blocked | 1. Select bKash<br>2. Enter `ABC`<br>3. Click Submit | TrxID: `ABC` | Validation error requiring 6–24 chars | Validation error displayed; blocked | Pass | — | — |
| **TC-05** | UC-04 | Wallet SVG QR & `.ics` Export | View QR pass & download calendar invite | User owns a PAID ticket | QR renders and `.ics` downloads | 1. Open `/wallet`<br>2. Open `/tickets/:id`<br>3. Click Add to Calendar | Ticket `VALID` | SVG QR pass & `.ics` download | SVG QR & `.ics` downloaded cleanly | Pass | — | — |
| **TC-06** | UC-04 | Profile Receiving Account Setup | Save refund receiving account in `/profile` | User signed in | `receiving_account` saved to Firestore | 1. Open `/profile`<br>2. Fill Receiving Account card<br>3. Save | `BKASH`, `PERSONAL`, `01711223344` | Success toast & configured badge persist | Saved and persisted across reload | Pass | AYJ-003 (Solved) | All roles |
| **TC-07** | UC-05 | Create Event Draft & Auto CNAME | Create draft without upfront payment | `ORGANIZER_OWNER` role | Draft saved with `<slug>.ayojon.select` | 1. Open `/organizer` Wizard<br>2. Enter details<br>3. Save Draft | `DIU Tech Fest 2026`, Cap: 500 | Saved as `DRAFT` with auto CNAME; hidden publicly | Saved with auto CNAME; withheld publicly | Pass | — | — |
| **TC-08** | UC-06 | Organizer Payout Receiving Account | Save club bKash/Bank account in Orders tab | `ORGANIZER_OWNER` role | `payout_settings` saved on Org & Profile | 1. Open `/organizer` -> Orders<br>2. Fill Receiving Account<br>3. Save | `BKASH`, `MERCHANT`, `01799001122` | Saved and visible in Admin Payout Ledger | Saved & reflected in Admin Ledger | Pass | AYJ-003 (Solved) | Synced |
| **TC-09** | UC-06 | Publish with 5% or Paid Plan | Publish draft via `COMMISSION_5` or `PROMOTED` | Event in `DRAFT` | Event `PUBLISHED` or plan pending TrxID | 1. Click Publish<br>2. Choose `COMMISSION_5` or `PROMOTED`<br>3. Confirm | Plan: `COMMISSION_5` / `PROMOTED` | Live platform account shown for paid plans; publishes | Published cleanly | Pass | — | — |
| **TC-10** | UC-10 | Scan Valid QR Ticket at Gate | Check-In Staff validates unused QR pass | `CHECKIN_STAFF` assigned; ticket `VALID` | Ticket becomes `USED`; `CheckInRecord` saved | 1. Open `/scanner`<br>2. Select event<br>3. Scan `qr_token_hash` | Valid `qr_token_hash` | Green `VALID` confirmation with attendee details | Returned `VALID`; marked `USED` | Pass | — | Atomic tx |
| **TC-11** | UC-10 | Duplicate QR Scan Rejection | Re-scan already-used QR screenshot | Ticket already `USED` | Entry rejected cleanly | 1. Scan same `qr_token_hash` again | Used `qr_token_hash` | Rejects with `ALREADY_USED` alert | Immediately flagged `ALREADY_USED` | Pass | — | Fraud guard |
| **TC-12** | UC-12 | Admin Update Platform Accounts | Edit bKash/Nagad/SSLCommerz numbers in `/admin` | Signed in as `SUPER_ADMIN` | Live numbers updated in Firestore & Checkout | 1. Open `/admin` -> Payments<br>2. Edit numbers<br>3. Click Save Account Numbers | `01711-000880`, `01811-000880` | Success notice; Checkout shows updated numbers | Saved & reflected live in Checkout | Pass | AYJ-003 (Solved) | Audited |
| **TC-13** | UC-12 | Verify TrxID & Payout Ledger | Approve pending TrxID & check Payout Ledger | Order `AWAITING_VERIFICATION` | Order `PAID`, QR issued, Ledger updated | 1. Open `/admin` -> Payments<br>2. Click Accept & Issue QR<br>3. Inspect Ledger | Pending Order ID | QR issued; Ledger displays organizer receiving account | QR issued & receiving account shown | Pass | — | — |
| **TC-14** | UC-12 | Approve Role & Suspend Event | Approve organizer application & suspend abuse | Pending app & report exist | Role updated; suspended event hidden | 1. Approve in Applications<br>2. Suspend in Moderation | `ORGANIZER_OWNER`, Reason | Role saved; event hidden from public & subdomain | Role updated; event withheld | Pass | — | Audited |
| **TC-15** | UC-11 | Provider Account & Venue Booking | Provider saves account; organizer books venue | `VENUE_OWNER`; active Quote | Booking shows live receiving account | 1. Save account in `/provider`<br>2. Open Booking Modal | `BKASH`, `01755667788` | Modal displays provider receiving account + Copy | Live receiving account & TrxID shown | Pass | AYJ-003 (Solved) | — |
| **TC-16** | UC-07 | AI Assistant RAG & RFQ Handoff | Generate Dhaka event plan & structured RFQ | On `/ai-event-assistant` | Grounded venues + pre-filled RFQ wizard | 1. Enter prompt<br>2. Click Create RFQ | `"300 guests Dhaka 120000 BDT"` | Grounded venues & pre-filled `RfqBuilderWizard` | Grounded venues & RFQ populated | Pass | — | — |

##### Summary Assessment (Manual UI)
| Summary Assessment | Total Number of Test Cases | % of Total Planned | Comments |
|---|---|---|---|
| Test Cases Run | 16 | 100 | All modules executed |
| Test Cases Reviewed | 16 | 100 | Reviewed against SRS FR-01–FR-20 |
| Test Cases Passed | 16 | 100 | All flows passed after retest |
| Test Cases Failed | 0 | 0 | Zero open defects |
| Test Cases To Be Run | 0 | 0 | Complete |
| Test Cases Planned | 16 | 100 | — |

##### c) Issue / Defect Report & e) Retest Report
| Defect ID | Description | Test Case ID | Priority | Status |
|---|---|---|---|---|
| **AYJ-001** | `/api/sso` returned `500 FUNCTION_INVOCATION_FAILED` on Vercel due to root ESNext `tsconfig.json` | TC-02 | Critical | **Solved** (`f099088`) |
| **AYJ-002** | Cross-subdomain cookie sync blocked by Web API Key Referer check and premature `loading=false` race | TC-02 | High | **Solved** (`10fdf94`) |
| **AYJ-003** | Missing Admin platform payment account editor and stakeholder receiving account fields | TC-03, TC-06, TC-08, TC-12, TC-15 | High | **Solved** (Retested & Passed) |

*Retest Summary:* Total Reported: **3** | Total Resolved: **3** (`100%`) | Total Unresolved: **0** (`0%`).

##### d) SIT Report (System Integration Testing)
| No | Test Name | Modules | Startup State | Input Specification | Output Specification | Integration Test Type | Status |
|---|---|---|---|---|---|---|---|
| **SIT-01** | Cross-Subdomain SSO Bridge | `AuthProvider`, `/api/sso`, Firebase Auth | Signed in on `ayojon.select` | Firebase `idToken` -> `__aayojon_sso` | Subdomain session restored via Custom Token | Top-Bottom Integration | **Pass** |
| **SIT-02** | Admin Account -> Checkout Sync | `AdminConsole`, Firestore, `CheckoutFlow` | Signed in as `SUPER_ADMIN` | Updated bKash/Nagad/SSLCommerz numbers | Checkout displays live Admin numbers | Bottom-Top Integration | **Pass** |
| **SIT-03** | Receiving Account -> Payout & Booking | `ReceivingAccountCard`, Organizer, Provider, `BookingConfirmationModal` | Signed in as Organizer & Venue Owner | Saved bKash/Bank receiving account | Shown in Admin Ledger & Booking Modal | Bottom-Top Integration | **Pass** |
| **SIT-04** | Atomic Checkout -> Wallet -> Scanner | `CheckoutFlow`, Firestore Tx, Wallet, `CheckInScanner` | `PUBLISHED` event with seats | Verified TrxID + QR scan | Ticket issued once; duplicate -> `ALREADY_USED` | End-to-End Integration | **Pass** |
| **SIT-05** | AI RAG -> Structured RFQ Handoff | `/api/rag-chat`, Gemini/Fallback, `RfqBuilderWizard` | Open `/ai-event-assistant` | City, guest count & BDT budget query | Grounded venues + pre-filled RFQ form | Top-Bottom Integration | **Pass** |
| **SIT-06** | Full Platform Integration | All Modules + RBAC + `firestore.rules` | Production build + 6 test suites | 111 automated + 16 manual UI cases | `100%` Pass (`0` errors) | Big Bang Integration | **Pass** |

#### 9.10.2 Automation Testing
Executed via `npm test` (`tests/test-runner.ts`), `npx tsc --noEmit`, and `npm run build`:

| Automated Suite | Source File | Passed | Key Verified Coverage |
|---|---|---|---|
| **1. Domain QA Invariants** | `tests/qa-suite.test.ts` | **19 / 19** | Draft privacy, Basic ৳799 activation, idempotent duplicate webhooks, unpaid publish block, concurrent seat oversell lock, free capacity limits, redirect-without-webhook guard, duplicate QR `ALREADY_USED`, cross-organizer `403`, `<=5MB` upload rules, CNAME collision & DNS `ERROR` fallback, `5%` vs `0.5%–2.5%` commission ledger, cross-subdomain SSO tokens & `Origin`/`Sec-Fetch-Site` guards, notification retry. |
| **2. Firebase Auth & Middleware** | `tests/firebase-auth.test.ts` | **8 / 8** | Email signup/signin, invalid credential errors, sign-out cleanup, session persistence, role mapping, persona bridge, API token verification (`withAuth`). |
| **3. Venue & Services Marketplace** | `tests/marketplace-rfq.test.ts` | **8 / 8** | Venue catalog integrity, multi-step RFQs, itemized quote math, revision snapshots, lowest-bid comparison, scoped messaging, escrow deposit lock, AI budget synthesis. |
| **4. Centralized RBAC Security** | `tests/rbac.test.ts` | **15 / 15** | Guest `401` blocks, cross-attendee ticket `403`, cross-organizer edit `403`, sponsor isolation, staff event scoping, admin privilege protection. |
| **5. Persona Behavioral Matrix** | `tests/persona-behavioral-matrix.test.ts` | **50 / 50** | End-to-end multi-persona flows, permission boundaries, checkout rules, notifications, and multi-role context switching (`0` failures). |
| **6. AI Assistant & Live-DB RAG** | `tests/ai-rag-assistant.test.ts` | **11 / 11** | Catalog merging, top-K retrieval, off-topic coach guardrails, `normalizeStructuredRfq`, Gemini multi-endpoint resolution, fallback synthesis. |
| **Build & Type Check** | `tsconfig.json`, `vite.config.ts` | **PASS** | `npx tsc --noEmit` exited `0`; `npm run build` bundled cleanly; **Total Automated Tests: 111 / 111 PASS**. |

---

### 9.11 User Manual

- **A. Event Participants (`ATTENDEE`):**
  1. Open `https://ayojon.select` and sign in using Google or Email/Password (your session carries automatically to `*.ayojon.select`).
  2. Open an event page, click **Get Tickets**, transfer the BDT total to the live Admin payment number displayed on `/checkout`, and submit your TrxID.
  3. Open `/wallet` or `/tickets/:id` to access your QR pass and `.ics` calendar export; visit `/profile` anytime to configure your personal refund receiving account.
- **B. Organization Owners (`ORGANIZER_OWNER`):**
  1. Open `/organizer` and save your ticket payout receiving account under **Orders & Invoices**.
  2. Use `/ai-event-assistant` or **Venues & RFQs** to request quotes and pay venue deposits.
  3. Create an event to receive `<slug>.ayojon.select`, choose `COMMISSION_5` (`5%`) or a paid hosting tier (`BASIC`–`PREMIUM`), publish, assign `CHECKIN_STAFF`, and monitor sales/UTMs.
- **C. Check-In / Gate Staff (`CHECKIN_STAFF`):**
  1. Sign in with your assigned staff account, open `/scanner`, and select your assigned event.
  2. Scan or paste participant QR passes. Admit only **VALID** passes; reject **ALREADY_USED**, **CANCELLED**, or **INVALID_EVENT** passes.
- **D. Platform Owner (`SUPER_ADMIN` / `ADMIN`):**
  1. Open `/admin` -> **Payments** to update live `bKash`, `Nagad`, and `SSLCommerz` numbers under **Platform Receiving Account Settings**, verify pending TrxIDs, and review organizer receiving accounts in the Payout Ledger.
  2. Use **Applications** and **Moderation** to approve roles, verify providers, suspend/restore listings, and inspect `AuditLog`.
- **E. Venue, Vendor & Sponsor Users (`VENUE_OWNER`, `VENDOR`, `SPONSOR`):**
  1. Apply for your partner role in `/profile`. Once approved, open `/provider` or `/sponsor`.
  2. Providers save their deposit receiving account in **Bookings** and submit itemized quotations; Sponsors submit proposals to events seeking sponsorship.

---

## 10. Security and Deployment

### 10.1 Cross-Subdomain SSO (`/api/sso`) & Firestore Rule Hardening
The server endpoint verifies Firebase ID tokens using RS256 against Google's `securetoken@system.gserviceaccount.com` X.509 certificates, enforces explicit `Origin` / `Sec-Fetch-Site` validation (`isTrustedSsoRequestOrigin`, blocking untrusted origins and cross-site requests with `403`), and issues an `HttpOnly`, `Secure`, `SameSite=Lax` HMAC-SHA256 cookie (`__aayojon_sso`) on `Domain=.ayojon.select`. When a subdomain loads, `GET /api/sso` validates the cookie with `crypto.timingSafeEqual` and mints a 1-hour RS256 Firebase Custom Token to restore the session without redirects.

At the database layer, `firestore.rules` strictly restricts `__platform_payment_accounts__` and `categories` writes to `isAdmin()`, restricts `venues` writes to `isAdmin() | isVenueOwner() | isVendor()`, and scopes `organizations`, `organization_members`, `events`, and `ticket_types` writes to verified organizers/owners and admins. Recommended future hardening includes revocable server-side session checks in `/api/sso`.

### 10.2 Environment Configuration

| Variable | Where It Belongs | Purpose |
|---|---|---|
| `VITE_FIREBASE_*` | Client configuration | Firebase web application settings (`ayojon-d3350`). |
| `FIREBASE_SERVICE_ACCOUNT` | Server only (Vercel) | Service credentials for RS256 custom token minting in `/api/sso`. |
| `GEMINI_API_KEY` / `GEMINI_API_KEYS` | Server only (Vercel) | AI assistant access for `/api/rag-chat`. |
| `SSO_SECRET` *(optional)* | Server only (Vercel) | Optional independent HMAC secret for SSO cookie signing. |

### 10.3 Role-Based Access Control (RBAC) Matrix (`src/lib/permissions/rbac.ts`)

| Capability / Module | Guest | Attendee | Organizer | Venue / Vendor | Sponsor | Check-In Staff | Admin / Super Admin |
|---|---|---|---|---|---|---|---|
| **Browse Public Events & Venues** | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **AI Chat Assistant (`/api/rag-chat`)** | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Sign In & Cross-Domain SSO (`/api/sso`)** | — | Yes | Yes | Yes | Yes | Yes | Yes |
| **Ticket Checkout & Submit TrxID** | — | Yes | Yes | Yes | Yes | Yes | Yes |
| **Set Receiving / Payout Account (`/profile`)** | — | Yes | Yes | Yes | Yes | Yes | Yes |
| **Create, Publish & Manage Events (`/organizer`)** | — | No | Own Org | No | No | No | All Orgs |
| **Verify Ticket TrxIDs & Export Attendees** | — | No | Own Events | No | No | No | All Events |
| **Venue / Vendor RFQs, Quotes & Deposit Acct** | — | No | Create & Pay | Quote & Receive | No | No | Full Access |
| **Sponsor Proposals & Sponsored Event Overview** | — | Read | Manage Own | No | Submit & Track | No | Full Access |
| **Gate QR Check-In (`/scanner`)** | — | No | No | No | No | Assigned Events | All Events |
| **Update Platform Accounts, Roles & Moderate (`/admin`)** | — | No | No | No | No | No | Yes |

---

## 11. Glossary and Future Work

| Term | Meaning |
|---|---|
| **CNAME** | DNS record mapping one hostname (`<slug>.ayojon.select`) to a canonical target (`cname.ayojon.select`). |
| **DoH** | DNS-over-HTTPS, used by `resolveLiveDnsCname()` for live custom-domain verification. |
| **Idempotency** | Guaranteeing repeated webhook or scan requests do not apply duplicate state transitions. |
| **RAG** | Retrieval-Augmented Generation; AI answers grounded in live Firestore catalog records. |
| **RFQ** | Request for Quotation submitted by organizers to venues and service vendors. |
| **RBAC** | Role-Based Access Control across `9` platform roles and `35` permissions. |
| **SSO** | Single Sign-On across `ayojon.select` and `*.ayojon.select`. |

### Future Work
- Connect live production merchant settlement APIs (`SSLCommerz`, `bKash`, `Nagad`) with HMAC-signed IPN webhooks.
- Automate custom-domain SSL/TLS provisioning via the Vercel Domains API.
- Add Firebase refresh-token revocation checks and per-session audit telemetry in `/api/sso` (extending the implemented `Origin` / `Sec-Fetch-Site` guard).
- Continue usability and security testing ahead of wider production rollout.
