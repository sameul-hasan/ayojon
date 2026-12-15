# 1. Software Requirements Specification (SRS)

## 1.1 Functional Requirements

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

## 1.2 Non-functional Requirements

| ID | Requirement |
| --- | --- |
| NFR-01 Performance | Common browsing and page actions should respond promptly under expected capstone/demo usage. |
| NFR-02 Security | Authentication and permission checks must be applied to protected actions and data. |
| NFR-03 Data privacy | Users should only access information allowed by their role and event/organization scope. |
| NFR-04 Reliability | Ticket capacity and redemption updates must use atomic operations to avoid overselling or duplicate entry. |
| NFR-05 Resilience | The AI assistant should have a fallback when the AI service is unavailable. |
| NFR-06 Usability | The interface should work on mobile and desktop, with clear status messages and accessible contrast. |
| NFR-07 Maintainability | The codebase should use TypeScript and separated modules/adapters to make changes and tests easier. |

## 1.3 Use Case Diagram

![Fig. 9.3: UML Use Case Diagram](../diagrams/svg/03-use-case-diagram.svg)

**Design Reasoning:** Models 5 real Aayojon external actors (`Event Participant`, `Organization Owner`, `Venue / Vendor`, `Gate Staff`, `Platform Admin`) across 12 concrete use cases inside the `<<system>>` boundary, using explicit `<<include>>` (`UC-02 -> UC-08` SSO, `UC-04 -> UC-11` Hosting Package & DNS) and `<<extend>>` (`UC-09 -> UC-02` paid TrxID proof, `UC-06 -> UC-05` 1-click AI-to-RFQ prefill) stereotypes.

## 1.4 Use Case Descriptions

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
