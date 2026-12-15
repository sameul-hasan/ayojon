# Progress 2 — Behavioral & Structural Design

## 1. Activity Diagram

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

## 2. Sequence Diagram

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

## 3. Class Diagram

![Fig. 9.8: UML Class Diagram](../diagrams/svg/08-class-diagram.svg)

**Design Reasoning:** Synchronizes all 12 core domain entities from `src/lib/types.ts` in strict 3-compartment UML 2.5 notation (`+/-` visibility, types, operations) with explicit Composition (`◆` e.g. `Order ◆-> TicketRecord`, `EventRecord ◆-> TicketType`), Aggregation (`◇`), and multiplicities.

## 4. ERD

![Fig. 9.9: Entity-Relationship Diagram (ERD)](../diagrams/svg/09-erd.svg)

**Design Reasoning:** Maps the 12 domain classes to physical Crow's Foot collections (`PK`, `FK`, `UQ` constraints and column types) tagged directly to DFD data stores `D1`–`D6` for full architectural traceability.
