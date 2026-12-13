# AYOJON — Software Requirements Specification (SRS)

## Document Overview

This document describes Aayojon.Select, a web platform that helps people discover events and gives event organizers tools to publish events, sell tickets, arrange venues and manage entry. It is written as a project SRS: the goal is to explain what the system does, who uses it, and how its main parts work, without assuming the reader is a developer.

| Item | Description |
| --- | --- |
| Project name | Aayojon (আয়োজন) / Aayojon.Select |
| Main purpose | Event discovery, event microsites, ticketing, venue/vendor requests and event operations |
| Main users | Platform owner, organization owners, judges/gate staff and participants |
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
- 9.6 Activity Diagram
- 9.7 Sequence Diagram
- 9.8 Class Diagram
- 9.9 ERD
- 9.10 Testing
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
| Sponsor marketplace | Sponsors can browse events seeking sponsorship and submit proposals. |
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
| Organization Owner | Create and manage organizations and events, configure event pages, ticket types, packages, staff, RFQs and sponsorship requests. |
| Gate Staff | Work with assigned events, verify tickets and check entry or competition eligibility based on ticket category. |
| Event Participants | Find events, register or buy tickets, access QR passes, use the wallet and report suspicious listings. |
| Venue Owners, Vendors and Sponsors | Supporting users who respond to venue/vendor requests or event sponsorship opportunities. |

## 5. User Profiles

### 5.1 Platform Owner

The platform owner is usually the person or small operations team responsible for keeping the service reliable and trustworthy. They use the admin workspace to verify applications, review reports, manage listings and inspect platform records. They need a clear view of activity and should be able to explain why a moderation decision was made.

### 5.2 Organization Owner

An organization owner may be a university club president, event coordinator or conference organizer. They are comfortable using web forms and online services, but may not have technical knowledge of website hosting. Their main goal is to publish an event, manage registrations, arrange suppliers and understand ticket sales without building a website from scratch.

### 5.3 Gate Staff

Judges and gate staff may be volunteers or event team members using a phone or tablet. They need a simple scanner, clear feedback and access only to the events they are assigned. The process should be quick because it is used during busy entry periods.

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
- Sponsorship proposal workflows.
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

### Block Platform Owner

![Fig. 8.1: Block Diagram — Platform Owner](../diagrams/svg/02a-block-platform-owner.svg)

### Block Organization Owner

![Fig. 8.2: Block Diagram — Organization Owner](../diagrams/svg/02b-block-organization-owner.svg)

### Block gate staff

![Fig. 8.3: Block Diagram — Check-In / Gate Staff](../diagrams/svg/02c-block-checkin-staff.svg)

### Block Participant

![Fig. 8.4: Block Diagram — Event Participant](../diagrams/svg/02d-block-event-participant.svg)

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
| FR-20 | The system shall allow sponsors to submit proposals to eligible events. |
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

Actors: Judge / Gate Staff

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

### 9.5.1 DFD Level 0

![Fig. 9.5.1: Data Flow Diagram — Level 0](../diagrams/svg/04-dfd-level-0.svg)

### 9.5.2 DFD Level 1

![Fig. 9.5.2: Data Flow Diagram — Level 1](../diagrams/svg/05-dfd-level-1.svg)

### 9.6 Activity Diagram

![Fig. 9.6: End-to-End Swimlane Activity Diagram](../diagrams/svg/06-activity-diagram.svg)

### 9.7 Sequence Diagram

![Fig. 1: User Registration & Login Sequence Diagram](../diagrams/png/07a-seq-user-registration-login.png)

![Fig. 2: Event Creation Sequence Diagram](../diagrams/png/07b-seq-event-creation.png)

![Fig. 3: Event Browsing & Selection Sequence Diagram](../diagrams/png/07c-seq-event-browsing-selection.png)

![Fig. 4: Event Booking & Registration Sequence Diagram](../diagrams/png/07d-seq-event-booking-registration.png)

![Fig. 5: Payment Processing Sequence Diagram](../diagrams/png/07e-seq-payment-processing.png)

![Fig. 6: Admin Management Sequence Diagram](../diagrams/png/07f-seq-admin-management.png)

### 9.8 Class Diagram

![Fig. 9.8: UML Class Diagram](../diagrams/png/08-class-diagram.png)

### 9.9 ERD

![Fig. 9.9: Entity-Relationship Diagram (ERD)](../diagrams/svg/09-erd.svg)

### 9.10 Testing

System quality is verified through 20 structured manual UI/functional test cases, 7 System Integration Testing (SIT) flows, and 76 live Playwright & API pytest checks (`ayojon_tests/`).

| Suite / Artifact | Coverage Scope | Verification Result |
| --- | --- | --- |
| [Manual UI Test Cases (CSV)](../testing/aayojon-manual-ui-test-cases.csv) | 20 test cases across Participant, Organizer, Gate, Admin, Marketplace/AI, and Presentation/SRS modules | Verified |
| [Manual UI Test Execution (CSV)](../testing/aayojon-manual-ui-test-execution.csv) | 20 / 20 executed UI & functional runs across all 5 role portals & `/present/*` (0 open defects) | 20 / 20 Passed |
| [SIT & Defect Report (CSV)](../testing/aayojon-sit-and-defect-report.csv) | 7 / 7 end-to-end cross-role & presentation integration flows and 3 / 3 resolved defects | 7 / 7 Passed |
| Automated Pytest + Playwright (`ayojon_tests/`) | 48 TCs & 7 SITs running live against Vite UI + API with 6-sheet Excel & HTML reports | 76 / 76 Passed |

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
#### E. Venue, Vendor and Sponsor users

25. Apply for the relevant account role and complete verification if required.
26. Open the provider or sponsor workspace after approval.
27. Review RFQs or sponsorship opportunities.
28. Submit a quotation or proposal and respond to questions.
29. Follow the request/proposal status in the workspace.
## 10. Security and Deployment

### 10.1 Cross-subdomain SSO

The system uses a server endpoint to verify Firebase ID tokens and issue an HttpOnly cookie for supported subdomains. When a subdomain needs to restore a session, the endpoint validates the cookie and creates a Firebase custom token. The implementation notes describe Secure and SameSite=Lax cookie settings, HMAC verification and RS256 token handling. The source documentation also recommends additional origin and request-site checks as further hardening.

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
