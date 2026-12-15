# Lab Report — Data Flow, AI Pipeline & Quality Assurance

## 1.5.1 DFD Level 0

![Fig. 9.5.1: Data Flow Diagram — Level 0](../diagrams/svg/04-dfd-level-0.svg)

**Design Reasoning:** Establishes a strict context-balanced boundary around Process `0.0` with exactly 6 external entities (`Event Participant`, `Organization Owner`, `Venue & Vendor Partner`, `Gate Staff`, `Platform Admin`, `External Cloud Services`) matching Level 1 1:1.

## 1.5.2 DFD Level 1

![Fig. 9.5.2: Data Flow Diagram — Level 1](../diagrams/svg/05-dfd-level-1.svg)

**Design Reasoning:** Decomposes Process `0.0` into 7 numbered processes (`1.0`–`7.0`) and 6 open-ended Gane-Sarson data stores (`D1`–`D6`), ensuring every data store is accessed only through a numbered process (zero store-to-store shortcuts).

## 1.5.3 AI Pipeline

![Fig. 9.5.3: AI Live-DB RAG & Structured RFQ Pipeline](../diagrams/svg/05b-ai-pipeline.svg)

The `/api/rag-chat` Live-DB AI Assistant follows a 6-stage grounded pipeline:

1. **Input Guard & Off-Topic Filter**: Rejects non-string, blank, >2000-character, or malformed JSON inputs (`HTTP 400`), and blocks prompt-injection, credential, coding, and unrelated off-topic probes (`source: "guardrail"`).
2. **Live Catalog + Cache Merge**: Queries live platform events, ticket tiers, partner venues, and vendor services (`60s` TTL cache).
3. **City-Locked Context Builder**: Extracts city, guests, and budget intent, filtering Top-6 grounded records strictly to the requested city.
4. **Resilient Multi-Model Cascade**: Routes prompts across Google Gemini and Groq Llama-3.3-70B with automatic deterministic live-DB budget synthesis when external keys are unavailable or rate-limited.
5. **Mode-Aware Output Normalizer**: Enforces BDT line-item sums equal to total budget and suppresses unsolicited RFQs in `explorer`/`coach` turns.
6. **1-Click Structured RFQ Handoff**: Emits a validated `budgetBreakdown` + `structuredRfq` payload in `planner` mode for 1-click Organizer RFQ Wizard prefill.

**Design Reasoning:** Grounding prompts in a 60s city-locked catalog cache + deterministic budget synthesizer eliminates hallucinated venues/prices, while Stage 1 regex and schema checks (verified by `TC-52` and `TC-53`) block prompt injection before any LLM call.

## 1.5.4 State Machine Lifecycle

![Fig. 9.5.4: UML State Machine Diagram — Order, One-Way Atomic QR Ticket & RFQ Lifecycles](../diagrams/svg/05c-state-machine-lifecycle.svg)

**Design Reasoning:** Models three safety-critical lifecycles explicitly: (A) asynchronous MFS `TrxID` verification (`PENDING -> AWAITING_VERIFICATION -> PAID` or `FAILED`), (B) an irreversible one-way atomic `VALID -> USED` QR ticket lock that rejects all 2nd+ scans as `ALREADY_USED`, and (C) multi-round `OPEN_RFQ -> QUOTED <-> REVISION_REQUESTED -> ACCEPTED_LOCKED` venue date reservations.

## 1.10 Testing

System quality is verified through **20 structured manual UI/functional test cases**, **7 System Integration Testing (SIT) flows**, and **87 automated Playwright & API pytest checks** (`ayojon_tests/`) across **55 Test Cases** (`TC-01`–`TC-55`).

### 1.10.1 Manual UI Testing

| Artifact | Coverage Scope | Result |
| --- | --- | --- |
| [Manual UI Test Cases (CSV)](../testing/aayojon-manual-ui-test-cases.csv) | 20 structured UI test cases across Participant, Organizer, Gate Staff, Admin, Marketplace/AI, and Presentation modules | Verified |
| [Manual UI Test Execution (CSV)](../testing/aayojon-manual-ui-test-execution.csv) | 20 / 20 executed browser UI & RBAC checks across all role portals & `/present/*` (0 open defects) | 20 / 20 Passed |
| [SIT & Defect Report (CSV)](../testing/aayojon-sit-and-defect-report.csv) | 7 / 7 end-to-end cross-role & presentation integration flows with 3 / 3 resolved defects | 7 / 7 Passed |

### 1.10.2 Automation Testing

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
