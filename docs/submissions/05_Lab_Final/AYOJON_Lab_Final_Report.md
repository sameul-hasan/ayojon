# AYOJON — Software Requirements Specification (SRS)

## Document Overview

This document describes Aayojon.Select, a web platform that helps people discover events and gives event organizers tools to publish events, sell tickets, arrange venues and manage entry. It is written as a project SRS: the goal is to explain what the system does, who uses it, and how its main parts work, without assuming the reader is a developer.

| Item | Description |
| --- | --- |
| Project name | Aayojon (আয়োজন) / Aayojon.Select |
| Main purpose | Event discovery, event microsites, ticketing, venue/vendor requests and event operations |
| Main users | Platform owner, organization owners, gate staff, participants, and venue/vendor partners |
| Technology | React, Vite, TypeScript, Tailwind CSS, Vercel serverless, Firebase Auth/Firestore, Gemini API |
| Document basis | Project architecture and implementation notes supplied for this project |

## Contents

- 1. Introduction
- 1.1 Problem Statement
- 1.2 Objective
- 2. Key Features
- 3. Scenario Writing
- 4. Stakeholders
- 5. User Profiles
- 6. Scope
- 7. Feasibility Study
- 8. Stakeholder Block Diagrams
- 9. Software Requirements Specification
- 9.1 Functional Requirements
- 9.2 Non-functional Requirements
- 9.3 Use Case Diagram
- 9.4 Use Case Descriptions
- 9.5 System Design
- 9.5.1 DFD Level 0
- 9.5.2 DFD Level 1
- 9.5.3 AI Pipeline
- 9.5.4 State Machine Lifecycle
- 9.6 Activity Diagram
- 9.7 Sequence Diagram
- 9.8 Class Diagram
- 9.9 ERD
- 9.10 Testing
- 9.10.1 Manual UI Testing
- 9.10.2 Automation Testing
- 9.11 User Manual
- 10. Security and Deployment
- 11. Glossary and Future Work
## 1. Introduction

Finding events, registering participants, collecting payments and checking tickets are often handled through separate tools. An organizer may create a Facebook event, collect registrations through a form, confirm payments by looking at screenshots and prepare a spreadsheet for the gate team. These steps take time and can lead to mistakes.

Aayojon.Select brings these activities into one web platform. Participants can search for events and keep their tickets in a digital wallet. Organizers can create event pages, set ticket options and arrange venues or vendors. Staff can scan tickets at the entrance, while the platform owner manages verification and reports.

### 1.1 Problem Statement

Many event organizers in Bangladesh still depend on manual processes. Registration lists, payment records and ticket information may be stored in different places, making it difficult to keep everything updated. Checking payments manually can delay confirmation, and shared ticket screenshots may be used more than once. Organizers also have limited ways to compare venue and vendor offers. Participants, meanwhile, may have to search several social media pages to find events and understand how to register.

Aayojon.Select aims to reduce these problems by providing one place for event information, registration, ticket purchase, venue/vendor requests and entry checking.

### 1.2 Objective

- Make event discovery and registration easier for participants.
- Give organizers a simple way to create and publish event pages, including their own event subdomain.
- Manage free and paid tickets, capacity and payment status from one workspace.
- Provide a QR-based ticket that can be checked at the event gate and cannot be redeemed twice.
- Help organizers request and compare venue or vendor quotations.
- Offer an AI assistant that uses available event and venue information to help with planning.
- Give the platform owner tools to verify accounts, review reports and manage platform activity.
## 2. Key Features

| Feature | How it helps users |
| --- | --- |
| Event discovery | Participants browse published events by category, location and other filters. |
| Event microsites | Each event can have a dedicated page and platform subdomain; custom domains can be configured and checked. |
| Sign-in and shared session | Firebase authentication and supported cross-subdomain SSO reduce repeated logins. |
| Ticket registration and checkout | Free registration and paid checkout are supported, with capacity checks and payment-status handling. |
| Digital wallet and QR ticket | Participants can open their ticket from the wallet and present its QR at the gate. |
| Gate scanner | Assigned staff scan tickets; a successful ticket is marked used, while repeat scans are rejected. |
| Organizer packages | Organizers can use a commission option or paid hosting packages with different commission rates. |
| Venue and vendor RFQ | Organizers request quotations, receive itemized offers, ask questions and compare revisions. |
| AI event assistant | The assistant answers using available event/venue catalog information and can prepare RFQ details. |
| Admin and permissions | Role-based permissions, verification, moderation and audit records support platform management. |

## 3. Scenario Writing

### Scenario 1: An organizer prepares a university event

Nusrat is organizing a university technology festival for around 600 students. She uses Aayojon.Select to create an event draft, enters the schedule and ticket categories, and chooses a subdomain for the event page. Before publishing, she asks the AI assistant for venue ideas within her budget and sends a request for quotations to several providers. When the event details and hosting plan are ready, she publishes the page and shares it with students.

### Scenario 2: A participant registers for an event

Rafiq finds the festival through a shared link. He signs in, selects a ticket category and completes registration or payment. The system confirms the order and adds the ticket to his wallet. On event day, he opens the ticket and presents the QR code to the gate staff.

### Scenario 3: Gate staff check a ticket

Mehedi is assigned to check participants at the festival entrance. He opens the scanner, selects the event he is assigned to and scans Rafiq's ticket. If the ticket is valid, the system marks it as used. If someone tries to use the same QR again, the scanner shows that it has already been used.

### Scenario 4: The platform owner reviews a report

The platform owner checks the admin area and sees a report about a suspicious listing. They review the report and related account information, take an appropriate moderation action and record a reason. They can also review pending role applications and platform activity records.

## 4. Stakeholders

| Stakeholder | Main responsibilities |
| --- | --- |
| Platform Owner | Manage platform-wide settings, verify applications/providers, review abuse reports, suspend or restore listings and inspect records. |
| Organization Owner | Create and manage organizations and events, configure event pages, ticket types, packages, staff, and vendor RFQs. |
| Gate Staff | Work with assigned events, verify tickets and check entry or competition eligibility based on ticket category. |
| Event Participants | Find events, register or buy tickets, access QR passes, use the wallet and report suspicious listings. |
| Venue Owners and Service Vendors | Supporting partners who list spaces/services and respond to organizer RFQs with itemized quotations. |

## 5. User Profiles

### 5.1 Platform Owner

The platform owner is usually the person or small operations team responsible for keeping the service reliable and trustworthy. They use the admin workspace to verify applications, review reports, manage listings and inspect platform records. They need a clear view of activity and should be able to explain why a moderation decision was made.

### 5.2 Organization Owner

An organization owner may be a university club president, event coordinator or conference organizer. They are comfortable using web forms and online services, but may not have technical knowledge of website hosting. Their main goal is to publish an event, manage registrations, arrange suppliers and understand ticket sales without building a website from scratch.

### 5.3 Gate Staff

Gate staff may be volunteers or event team members using a phone or tablet. They need a simple scanner, clear feedback and access only to the events they are assigned. The process should be quick because it is used during busy entry periods.

### 5.4 Event Participant

Participants are students, professionals or members of the public who attend events. Most use a phone to search for events, register, make payments and keep their ticket. They expect event information and payment status to be understandable and their ticket to be easy to retrieve.

## 6. Scope

### 6.1 Included in the current system

- Event listing and discovery, including location-based browsing.
- Organization and event creation, event microsites and subdomain routing.
- Authentication and supported cross-subdomain sign-in.
- Free and paid ticket registration, capacity checks and ticket wallet.
- QR ticket generation and single-use gate check-in.
- Organizer packages and commission calculation.
- Venue/vendor RFQs, quotations, revisions and provider communication.
- AI assistant using catalog information, with fallback behavior.
- Role-based access, verification, moderation and audit records.
### 6.2 Not included in the current release

- Production merchant settlement integration; payment adapters are currently described as sandbox implementations.
- Native iOS or Android applications; the current product is a responsive web application.
- Automated TLS/domain setup for arbitrary external root domains beyond supported hosting configuration.
- A full judge scoring rubric, multi-judge score weighting and competition leaderboard.
## 7. Feasibility Study

| Area | Assessment |
| --- | --- |
| Technical | The system uses widely used web technologies and managed services. The project implementation includes React/Vite, TypeScript, Firebase Auth and Firestore, serverless API routes and an adapter used for testing. |
| Operational | Role-specific pages help users focus on their tasks. Event subdomains are created through the platform flow, and sign-in options reduce onboarding effort. |
| Economic | The platform has a commission-based option and paid organizer packages. Serverless hosting can reduce infrastructure costs when usage is low; actual costs depend on traffic and service usage. |
| Security | Authentication, role-based permissions, Firestore rules, protected role fields, atomic ticket operations and audit records are part of the design. Security still requires deployment configuration and ongoing review. |
| Schedule | The supplied implementation notes report that the main modules and verification work are completed. The team should rerun the checks in the capstone environment before final submission. |

## 8. Stakeholder Block Diagrams

### 8.1 Block Diagram — Platform Owner (Admin)

![Fig. 8.1: Block Diagram — Platform Owner](../diagrams/svg/02a-block-platform-owner.svg)

**Design Reasoning:** Isolates privileged platform governance (`35` RBAC permissions, KYC role approvals, receiving-account setup, and abuse moderation) inside `/admin` and pairs every state mutation with an immutable `AuditLog` entry.

### 8.2 Block Diagram — Organization Owner

![Fig. 8.2: Block Diagram — Organization Owner](../diagrams/svg/02b-block-organization-owner.svg)

**Design Reasoning:** Scopes event creation, hosting package selection, DNS-over-HTTPS CNAME verification, and TrxID payout queues strictly to the organizer's tenant `organization_id` so multi-tenant event studios never leak across organizations.

### 8.3 Block Diagram — Check-In / Gate Staff

![Fig. 8.3: Block Diagram — Check-In / Gate Staff](../diagrams/svg/02c-block-checkin-staff.svg)

**Design Reasoning:** Enforces least-privilege separation at venue entrances: Gate Staff only access `/scanner` for assigned `event_id`s and execute an atomic `VALID -> USED` Firestore transaction, guaranteeing `0%` duplicate gate entry without exposing financial metrics.

### 8.4 Block Diagram — Event Participant

![Fig. 8.4: Block Diagram — Event Participant](../diagrams/svg/02d-block-event-participant.svg)

**Design Reasoning:** Separates public discovery (`/events`, GPS proximity) from authenticated checkout (`Idempotency-Key`, BDT TrxID proof) and offline-friendly SHA-256 QR pass storage in `/wallet` via shared RS256 cross-subdomain SSO.

### 8.5 Block Diagram — Venue & Service Vendor Partners

![Fig. 8.5: Block Diagram — Venue & Service Vendor Partners](../diagrams/svg/02e-block-venue-vendor.svg)

**Design Reasoning:** Replaces scattered phone and social-chat negotiations with a structured `/provider` workspace where venue owners and service vendors respond to organizer RFQs with itemized BDT line items and lock verified event dates.

## 9. Software Requirements Specification

The requirements below describe the expected behavior of the current Aayojon.Select system. They are written in practical terms so the team can use them during development, testing and demonstration.

### 9.1 Functional Requirements

| ID | Requirement |
| --- | --- |
| FR-01 | The system shall allow visitors to browse published events. |
| FR-02 | The system shall allow users to sign in using supported authentication methods. |
| FR-03 | The system shall allow organization owners to create and edit event drafts. |
| FR-04 | The system shall generate a unique event slug/subdomain and avoid collisions. |
| FR-05 | The system shall support publishing and unpublishing events according to permissions. |
| FR-06 | The system shall allow organizers to create ticket types with price and capacity. |
| FR-07 | The system shall support free registration and paid ticket checkout. |
| FR-08 | The system shall check ticket capacity before confirming an order. |
| FR-09 | The system shall process verified payment callbacks without creating duplicate tickets. |
| FR-10 | The system shall provide participants with a wallet and ticket detail view. |
| FR-11 | The system shall generate QR tickets with protected ticket identifiers. |
| FR-12 | The system shall allow assigned staff to scan or validate ticket codes. |
| FR-13 | The system shall reject repeat ticket redemption. |
| FR-14 | The system shall restrict scanner access to assigned events. |
| FR-15 | The system shall allow organizers to select hosting/commission options. |
| FR-16 | The system shall calculate applicable commissions and package entitlements. |
| FR-17 | The system shall allow organizers to create venue/vendor quotation requests. |
| FR-18 | The system shall allow providers to submit and revise itemized quotations. |
| FR-19 | The system shall support quotation questions and booking/deposit workflow. |
| FR-20 | The system shall lock confirmed venue booking dates once an organizer accepts a quotation. |
| FR-21 | The system shall provide AI-assisted event and venue planning grounded in available catalog data. |
| FR-22 | The system shall allow users to submit abuse reports. |
| FR-23 | The system shall allow authorized administrators to review and act on reports. |
| FR-24 | The system shall support role application and verification workflows. |
| FR-25 | The system shall record administrative actions in audit records. |
| FR-26 | The system shall support campaign/UTM links for event promotion. |
| FR-27 | The system shall allow organizers to export attendee information where permitted. |
| FR-28 | The system shall support calendar export for event schedules. |
| FR-29 | The system shall provide notifications or status updates for relevant workflows. |

### 9.2 Non-functional Requirements

| ID | Requirement |
| --- | --- |
| NFR-01 Performance | Common browsing and page actions should respond promptly under expected capstone/demo usage. |
| NFR-02 Security | Authentication and permission checks must be applied to protected actions and data. |
| NFR-03 Data privacy | Users should only access information allowed by their role and event/organization scope. |
| NFR-04 Reliability | Ticket capacity and redemption updates must use atomic operations to avoid overselling or duplicate entry. |
| NFR-05 Resilience | The AI assistant should have a fallback when the AI service is unavailable. |
| NFR-06 Usability | The interface should work on mobile and desktop, with clear status messages and accessible contrast. |
| NFR-07 Maintainability | The codebase should use TypeScript and separated modules/adapters to make changes and tests easier. |

### 9.3 Use Case Diagram

![Fig. 9.3: UML Use Case Diagram](../diagrams/svg/03-use-case-diagram.svg)

**Design Reasoning:** Models 5 real Aayojon external actors (`Event Participant`, `Organization Owner`, `Venue / Vendor`, `Gate Staff`, `Platform Admin`) across 12 concrete use cases inside the `<<system>>` boundary, using explicit `<<include>>` (`UC-02 -> UC-08` SSO, `UC-04 -> UC-11` Hosting Package & DNS) and `<<extend>>` (`UC-09 -> UC-02` paid TrxID proof, `UC-06 -> UC-05` 1-click AI-to-RFQ prefill) stereotypes.

### 9.4 Use Case Descriptions

#### UC-01: Discover an event

Actors: Participant

Main flow: Open event list; browse or filter; open an event page; review date, location, details and ticket options.

Result: The participant can view the event details and proceed to registration if the event is open.

#### UC-02: Register or buy a ticket

Actors: Participant; payment service

Main flow: Select ticket and quantity; system checks capacity; order is created; user completes payment if required; verified payment is processed; ticket is issued.

Result: Confirmed ticket appears in the participant wallet. Failed or unverified payment does not issue a paid ticket.

#### UC-03: Create and publish an event

Actors: Organization Owner

Main flow: Sign in; open organizer workspace; enter event details and ticket categories; choose event slug and hosting option; complete required package steps; publish.

Result: Published event is visible and its event page/subdomain is available.

#### UC-04: Request venue/vendor quotations

Actors: Organization Owner; Provider

Main flow: Enter event requirements and budget; send RFQ; providers submit itemized quotes; organizer reviews versions and asks questions; organizer accepts an offer when ready.

Result: RFQ and quotation status are updated, and accepted booking details are saved.

#### UC-05: Check ticket at the gate

Actors: Gate Staff

Main flow: Sign in; select assigned event; scan QR; system validates ticket, event and status; valid ticket is marked used.

Result: Valid ticket is accepted once. Used, invalid or unassigned-event tickets are rejected.

#### UC-06: Review a report

Actors: Platform Owner

Main flow: Open admin console; review report and listing/account context; decide whether to dismiss or take action; record reason.

Result: Report decision is saved and relevant audit record is created.

#### UC-07: Use AI planning assistant

Actors: Participant or Organizer

Main flow: Enter a question or planning prompt; assistant retrieves relevant event/venue catalog information; returns answer or RFQ structure.

Result: User receives a catalog-grounded response; fallback is used if AI service is unavailable.

### 9.5 System Design

Aayojon.Select is organized into a web client, serverless endpoints and managed authentication/data services. Hostname routing decides whether a user is opening the main platform or an event microsite. The client communicates through application modules and the data adapter. Sensitive operations such as SSO token creation and AI requests are handled by server-side endpoints.

| Layer | Main responsibility |
| --- | --- |
| DNS and routing | Main domain, wildcard event subdomains and custom-domain checks. |
| Web client | React pages, event browsing, organizer workspace, wallet, scanner and admin console. |
| API/serverless | SSO verification and token handling; AI assistant endpoint and catalog retrieval. |
| Identity and data | Firebase Auth, Firestore and database security rules. |
| External services | Payment sandbox adapters, Gemini API, DNS verification and email/notification services as configured. |

![Fig. 9.5: Aayojon.Select System Architecture](../diagrams/svg/01-system-architecture.svg)

**Design Reasoning:** Organizes Aayojon into 4 decoupled tiers—Multi-Tenant Edge (`*.ayojon.select` + DoH CNAME), 5 Role-Isolated React 19 Portals, Serverless Transactional APIs (`/api/sso`, `/api/v1/*`, `/api/rag-chat`), and Managed Cloud Persistence (Firebase Auth, Firestore RBAC rules, BDT rails, Gemini/Groq cascade)—so authentication cookies and tenant routing stay clean and auditable.

### 9.5.1 DFD Level 0

![Fig. 9.5.1: Data Flow Diagram — Level 0](../diagrams/svg/04-dfd-level-0.svg)

**Design Reasoning:** Establishes a strict context-balanced boundary around Process `0.0` with exactly 6 external entities (`Event Participant`, `Organization Owner`, `Venue & Vendor Partner`, `Gate Staff`, `Platform Admin`, `External Cloud Services`) matching Level 1 1:1.

### 9.5.2 DFD Level 1

![Fig. 9.5.2: Data Flow Diagram — Level 1](../diagrams/svg/05-dfd-level-1.svg)

**Design Reasoning:** Decomposes Process `0.0` into 7 numbered processes (`1.0`–`7.0`) and 6 open-ended Gane-Sarson data stores (`D1`–`D6`), ensuring every data store is accessed only through a numbered process (zero store-to-store shortcuts).

### 9.5.3 AI Pipeline

![Fig. 9.5.3: AI Live-DB RAG & Structured RFQ Pipeline](../diagrams/svg/05b-ai-pipeline.svg)

The `/api/rag-chat` Live-DB AI Assistant follows a 6-stage grounded pipeline:

1. **Input Guard & Off-Topic Filter**: Rejects non-string, blank, >2000-character, or malformed JSON inputs (`HTTP 400`), and blocks prompt-injection, credential, coding, and unrelated off-topic probes (`source: "guardrail"`).
2. **Live Catalog + Cache Merge**: Queries live platform events, ticket tiers, partner venues, and vendor services (`60s` TTL cache).
3. **City-Locked Context Builder**: Extracts city, guests, and budget intent, filtering Top-6 grounded records strictly to the requested city.
4. **Resilient Multi-Model Cascade**: Routes prompts across Google Gemini and Groq Llama-3.3-70B with automatic deterministic live-DB budget synthesis when external keys are unavailable or rate-limited.
5. **Mode-Aware Output Normalizer**: Enforces BDT line-item sums equal to total budget and suppresses unsolicited RFQs in `explorer`/`coach` turns.
6. **1-Click Structured RFQ Handoff**: Emits a validated `budgetBreakdown` + `structuredRfq` payload in `planner` mode for 1-click Organizer RFQ Wizard prefill.

**Design Reasoning:** Grounding prompts in a 60s city-locked catalog cache + deterministic budget synthesizer eliminates hallucinated venues/prices, while Stage 1 regex and schema checks (verified by `TC-52` and `TC-53`) block prompt injection before any LLM call.

### 9.5.4 State Machine Lifecycle

![Fig. 9.5.4: UML State Machine Diagram — Order, One-Way Atomic QR Ticket & RFQ Lifecycles](../diagrams/svg/05c-state-machine-lifecycle.svg)

**Design Reasoning:** Models three safety-critical lifecycles explicitly: (A) asynchronous MFS `TrxID` verification (`PENDING -> AWAITING_VERIFICATION -> PAID` or `FAILED`), (B) an irreversible one-way atomic `VALID -> USED` QR ticket lock that rejects all 2nd+ scans as `ALREADY_USED`, and (C) multi-round `OPEN_RFQ -> QUOTED <-> REVISION_REQUESTED -> ACCEPTED_LOCKED` venue date reservations.

### 9.6 Activity Diagram

![Fig. 9.6.1: Detailed Swimlane Activity Diagram — Event Publish, Idempotent BDT Checkout, TrxID Verify & Atomic QR Gate](../diagrams/svg/06-activity-diagram.svg)

**Design Reasoning:** Captures the 5-swimlane end-to-end operational spine across `Organization Owner`, `Aayojon Core & SSO API`, `Event Participant`, `Verifier (Org / Admin)`, and `Gate Staff (/scanner)`, including 5 decision diamonds (`Pkg Valid?`, `Seats > 0?`, `Paid Tier?`, `Approved?`, `VALID?`) and parallel fork/join notification bars.

![Fig. 9.6.2: Swimlane Activity Diagram — Live-DB AI Planning & Multi-Vendor RFQ Negotiation Flow](../diagrams/svg/06b-activity-ai-rfq-marketplace.svg)

**Design Reasoning:** Details how an Organizer moves from guarded Live-DB AI budget synthesis to parallel Venue Owner and Service Vendor (AV/Catering) quotation bidding, including the iterative `[Request Revision]` negotiation loop prior to locking event dates.

![Fig. 9.6.3: Swimlane Activity Diagram — Role Onboarding, DoH CNAME Verification & Admin Governance](../diagrams/svg/06c-activity-onboarding-governance.svg)

**Design Reasoning:** Demonstrates security-by-default onboarding: every new user starts as `ATTENDEE`, privileged portals unlock only after Admin KYC approval + `AuditLog` persistence, and custom event domains loop through Google DNS-over-HTTPS verification until CNAME propagation succeeds.

![Fig. 9.6.4: Swimlane Activity Diagram — Event Discovery, GPS Proximity & Cross-Subdomain SSO Handoff](../diagrams/svg/06d-activity-discovery-sso.svg)

**Design Reasoning:** Captures how visitors filter events or sort by Haversine GPS proximity before navigating to `<slug>.ayojon.select`, where `/api/sso` bridges the browser Same-Origin boundary via `HMAC`-signed `HttpOnly` cookies and silent `RS256` custom tokens.

![Fig. 9.6.5: Swimlane Activity Diagram — Detailed Atomic QR Gate Check-In & Replay Prevention](../diagrams/svg/06e-activity-qr-gate-scanner.svg)

**Design Reasoning:** Expands the gate scanner's `CheckInScanResult` decision cascade—verifying staff event assignment (`403`), event match (`INVALID`/`WRONG_EVENT`), entry window (`GATE_CLOSED_EXPIRED`), and `status == VALID` inside an atomic `runTransaction()` before committing `USED`.

![Fig. 9.6.6: Swimlane Activity Diagram — Abuse Moderation, Account Suspension & Organizer Payout Settlement](../diagrams/svg/06f-activity-moderation-payout.svg)

**Design Reasoning:** Models Platform Admin governance across both participant abuse moderation (`SUSPENDED` + `AuditLog`) and financial payout reconciliation against `PAID` `TrxID` order ledgers before releasing BDT disbursements.

### 9.7 Sequence Diagram

![Fig. 9.7.1: Auth & Cross-Domain SSO Sequence Diagram](../diagrams/svg/07a-seq-user-registration-login.svg)

**Design Reasoning:** Enforces `Origin` and `Sec-Fetch-Site` CSRF validation before verifying Firebase RS256 ID tokens and issuing an `HttpOnly` `.ayojon.select` shared SSO cookie (`[alt]` frame blocks untrusted origins with `403`).

![Fig. 9.7.2: Event Creation & Package Publish Sequence Diagram](../diagrams/svg/07b-seq-event-creation.svg)

**Design Reasoning:** Decouples private `DRAFT` authoring from public `PUBLISHED` catalog visibility so unverified paid hosting packages are blocked (`403`) while optional custom CNAMEs are verified via Google DNS-over-HTTPS.

![Fig. 9.7.3: Ticket Booking & TrxID Payment Verification Sequence Diagram](../diagrams/svg/07c-seq-event-browsing-selection.svg)

**Design Reasoning:** Combines client `Idempotency-Key` headers with `AWAITING_VERIFICATION` queuing for Bangladesh MFS `TrxID` proofs so duplicate clicks never double-charge and QR passes mint atomically only on approval.

![Fig. 9.7.4: Atomic QR Gate Check-In Sequence Diagram](../diagrams/svg/07d-seq-event-booking-registration.svg)

**Design Reasoning:** Executes event-assignment checks and `VALID -> USED` status updates inside a single atomic Firestore transaction so concurrent or replayed gate scans deterministically return `ALREADY_USED`.

![Fig. 9.7.5: Live-DB AI Chat to Venue RFQ & Quotation Sequence Diagram](../diagrams/svg/07e-seq-payment-processing.svg)

**Design Reasoning:** Links `/api/rag-chat` city-locked retrieval directly to `SUBMIT_VENUE_RFQ` so organizers convert AI budget splits into itemized vendor quotations with one click while off-topic probes return `source='guardrail'`.

![Fig. 9.7.6: Admin Role Approval & Moderation Sequence Diagram](../diagrams/svg/07f-seq-admin-management.svg)

**Design Reasoning:** Pairs every `ADMIN`/`SUPER_ADMIN` role elevation or account suspension with an append-only `AuditLog` write and blocks subsequent mutations from suspended actors (`403`).

### 9.8 Class Diagram

![Fig. 9.8: UML Class Diagram](../diagrams/svg/08-class-diagram.svg)

**Design Reasoning:** Synchronizes all 12 core domain entities from `src/lib/types.ts` in strict 3-compartment UML 2.5 notation (`+/-` visibility, types, operations) with explicit Composition (`◆` e.g. `Order ◆-> TicketRecord`, `EventRecord ◆-> TicketType`), Aggregation (`◇`), and multiplicities.

### 9.9 ERD

![Fig. 9.9: Entity-Relationship Diagram (ERD)](../diagrams/svg/09-erd.svg)

**Design Reasoning:** Maps the 12 domain classes to physical Crow's Foot collections (`PK`, `FK`, `UQ` constraints and column types) tagged directly to DFD data stores `D1`–`D6` for full architectural traceability.

### 9.10 Testing

System quality is verified through **20 structured manual UI/functional test cases**, **7 System Integration Testing (SIT) flows**, and **87 automated Playwright & API pytest checks** (`ayojon_tests/`) across **55 Test Cases** (`TC-01`–`TC-55`).

#### 9.10.1 Manual UI Testing

| Artifact | Coverage Scope | Result |
| --- | --- | --- |
| [Manual UI Test Cases (CSV)](../testing/aayojon-manual-ui-test-cases.csv) | 20 structured UI test cases across Participant, Organizer, Gate Staff, Admin, Marketplace/AI, and Presentation modules | Verified |
| [Manual UI Test Execution (CSV)](../testing/aayojon-manual-ui-test-execution.csv) | 20 / 20 executed browser UI & RBAC checks across all role portals & `/present/*` (0 open defects) | 20 / 20 Passed |
| [SIT & Defect Report (CSV)](../testing/aayojon-sit-and-defect-report.csv) | 7 / 7 end-to-end cross-role & presentation integration flows with 3 / 3 resolved defects | 7 / 7 Passed |

#### 9.10.2 Automation Testing

The consolidated `ayojon_tests/` Pytest + Playwright suite executes **87 automated UI & API tests** (`55` Test Cases, `7` SITs), exporting a 6-sheet Excel report (`About_Document`, `Test_Case`, `Test case Execution`, `Issue_Report`, `SIT`, `Retest_report`) and syncing `/present/qa`:

| Metric / Track | Run 1 (Pre-Fix AI Audit) | Run 2 (Post-Fix Retest) |
| --- | --- | --- |
| Total Automated Tests | 87 Executed (`81` Passed, `6` Failed) | **87 / 87 Passed (100%)** |
| Planned Test Cases (`TC-01`–`TC-55`) | 51 Passed, 4 Failed (`TC-52`–`TC-55`) | **55 / 55 Passed (100%)** |
| SIT Integration Flows (`SIT-01`–`SIT-07`) | 7 / 7 Passed | **7 / 7 Passed** |

**Resolved AI Defects Recorded in `Retest_report`:**

| Defect ID | Test Case | Run 1 Failure Symptom | Resolution & Retest Status |
| --- | --- | --- | --- |
| `AYO-001` | `TC-52` | Prompt-injection & medical off-topic probes bypassed `isOffTopic()` and reached live LLM | Strengthened guardrail regexes in `api/rag-chat.ts` — **Solved** |
| `AYO-002` | `TC-53` | Non-string `query` coerced to string and returned `200` instead of `400` | Enforced strict `typeof body.query === "string"`, max length, & JSON parse `400` — **Solved** |
| `AYO-003` | `TC-54` | Guest 401 helper mismatch & `/ai-event-assistant` `networkidle` timeout | Updated `assert_unauthenticated_401()` & `domcontentloaded` wait — **Solved** |
| `AYO-004` | `TC-55` | `/ai-event-assistant` `networkidle` timeout during guardrail UI test | Verified guardrail refusal & `New chat` reset on `domcontentloaded` — **Solved** |

### 9.11 User Manual

#### A. Participants

1. Open Aayojon.Select and browse the event listings.
2. Sign in using an available login option.
3. Open an event page and review its details and ticket options.
4. Select a ticket and complete registration or payment, if required.
5. Open Wallet or the ticket detail page to find the QR pass.
6. Present the QR pass at the event entrance. Use calendar export if available.
#### B. Organization Owners

7. Open the Organizer Workspace and sign in with an authorized account.
8. Create an event draft and fill in event details, schedule, location and ticket categories.
9. Set the event slug/subdomain and configure the event page.
10. Use the AI assistant or venue/vendor marketplace if planning support is needed.
11. Review provider quotations and communicate with providers.
12. Choose the hosting or commission option and complete required steps.
13. Publish the event, share campaign links and monitor registrations/sales.
14. Assign gate staff and export attendee details when permitted.
#### C. Gate Staff

15. Sign in using the account assigned by the organizer.
16. Open the scanner and choose the assigned event.
17. Scan the participant QR code or enter the ticket token if supported.
18. Accept only tickets that show a valid result.
19. Do not accept tickets marked used, cancelled, invalid or outside the assigned event.
#### D. Platform Owner

20. Open the admin workspace.
21. Review pending applications and provider verification requests.
22. Review abuse reports and relevant listing details.
23. Take an action when needed and include a reason.
24. Check audit records and platform summaries.
#### E. Venue and Service Vendor Partners

25. Apply for the Venue Owner or Service Vendor role and complete verification if required.
26. Open the `/provider` workspace after approval.
27. Review incoming organizer RFQs and facility specifications.
28. Submit an itemized quotation and respond to revision requests.
29. Follow the booking status and date-lock confirmation in the workspace.
## 10. Security and Deployment

![Fig. 10.1: UML 2.5 Deployment & Security Boundary Topology](../diagrams/svg/10-deployment-security-topology.svg)

**Design Reasoning:** Separates untrusted PWA client browsers from Vercel Edge & Serverless guards (`POST /api/sso`, `POST /api/rag-chat`, `REST /api/v1/*`) and Cloud Firestore RBAC/atomic transactions. All 26 engineering diagrams are also published in a high-contrast Black-and-White print edition (`docs/diagrams/bw/` and `/present/diagrams/bw/`).

### 10.1 Cross-Subdomain SSO — Why It Is Used and How It Works

**Why Cross-Subdomain SSO Is Used:**  
Aayojon hosts its main marketplace on `ayojon.select` while giving every published event its own branded microsite at `<slug>.ayojon.select`. Under the browser Same-Origin Policy, client-side Firebase Auth storage (`IndexedDB` / `localStorage`) is strictly isolated per hostname—meaning a user signed in on `ayojon.select` would otherwise appear logged out on `techfest.ayojon.select` and be forced to sign in again before buying tickets. `api/sso.ts` bridges this boundary seamlessly while keeping session secrets out of browser JavaScript (`HttpOnly` cookies).

**How `/api/sso` Works Step-by-Step:**
1. **Origin & CSRF Guard (`isTrustedSsoRequestOrigin`)**: Every request checks `Origin`, `Referer`, and `Sec-Fetch-Site` headers. Requests from `cross-site` or untrusted domains are rejected immediately with `403 Forbidden`; only `https://*.ayojon.select`, `https://ayojon.select`, and local dev hosts are permitted.
2. **Session Minting (`POST /api/sso`)**: After client sign-in, the browser sends the Firebase RS256 ID Token to `POST /api/sso`. The serverless handler verifies the RS256 signature against Google's X.509 SecureToken certificates, signs a 7-day payload (`uid`, `email`, `displayName`, `iat`, `exp`) with `HMAC-SHA256`, and sets the `__aayojon_sso` cookie with `Domain=.ayojon.select; Path=/; HttpOnly; Secure; SameSite=Lax`.
3. **Silent Subdomain Restore (`GET /api/sso`)**: When the user navigates to `<slug>.ayojon.select`, the app calls `GET /api/sso`. The server reads `__aayojon_sso`, verifies the HMAC signature using constant-time `crypto.timingSafeEqual` and expiration check, mints a 1-hour `RS256` Firebase Custom Token (`mintFirebaseCustomToken`), and returns it so the client calls `signInWithCustomToken()` without any login prompt.
4. **Global Sign-Out (`DELETE /api/sso`)**: Logging out sends `DELETE /api/sso`, which clears `__aayojon_sso` (`Max-Age=0`) across `.ayojon.select` so all event microsites sign out simultaneously.

### 10.2 Environment configuration

| Variable | Where it belongs | Purpose |
| --- | --- | --- |
| VITE_FIREBASE_* | Client configuration | Firebase web application settings. |
| FIREBASE_SERVICE_ACCOUNT | Server only | Service credentials for server-side Firebase operations. |
| GEMINI_API_KEY / GEMINI_API_KEYS | Server only | AI assistant access. |
| SSO_SECRET (optional) | Server only | Independent HMAC secret for SSO. |

## 11. Glossary and Future Work

| Term | Meaning |
| --- | --- |
| CNAME | DNS record that points one hostname to another hostname. |
| DoH | DNS-over-HTTPS, used by the project for DNS lookup/verification. |
| Idempotency | A repeated request does not cause the same operation to be performed more than once. |
| RAG | Retrieval-Augmented Generation; AI responses are based on retrieved information. |
| RFQ | Request for Quotation. |
| RBAC | Role-Based Access Control. |
| SSO | Single Sign-On across supported domains. |

### 11.1 Future Work

- Connect production payment and merchant settlement services with verified callbacks.
- Add competition scoring forms, multi-judge scoring and leaderboard features.
- Improve custom-domain setup and certificate automation.
- Add stronger origin validation and revocable SSO sessions.
- Continue usability and security testing before a wider production rollout.

Document prepared using the Aayojon system architecture and SRS notes supplied with the project. Feature descriptions and reported test results are based on those notes; this rewrite changes the presentation and wording, not the underlying implementation claims.
