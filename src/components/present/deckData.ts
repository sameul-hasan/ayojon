import React from "react";
import {
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  CreditCard,
  Globe,
  Layers,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";

export interface FinalSlideMeta {
  id: string;
  number: string;
  shortTitle: string;
  sectionTag: string;
  paceLabel: string;
  summary: string;
  speakerNotes: string[];
}

export const FINAL_SLIDES: FinalSlideMeta[] = [
  {
    id: "title",
    number: "01",
    shortTitle: "Title & Overview",
    sectionTag: "PROJECT OVERVIEW",
    paceLabel: "~45s",
    summary: "Overview of Aayojon's 5-portal event platform, BDT checkout, and Live-DB AI planner.",
    speakerNotes: [
      "Introduce Aayojon as a unified event discovery, ticketing, vendor RFQ, and AI planning platform.",
      "Highlight the 5 role-isolated portals: Participant, Organization Owner, Gate Staff, Venue & Vendor, and Admin.",
      "Point out local BDT readiness (bKash, Nagad, SSLCommerz) and single-scan QR gate security.",
    ],
  },
  {
    id: "problem",
    number: "02",
    shortTitle: "Problem & Objectives",
    sectionTag: "PROBLEM & OBJECTIVES",
    paceLabel: "~50s",
    summary: "Replacing scattered spreadsheets, screenshot verification, and ad-hoc vendor chats.",
    speakerNotes: [
      "Explain how manual spreadsheets and forwarded screenshots cause overselling and gate fraud.",
      "Connect each real-world friction point directly to our four engineering objectives.",
    ],
  },
  {
    id: "solution",
    number: "03",
    shortTitle: "Proposed Solution",
    sectionTag: "PROPOSED SOLUTION",
    paceLabel: "~50s",
    summary: "Six integrated modules built on unified auth, atomic transactions, and live-DB AI.",
    speakerNotes: [
      "Show how every module shares one unified auth + atomic data core.",
      "Highlight atomic single-scan QR locks and instant `<slug>.ayojon.select` event microsites.",
    ],
  },
  {
    id: "stakeholders",
    number: "04",
    shortTitle: "Stakeholders & Portals",
    sectionTag: "STAKEHOLDERS & BLOCK DESIGN",
    paceLabel: "~55s",
    summary: "Five authenticated portals backed by stakeholder block diagrams (Fig. 8.1–8.5) and 35 RBAC permissions.",
    speakerNotes: [
      "Select any of the 5 stakeholders to inspect its Input -> Guarded Boundary -> Output block design diagram (Fig. 8.1–8.5).",
      "Design Reasoning: Isolating Gate Staff (/scanner) and Venue/Vendor (/provider) prevents horizontal privilege escalation.",
    ],
  },
  {
    id: "scope",
    number: "05",
    shortTitle: "Scope & Feasibility",
    sectionTag: "SCOPE & FEASIBILITY",
    paceLabel: "~45s",
    summary: "Current release boundaries alongside technical, operational, economic, and schedule readiness.",
    speakerNotes: [
      "Clarify what is live today vs. planned next phase (native scanner apps, seat maps, voice AI).",
      "Confirm serverless feasibility with modern web, edge, and cloud infrastructure.",
    ],
  },
  {
    id: "arch-usecase",
    number: "06",
    shortTitle: "Architecture & Use Case",
    sectionTag: "SYSTEM, DEPLOYMENT & USE CASE",
    paceLabel: "~60s",
    summary: "Multi-tenant subdomain architecture (Fig. 9.5), UML 2.5 Use Cases (Fig. 9.3), and Deployment Topology (Fig. 10.1).",
    speakerNotes: [
      "Switch between Dual View, System Architecture (Fig. 9.5), UML Use Case (Fig. 9.3), and Deployment Topology (Fig. 10.1), or click any diagram to zoom.",
      "Design Reasoning: Wildcard *.ayojon.select subdomains share one RS256 /api/sso HttpOnly cookie while enforcing strict Origin & CSRF guards.",
    ],
  },
  {
    id: "dfd",
    number: "07",
    shortTitle: "DFD & State Machine",
    sectionTag: "DATA FLOW & STATE LIFECYCLE",
    paceLabel: "~60s",
    summary: "Context-balanced Gane-Sarson DFD 0 & 1 (Fig. 9.5.1–9.5.2) plus UML State Machine Lifecycle (Fig. 9.5.4).",
    speakerNotes: [
      "Switch between DFD Level 0, DFD Level 1, and UML State Machine Lifecycle using the top tabs.",
      "Design Reasoning: 6 external entities balance identically between DFD 0 and DFD 1, while Track B enforces a one-way atomic VALID -> USED gate lock.",
    ],
  },
  {
    id: "ai-pipeline",
    number: "08",
    shortTitle: "AI RAG Pipeline",
    sectionTag: "LIVE-DB AI PIPELINE",
    paceLabel: "~55s",
    summary: "6-stage guarded RAG pipeline (Fig. 9.5.3) with city-locked inventory, multi-model fallback, and 1-click RFQ handoff.",
    speakerNotes: [
      "Design Reasoning: Stage 1 blocks prompt-injection & off-topic medical/coding queries before LLM execution (verified by TC-52 & TC-53).",
      "Stage 3 locks retrieval to the user's target city and Stage 6 converts normalized BDT splits directly into a pre-filled Venue RFQ.",
    ],
  },
  {
    id: "uml-erd",
    number: "09",
    shortTitle: "UML & ERD Models",
    sectionTag: "UML BEHAVIORAL & STRUCTURAL DESIGN",
    paceLabel: "~65s",
    summary: "6 Swimlane Activity flows, 6 Sequence diagrams, 12-entity UML 2.5 Class Diagram, and Crow's Foot ERD.",
    speakerNotes: [
      "Explore 6 detailed Swimlane Activity flows (Fig. 9.6.1–9.6.6), 6 Sequence diagrams with alt frames (Fig. 9.7.1–9.7.6), Class Diagram (Fig. 9.8), and Crow's Foot ERD (Fig. 9.9).",
      "Design Reasoning: All 12 core entities map 1:1 across src/lib/types.ts, UML Class multiplicities, ERD PK/FK constraints, and DFD stores D1–D6.",
    ],
  },
  {
    id: "outcome",
    number: "10",
    shortTitle: "Testing & Live Demo",
    sectionTag: "TESTING & OUTCOME",
    paceLabel: "~60s",
    summary: "Verified with 87 automated Playwright/API tests (4 AI defects solved), 20 manual UI cases, and 26 design diagrams.",
    speakerNotes: [
      "Summarize verified quality: 87/87 automated Playwright + API checks (including 4 Run 1 AI defects resolved in Retest_report), 20/20 manual UI, 7/7 SIT.",
      "Launch directly into the live Marketplace, 6-Sheet QA Workbook, or SRS Book for the project show demo.",
    ],
  },
];

export const PROBLEM_CARDS = [
  { icon: Ticket, title: "Counterfeit & Oversold Tickets", detail: "Forwarded screenshots allow fake entry without live seat locks." },
  { icon: CreditCard, title: "Manual MFS Verification", detail: "Teams manually audit bKash/Nagad transaction IDs inside sheets." },
  { icon: QrCode, title: "Slow Gate Bottlenecks", detail: "Paper guest lists stall queues and allow duplicate ticket reuse." },
  { icon: Building2, title: "Opaque Venue & Vendor Quotes", detail: "Scattered chats obscure itemized venue, AV, and catering bids." },
];

export const OBJECTIVES = [
  "Single-source event discovery with city, category & GPS search.",
  "0% duplicate gate entry via atomic single-scan QR validation.",
  "Streamlined BDT checkout, auto-CNAME microsites & vendor RFQs.",
  "Live-DB AI budget planner with 1-click RFQ prefill for all roles.",
];

export const KEY_FEATURES: Array<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}> = [
  { icon: Compass, title: "Public Marketplace", desc: "City, category & near-you GPS discovery." },
  { icon: CreditCard, title: "Local BDT Checkout", desc: "bKash, Nagad, Rocket, Card & promos." },
  { icon: QrCode, title: "Atomic QR Check-In", desc: "Single-scan VALID / ALREADY_USED validation." },
  { icon: Globe, title: "Auto-CNAME Studios", desc: "Tenant event subdomains verified via DoH." },
  { icon: Building2, title: "Venue & Vendor RFQs", desc: "Structured briefs, itemized quotes & booking locks." },
  { icon: Sparkles, title: "Live-DB AI Assistant", desc: "Gemini/Groq RAG with itemized BDT plans." },
];

export const STAKEHOLDERS = [
  {
    role: "Participant",
    icon: Users,
    route: "/events · /wallet",
    desc: "Browses events, submits BDT TrxID proof, holds QR passes & plans via AI.",
    diagramSrc: "/present/diagrams/02d-block-event-participant.svg",
    diagramCaption: "Fig. 8.4: Event Participant Stakeholder Block Diagram",
    reasoning: "Separates public discovery from authenticated Idempotency-Key checkout and offline-ready SHA-256 QR pass storage.",
  },
  {
    role: "Organization Owner",
    icon: Layers,
    route: "/organizer",
    desc: "Publishes events, verifies CNAME domains via DoH, manages RFQs & TrxID payouts.",
    diagramSrc: "/present/diagrams/02b-block-organization-owner.svg",
    diagramCaption: "Fig. 8.2: Organization Owner Stakeholder Block Diagram",
    reasoning: "Scopes every write to tenant organization_id while automating wildcard subdomains and Google DNS-over-HTTPS verification.",
  },
  {
    role: "Check-In / Gate Staff",
    icon: ScanLine,
    route: "/scanner",
    desc: "Scans participant QR codes with atomic single-scan lock & tracks gate attendance.",
    diagramSrc: "/present/diagrams/02c-block-checkin-staff.svg",
    diagramCaption: "Fig. 8.3: Check-In / Gate Staff Stakeholder Block Diagram",
    reasoning: "Least-privilege scanner role restricted strictly to assigned event_id with zero access to BDT revenue or org settings.",
  },
  {
    role: "Venue & Vendor Partner",
    icon: Building2,
    route: "/provider",
    desc: "Responds to structured RFQs with itemized BDT quotes, revisions & booking locks.",
    diagramSrc: "/present/diagrams/02e-block-venue-vendor.svg",
    diagramCaption: "Fig. 8.5: Venue & Service Vendor Partner Block Diagram",
    reasoning: "Converts unstructured phone/chat vendor quotes into auditable line-item quotations and date-locked venue bookings.",
  },
  {
    role: "Platform Owner (Admin)",
    icon: ShieldCheck,
    route: "/admin",
    desc: "Approves elevated role KYC, moderates listings, verifies packages & audits immutable logs.",
    diagramSrc: "/present/diagrams/02a-block-platform-owner.svg",
    diagramCaption: "Fig. 8.1: Platform Owner (Admin) Stakeholder Block Diagram",
    reasoning: "Enforces default-Attendee onboarding with explicit KYC elevation and append-only AuditLog accountability.",
  },
];

export const FEASIBILITY_PILLARS = [
  { icon: Cpu, title: "Technical", badge: "Proven Stack", desc: "Modern web frontend, cloud auth, atomic transactions & resilient AI APIs." },
  { icon: ShieldCheck, title: "Operational", badge: "Zero Training", desc: "Familiar MFS checkout, camera QR scanning & 5 isolated role workspaces." },
  { icon: CreditCard, title: "Economic", badge: "Low Cost", desc: "Serverless edge/Firestore scaling with commission-based BDT revenue." },
  { icon: CheckCircle2, title: "Schedule", badge: "Completed", desc: "Delivered end-to-end with SRS, 26 diagrams & 87 automated tests." },
];

export const ARCH_TABS = [
  {
    id: "dual",
    label: "Dual View",
    src: "/present/diagrams/01-system-architecture.svg",
    caption: "Fig. 9.5: System Architecture Diagram",
    takeaway: "Design Reasoning: Wildcard *.ayojon.select edge routing shares one RS256 HttpOnly SSO cookie while isolating 5 stakeholder portals.",
  },
  {
    id: "arch",
    label: "Architecture (9.5)",
    src: "/present/diagrams/01-system-architecture.svg",
    caption: "Fig. 9.5: System Architecture Diagram",
    takeaway: "Design Reasoning: Layered client, edge middleware (/api/sso, /api/rag-chat), domain logic, and atomic Firestore security boundary.",
  },
  {
    id: "usecase",
    label: "Use Case (9.3)",
    src: "/present/diagrams/03-use-case-diagram.svg",
    caption: "Fig. 9.3: UML Use Case Diagram",
    takeaway: "Design Reasoning: 5 external actors map cleanly to 12 use cases with explicit <<include>> (SSO, Hosting Package) and <<extend>> (TrxID, AI-to-RFQ) dependencies.",
  },
  {
    id: "deploy",
    label: "Deployment (10.1)",
    src: "/present/diagrams/10-deployment-security-topology.svg",
    caption: "Fig. 10.1: UML 2.5 Deployment & Security Boundary Topology",
    takeaway: "Design Reasoning: Separates untrusted PWA client devices from Vercel serverless Origin/CSRF/Idempotency guards and Firestore RBAC rules.",
  },
];

export const DFD_TABS = [
  {
    id: "dfd0",
    label: "DFD Level 0",
    src: "/present/diagrams/04-dfd-level-0.svg",
    caption: "Fig. 9.5.1: Data Flow Diagram — Level 0",
    takeaway: "Design Reasoning: Context-balanced boundary uniting 6 external entities (Participant, Org Owner, Gate Staff, Venue/Vendor, Admin, Cloud Services) around Process 0.0.",
  },
  {
    id: "dfd1",
    label: "DFD Level 1",
    src: "/present/diagrams/05-dfd-level-1.svg",
    caption: "Fig. 9.5.2: Data Flow Diagram — Level 1",
    takeaway: "Design Reasoning: Decomposes Process 0.0 into 7 numbered processes (1.0–7.0) and 6 open-ended Gane-Sarson stores (D1–D6) with zero store-to-store shortcuts.",
  },
  {
    id: "state",
    label: "State Machine",
    src: "/present/diagrams/05c-state-machine-lifecycle.svg",
    caption: "Fig. 9.5.4: UML State Machine Diagram — Order, One-Way Atomic QR Ticket & RFQ Lifecycles",
    takeaway: "Design Reasoning: Models asynchronous BDT TrxID verification (AWAITING_VERIFICATION -> PAID) and an irreversible VALID -> USED terminal lock preventing replay fraud.",
  },
];

export const ACTIVITY_SUBTABS = [
  {
    id: "act1",
    label: "1. Event, TrxID & QR Gate",
    src: "/present/diagrams/06-activity-diagram.svg",
    caption: "Fig. 9.6.1: Detailed Swimlane Activity Diagram — Event Publish, Idempotent BDT Checkout, TrxID Verify & Atomic QR Gate",
    takeaway: "Design Reasoning: 5-swimlane workflow combining package validation, Idempotency-Key seat capacity guards (409), BDT TrxID review fork/join, and single-scan QR gate entry.",
  },
  {
    id: "act2",
    label: "2. AI & Vendor RFQ",
    src: "/present/diagrams/06b-activity-ai-rfq-marketplace.svg",
    caption: "Fig. 9.6.2: Swimlane Activity Diagram — Live-DB AI Planning & Multi-Vendor RFQ Negotiation Flow",
    takeaway: "Design Reasoning: 4-swimlane flow showing Stage 1 safety guardrails, city-locked BDT budget synthesis, parallel Venue Owner & Service Vendor bidding fork, and revision loop.",
  },
  {
    id: "act3",
    label: "3. Role KYC & CNAME",
    src: "/present/diagrams/06c-activity-onboarding-governance.svg",
    caption: "Fig. 9.6.3: Swimlane Activity Diagram — Role Onboarding, DoH CNAME Verification & Admin Governance",
    takeaway: "Design Reasoning: All sign-ups begin strictly as ATTENDEE; privileged portals unlock only after Admin KYC approval + AuditLog, followed by Google DoH CNAME verification.",
  },
  {
    id: "act4",
    label: "4. Discovery & SSO",
    src: "/present/diagrams/06d-activity-discovery-sso.svg",
    caption: "Fig. 9.6.4: Swimlane Activity Diagram — Event Discovery, GPS Proximity & Cross-Subdomain SSO Handoff",
    takeaway: "Design Reasoning: Combines Haversine GPS sorting with /api/sso HMAC cookie verification and 1-hour RS256 custom token minting for zero-relogin *.ayojon.select microsite checkout.",
  },
  {
    id: "act5",
    label: "5. QR Gate Scanner",
    src: "/present/diagrams/06e-activity-qr-gate-scanner.svg",
    caption: "Fig. 9.6.5: Swimlane Activity Diagram — Detailed Atomic QR Gate Check-In & Replay Prevention",
    takeaway: "Design Reasoning: Enforces event-scoped Gate Staff assignment (403) and sequential Match Event -> Gate Open -> status==VALID guards before atomic VALID -> USED commit.",
  },
  {
    id: "act6",
    label: "6. Moderation & Payout",
    src: "/present/diagrams/06f-activity-moderation-payout.svg",
    caption: "Fig. 9.6.6: Swimlane Activity Diagram — Abuse Moderation, Account Suspension & Organizer Payout Settlement",
    takeaway: "Design Reasoning: Routes participant abuse flags to Admin suspension + AuditLog while reconciling Organizer PAID TrxID ledgers before releasing BDT payouts.",
  },
];

export const SEQUENCE_SUBTABS = [
  {
    id: "seq1",
    label: "1. Auth & SSO",
    src: "/present/diagrams/07a-seq-user-registration-login.svg",
    caption: "Fig. 9.7.1: Auth & Cross-Domain SSO Sequence Diagram",
    takeaway: "Design Reasoning: Verifies Origin, Sec-Fetch-Site CSRF, and Firebase RS256 JWT before issuing a shared .ayojon.select HttpOnly SSO cookie ([alt] blocks untrusted origins with 403).",
  },
  {
    id: "seq2",
    label: "2. Event Publish",
    src: "/present/diagrams/07b-seq-event-creation.svg",
    caption: "Fig. 9.7.2: Event Creation & Package Publish Sequence Diagram",
    takeaway: "Design Reasoning: Separates private DRAFT creation from public PUBLISHED visibility, requiring verified hosting package payment or 5% commission plus optional DoH CNAME check.",
  },
  {
    id: "seq3",
    label: "3. Ticket & TrxID",
    src: "/present/diagrams/07c-seq-event-browsing-selection.svg",
    caption: "Fig. 9.7.3: Ticket Booking & TrxID Payment Verification Sequence Diagram",
    takeaway: "Design Reasoning: Uses Idempotency-Key + AWAITING_VERIFICATION queue for Bangladesh MFS TrxID proofs, minting SHA-256 QR passes atomically only upon verification.",
  },
  {
    id: "seq4",
    label: "4. QR Gate Scan",
    src: "/present/diagrams/07d-seq-event-booking-registration.svg",
    caption: "Fig. 9.7.4: Atomic QR Gate Check-In Sequence Diagram",
    takeaway: "Design Reasoning: Runs an atomic Firestore transaction checking assigned event_id and transitioning status VALID -> USED in one commit; 2nd+ scans return ALREADY_USED.",
  },
  {
    id: "seq5",
    label: "5. AI to RFQ",
    src: "/present/diagrams/07e-seq-payment-processing.svg",
    caption: "Fig. 9.7.5: Live-DB AI Chat to Venue RFQ & Quotation Sequence Diagram",
    takeaway: "Design Reasoning: Grounds Gemini/Groq/Local synthesis in 60s city-locked inventory so structuredRfq payloads prefill VenueRequest without hallucinated pricing.",
  },
  {
    id: "seq6",
    label: "6. Admin RBAC",
    src: "/present/diagrams/07f-seq-admin-management.svg",
    caption: "Fig. 9.7.6: Admin Role Approval & Moderation Sequence Diagram",
    takeaway: "Design Reasoning: Every role elevation or account suspension verifies ADMIN/SUPER_ADMIN authority and writes an immutable AuditLog entry.",
  },
];

export const UML_TABS = [
  {
    id: "activity",
    label: "Activity (6)",
    src: "/present/diagrams/06-activity-diagram.svg",
    caption: "Fig. 9.6.1: Detailed Swimlane Activity Diagram — Event Publish, Idempotent BDT Checkout, TrxID Verify & Atomic QR Gate",
    takeaway: "Design Reasoning: Six detailed multi-swimlane UML Activity diagrams covering Ticketing/QR Gate, AI-to-RFQ, KYC/CNAME, Discovery & SSO, QR Scanner Guards, and Moderation & Payouts.",
  },
  {
    id: "sequence",
    label: "Sequence (6)",
    src: "/present/diagrams/07a-seq-user-registration-login.svg",
    caption: "Fig. 9.7.1: Auth & Cross-Domain SSO Sequence Diagram",
    takeaway: "Design Reasoning: Six UML 2.5 sequence flows with activation bars and [alt] guard frames covering SSO, Publish, TrxID, QR Scan, AI-to-RFQ, and Admin RBAC.",
  },
  {
    id: "class",
    label: "Class Diagram",
    src: "/present/diagrams/08-class-diagram.svg",
    caption: "Fig. 9.8: UML Class Diagram",
    takeaway: "Design Reasoning: 3-compartment UML 2.5 model of all 12 core entities with visibility (+/-), operations, composition (◆), aggregation (◇), and multiplicities.",
  },
  {
    id: "erd",
    label: "Database ERD",
    src: "/present/diagrams/09-erd.svg",
    caption: "Fig. 9.9: Entity-Relationship Diagram (ERD)",
    takeaway: "Design Reasoning: Physical Crow's Foot schema across 12 collections with PK/FK/UQ constraints and explicit mapping to DFD data stores D1–D6.",
  },
];
