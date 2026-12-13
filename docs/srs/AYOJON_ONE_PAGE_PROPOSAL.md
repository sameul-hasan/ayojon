# Aayojon (আয়োজন) — Project Proposal

**Project Title:** Aayojon: Unified Event Discovery, Ticketing, Vendor RFQ & AI Planning Platform  
**Capstone Team (Section B1):** Sameul Hasan (`232-35-334`) & Jannatul Ferdous Achol (`232-35-587`)  
**Platform Type:** Multi-Tenant Web Application (Bangladesh Event Ecosystem)  
**Documentation & Architecture:** Full SRS, 17 System/UML/DFD Diagrams, and UI/SIT Test Suites  

---

## 1. Problem Statement
Event organization in Bangladesh is fragmented across disconnected spreadsheets, social-media posts, manual mobile-banking screenshots, and ad-hoc vendor negotiations. Organizers lack unified tools for ticket inventory, automated custom-domain branding, verified vendor/venue quoting, and sponsorship matching, while attendees and gate staff struggle with unverified tickets and slow manual entry checks.

## 2. Proposed Solution & Objectives
**Aayojon** unifies the entire event lifecycle into a single role-based platform built for local workflows:
- **Zero-Friction Discovery & Checkout:** Public marketplace with city/category/proximity filtering, promo codes, and local payment routing (bKash, Nagad, Card, SSLCommerz).
- **Fraud-Proof QR Ticketing & Gate Check-In:** Atomic single-use QR pass generation and instant gate validation (`VALID` / `ALREADY_USED` / `INVALID`) to prevent duplicate entry.
- **Organizer Studio & Auto-CNAME Subdomains:** Multi-tenant event creation, ticket-tier management, UTM analytics, payout deposit accounts, and automated custom domain/subdomain verification.
- **Venue/Vendor RFQ & Sponsor Marketplace:** Structured multi-step RFQ builder, vendor quote comparison, deposit account setup, and sponsor proposal matching.
- **Live-DB AI Assistant (All Roles):** City-locked RAG assistant (Gemini with Groq & local fallback) providing real-time venue/event recommendations, itemized budget breakdowns, and one-click RFQ prefill.
- **Admin Governance & Auditability:** Centralized organization KYC approval, payout settlement, dispute moderation, and immutable audit logging.

## 3. Target Stakeholders & Role Access
| Role | Primary Capabilities |
| :--- | :--- |
| **Participant** | Discover events, purchase tickets, manage QR e-Ticket wallet, use AI Event Assistant. |
| **Organization Owner** | Create/publish events, configure custom CNAME domains, manage RFQs, quotes, deposit accounts, sponsors & AI chat. |
| **Check-In / Gate Staff** | Scan participant QR passes or enter tokens manually, monitor live gate attendance, use AI chat. |
| **Venue / Vendor & Sponsor** | Respond to RFQs with quotes & deposit account details, submit sponsor proposals, view sponsored events & AI chat. |
| **Admin** | Full platform governance: approve organizations, settle payouts, moderate listings, inspect audit logs & AI chat. |

## 4. Technology Stack & Architecture
- **Frontend & Routing:** React 19, TypeScript, Vite 6, React Router v7, Tailwind CSS v4, responsive minimal light UI.
- **Backend & Persistence:** Firebase Authentication (email/password + Google Auth + RBAC) and Cloud Firestore with atomic transactions (`runTransaction`), owner-scoped `firestore.rules`, and dual-mode test adapter.
- **AI & External Services:** `/api/rag-chat` live Firestore REST RAG pipeline (Google Gemini + Groq fallback), `/api/sso` RS256 cross-subdomain SSO, Google DNS DoH CNAME verification, and payment verification flows.

## 5. Scope, Deliverables & Verification
- **Deliverables:** Production web application, `firestore.rules` RBAC security rules, full IEEE-style SRS (`AYOJON_SRS.md/pdf/docx`), 17 technical diagrams (Block, Use Case, Architecture, DFD Levels 0–1, Activity, 6 Sequence Diagrams, Class, ERD), 4-week Project Journal, and structured UI/SIT test CSVs.
- **Quality Assurance:** `ayojon_tests/` Pytest + Playwright automation suite (**76/76 live UI & API tests** across `48` TCs & `7` SITs with 6-sheet Excel & HTML reports) plus `20` Manual UI and `7` SIT test cases covering checkout idempotency, QR single-use enforcement, RBAC isolation, `/api/sso` origin guards, and AI fallback reliability.
