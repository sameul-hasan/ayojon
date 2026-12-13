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
      "Highlight the 5 role-isolated portals: Participant, Organization Owner, Gate Staff, Venue/Sponsor, and Admin.",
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
    sectionTag: "STAKEHOLDERS & PORTALS",
    paceLabel: "~55s",
    summary: "Five authenticated portals guarded by 9 roles and 35 declarative permissions.",
    speakerNotes: [
      "Walk through Participant (`/events`, `/wallet`), Organizer (`/organizer`), and Gate Staff (`/scanner`).",
      "Mention Venue/Sponsor (`/provider`, `/sponsor`) and Admin governance (`/admin`).",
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
    sectionTag: "SYSTEM & USE CASE",
    paceLabel: "~60s",
    summary: "Multi-tenant subdomain routing, RS256 `/api/sso`, and UML actor use cases.",
    speakerNotes: [
      "Click either diagram to zoom in on Fig. 9.5 System Architecture or Fig. 9.3 Use Cases.",
      "Explain `/api/sso` cross-subdomain authentication and declarative RBAC rules.",
    ],
  },
  {
    id: "dfd",
    number: "07",
    shortTitle: "Data Flow (DFD 0/1)",
    sectionTag: "DATA FLOW DIAGRAMS",
    paceLabel: "~60s",
    summary: "Layered DFD Level 0 context boundary and Level 1 core platform processes.",
    speakerNotes: [
      "Switch between DFD Level 0 and DFD Level 1 using the interactive tabs.",
      "Trace data movement across Auth, Ticketing, Gate Check-In, Venue RFQ, AI, and Admin stores.",
    ],
  },
  {
    id: "ai-pipeline",
    number: "08",
    shortTitle: "AI RAG Pipeline",
    sectionTag: "LIVE-DB AI PIPELINE",
    paceLabel: "~55s",
    summary: "City-locked live-DB grounding, deterministic fallback, and 1-click AI-to-RFQ handoff.",
    speakerNotes: [
      "Emphasize zero hallucinated prices: `/api/rag-chat` queries live platform inventory first.",
      "Show how a generated budget plan converts directly into a pre-filled Vendor RFQ.",
    ],
  },
  {
    id: "uml-erd",
    number: "09",
    shortTitle: "UML & ERD Models",
    sectionTag: "UML & DATABASE ERD",
    paceLabel: "~55s",
    summary: "Activity flow, 6 Sequence diagrams, Domain Class diagram, and Firestore ERD.",
    speakerNotes: [
      "Switch between Activity, Sequence (6 flows), Class Diagram, and Database ERD.",
      "Click any diagram to inspect full-resolution details.",
    ],
  },
  {
    id: "outcome",
    number: "10",
    shortTitle: "Testing & Live Demo",
    sectionTag: "TESTING & OUTCOME",
    paceLabel: "~60s",
    summary: "Verified with 76 live Playwright/API tests, 20 manual UI cases, and 7 SIT flows.",
    speakerNotes: [
      "Summarize verified quality: 76/76 automated Playwright + API checks, 20/20 manual UI, 7/7 SIT.",
      "Launch directly into the live Marketplace, AI Assistant, or SRS Book for the project show demo.",
    ],
  },
];

export const PROBLEM_CARDS = [
  { icon: Ticket, title: "Counterfeit & Oversold Tickets", detail: "Forwarded screenshots allow fake entry without live seat locks." },
  { icon: CreditCard, title: "Manual MFS Verification", detail: "Teams manually audit bKash/Nagad transaction IDs inside sheets." },
  { icon: QrCode, title: "Slow Gate Bottlenecks", detail: "Paper guest lists stall queues and allow duplicate ticket reuse." },
  { icon: Building2, title: "Opaque Vendor & Sponsor Deals", detail: "Scattered chats obscure itemized venue bids and sponsor ROI." },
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
  { icon: Building2, title: "RFQs & Sponsors", desc: "Structured briefs, quotes & sponsor bids." },
  { icon: Sparkles, title: "Live-DB AI Assistant", desc: "Gemini/Groq RAG with itemized BDT plans." },
];

export const STAKEHOLDERS = [
  {
    role: "Participant",
    icon: Users,
    route: "/events · /wallet",
    desc: "Browses events, pays in BDT, holds QR passes & plans via AI.",
  },
  {
    role: "Organization Owner",
    icon: Layers,
    route: "/organizer",
    desc: "Publishes events, verifies CNAME domains, manages RFQs & payouts.",
  },
  {
    role: "Check-In / Gate Staff",
    icon: ScanLine,
    route: "/scanner",
    desc: "Scans participant QR codes & tracks real-time gate attendance.",
  },
  {
    role: "Venue / Vendor & Sponsor",
    icon: Building2,
    route: "/provider · /sponsor",
    desc: "Sends itemized RFQ quotes, deposit details & sponsor bids.",
  },
  {
    role: "Admin",
    icon: ShieldCheck,
    route: "/admin",
    desc: "Approves org KYC, settles payouts, moderates listings & reviews audit logs.",
  },
];

export const FEASIBILITY_PILLARS = [
  { icon: Cpu, title: "Technical", badge: "Proven Stack", desc: "Modern web frontend, cloud auth, atomic transactions & resilient AI APIs." },
  { icon: ShieldCheck, title: "Operational", badge: "Zero Training", desc: "Familiar MFS checkout, camera QR scanning & 5 isolated role workspaces." },
  { icon: CreditCard, title: "Economic", badge: "Low Cost", desc: "Serverless edge/Firestore scaling with commission-based BDT revenue." },
  { icon: CheckCircle2, title: "Schedule", badge: "Completed", desc: "Delivered end-to-end with SRS, 17 diagrams & 76 automated tests." },
];

export const DFD_TABS = [
  {
    id: "dfd0",
    label: "DFD Level 0",
    src: "/present/diagrams/04-dfd-level-0.svg",
    caption: "Fig. 9.5.1: Data Flow Diagram — Level 0",
    takeaway: "Context overview connecting 5 external stakeholder actors with Aayojon's core platform boundary.",
  },
  {
    id: "dfd1",
    label: "DFD Level 1",
    src: "/present/diagrams/05-dfd-level-1.svg",
    caption: "Fig. 9.5.2: Data Flow Diagram — Level 1",
    takeaway: "Decomposes Auth, Event/Ticket Checkout, Gate Check-In, Venue RFQ, AI Planner, and Admin Audit stores.",
  },
];

export const SEQUENCE_SUBTABS = [
  {
    id: "seq1",
    label: "1. Auth & Login",
    src: "/present/diagrams/07a-seq-user-registration-login.png",
    caption: "Fig. 1: User Registration & Login Sequence Diagram",
    takeaway: "Firebase Auth account creation, Firestore profile provisioning, and role dashboard sign-in.",
  },
  {
    id: "seq2",
    label: "2. Event Creation",
    src: "/present/diagrams/07b-seq-event-creation.png",
    caption: "Fig. 2: Event Creation Sequence Diagram",
    takeaway: "Organizer form validation, Firestore event creation, and admin approval workflow.",
  },
  {
    id: "seq3",
    label: "3. Browsing",
    src: "/present/diagrams/07c-seq-event-browsing-selection.png",
    caption: "Fig. 3: Event Browsing & Selection Sequence Diagram",
    takeaway: "Published event listing retrieval, keyword search filtering, and event detail inspection.",
  },
  {
    id: "seq4",
    label: "4. Booking",
    src: "/present/diagrams/07d-seq-event-booking-registration.png",
    caption: "Fig. 4: Event Booking & Registration Sequence Diagram",
    takeaway: "Auth verification, ticket availability check, and booking confirmation persistence.",
  },
  {
    id: "seq5",
    label: "5. Payment",
    src: "/present/diagrams/07e-seq-payment-processing.png",
    caption: "Fig. 5: Payment Processing Sequence Diagram",
    takeaway: "Payment provider initiation, status persistence, and QR ticket generation upon verification.",
  },
  {
    id: "seq6",
    label: "6. Admin",
    src: "/present/diagrams/07f-seq-admin-management.png",
    caption: "Fig. 6: Admin Management Sequence Diagram",
    takeaway: "Admin verification, user/event record inspection, and event approval/rejection updates.",
  },
];

export const UML_TABS = [
  {
    id: "activity",
    label: "Activity",
    src: "/present/diagrams/06-activity-diagram.svg",
    caption: "Fig. 9.6: Activity Diagram",
    takeaway: "End-to-end decision flow spanning discovery, MFS verification, QR gate scan, and RFQ settlement.",
  },
  {
    id: "sequence",
    label: "Sequence (6)",
    src: "/present/diagrams/07a-seq-user-registration-login.png",
    caption: "Fig. 1: User Registration & Login Sequence Diagram",
    takeaway: "Six core sequence diagrams covering Registration/Login, Event Creation, Browsing, Booking, Payment, and Admin.",
  },
  {
    id: "class",
    label: "Class Diagram",
    src: "/present/diagrams/08-class-diagram.png",
    caption: "Fig. 9.8: UML Class Diagram",
    takeaway: "Domain entities covering `Profile`, `Organization`, `Event`, `TicketType`, `Order`, `Ticket`, `CheckInRecord`, `VenueRequest`, `Quotation`, and `AuditLog`.",
  },
  {
    id: "erd",
    label: "Database ERD",
    src: "/present/diagrams/09-erd.svg",
    caption: "Fig. 9.9: Entity-Relationship Diagram (ERD)",
    takeaway: "Relational cardinality and foreign-key bindings across multi-tenant Firestore collections.",
  },
];
