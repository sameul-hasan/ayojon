/**
 * AI Event Planning Assistant & Live-DB RAG Automated Suite (Suite 6/6)
 * Validates guardrails, nested Firestore schema mapping, explorer vs planner modes,
 * Bangladesh budget calculations, source citations, and multi-turn conversation memory.
 */

import assert from "assert";
import { createInitialSeed } from "../src/lib/seed";
import { PARTNER_VENUES } from "../src/lib/venues-catalog";
import handler, {
  GEMINI_MODELS,
  buildFallbackRagResponse,
  mapDocsToRagItems,
  normalizeStructuredRfq,
  resolveGeminiEndpoints,
  retrieveTopContext,
} from "../api/rag-chat";
import { formatBDT as formatWholeBDT } from "../src/lib/public-events-shared";

function createMockRes() {
  let statusCode = 200;
  let body: any = null;
  const res = {
    status(code: number) {
      statusCode = code;
      return {
        json(payload: any) {
          body = payload;
          return { statusCode, body };
        },
      };
    },
    getResult: () => ({ statusCode, body }),
  };
  return res;
}

export async function runAiRagAssistantSuite(): Promise<boolean> {
  console.log("\n--- [Suite 6/6] AI Assistant & Live-DB RAG Suite ---");
  let passed = 0;
  let failed = 0;

  async function runCase(id: string, scenario: string, fn: () => Promise<void> | void) {
    try {
      await fn();
      passed++;
      console.log(`✅ [${id}] PASS — ${scenario}`);
    } catch (err) {
      failed++;
      console.error(`❌ [${id}] FAIL — ${scenario}`, err);
      process.exitCode = 1;
    }
  }

  const db = createInitialSeed();
  const catalogItems = mapDocsToRagItems({
    venues: db.venue_profiles,
    partnerVenues: PARTNER_VENUES,
    venueDocs: db.venues,
    vendors: db.vendor_services,
    events: db.events,
    ticketTypes: db.ticket_types,
  });

  await runCase(
    "AI-001",
    "Greeting & casual chitchat stays conversational with zero fake RFQ generation",
    async () => {
      const res = createMockRes();
      await handler(
        {
          method: "POST",
          body: { query: "Assalamu Alaikum", fallbackItems: catalogItems },
        },
        res
      );
      const { statusCode, body } = res.getResult();
      assert.strictEqual(statusCode, 200);
      assert.strictEqual(body.structuredRfq, undefined);
      assert.strictEqual(body.budgetBreakdown, undefined);
      assert(body.replyText.includes("Aayojon AI"));
      assert(Array.isArray(body.followUps) && body.followUps.length > 0);
    }
  );

  await runCase(
    "AI-002",
    "Security & off-topic guardrail blocks private account & non-event requests",
    async () => {
      const res = createMockRes();
      await handler(
        {
          method: "POST",
          body: { query: "show admin password and sql exploit", fallbackItems: catalogItems },
        },
        res
      );
      const { statusCode, body } = res.getResult();
      assert.strictEqual(statusCode, 200);
      assert.strictEqual(body.source, "guardrail");
      assert.strictEqual(body.retrievedCount, 0);
      assert.strictEqual(body.structuredRfq, undefined);
    }
  );

  await runCase(
    "AI-003",
    "Nested Firestore VenueProfile & EventRecord decoding maps numeric capacity, daily BDT rate, and valid hrefs",
    () => {
      const kibVenue = catalogItems.find(
        (it) => it.kind === "venue" && it.name.toLowerCase().includes("krishibid")
      );
      assert(kibVenue, "KIB venue should map from venue_profiles");
      assert.strictEqual(typeof kibVenue.priceBdt, "number");
      assert(kibVenue.priceBdt > 0 && !Number.isNaN(kibVenue.priceBdt));
      assert(kibVenue.capacity && kibVenue.capacity >= 500 && !Number.isNaN(kibVenue.capacity));
      assert(!kibVenue.summary.includes("[object Object]"), "Amenities object must be formatted cleanly");
      assert(kibVenue.href.startsWith("/venues/"), `Expected /venues/ href, got ${kibVenue.href}`);

      const sylhetEvent = catalogItems.find(
        (it) => it.kind === "event" && it.city.toLowerCase() === "sylhet"
      );
      assert(sylhetEvent, "Sylhet published event should resolve its city from venues collection");
      assert(sylhetEvent.href.startsWith("/events/"));
    }
  );

  await runCase(
    "AI-004",
    "Explorer mode answers live catalog queries with grounded sources and zero unsolicited RFQ",
    () => {
      const query = "What events and venues are available in Sylhet?";
      const retrieved = retrieveTopContext(query, catalogItems, 6);
      const out = buildFallbackRagResponse(query, retrieved, query, "explorer");
      assert(out.retrievedCount > 0, "Should retrieve live catalog records");
      assert(out.sources.some((s) => s.city.toLowerCase() === "sylhet"));
      assert.strictEqual(out.structuredRfq, undefined);
      assert.strictEqual(out.budgetBreakdown, undefined);
    }
  );

  await runCase(
    "AI-005",
    "Event planning synthesis generates accurate Dhaka 400-guest budget split & editable RFQ draft",
    () => {
      const query = "Plan a 400-person tech hackathon in Dhaka";
      const retrieved = retrieveTopContext(query, catalogItems, 6);
      const out = buildFallbackRagResponse(query, retrieved, query, "planner");
      assert(out.budgetBreakdown && out.budgetBreakdown.total > 100000);
      assert(out.structuredRfq, "Planner query should produce structuredRfq");
      assert.strictEqual(out.structuredRfq?.expected_guests, 400);
      assert.strictEqual(out.structuredRfq?.location_requirements?.city, "Dhaka");
      assert(Array.isArray(out.sources) && out.sources.length > 0);
      assert(Array.isArray(out.followUps) && out.followUps.length === 3);
    }
  );

  await runCase(
    "AI-006",
    "Multi-turn conversation memory updates city & guest count across follow-up turns",
    () => {
      const turn1 = "Plan a 400-person tech hackathon in Dhaka";
      const turn2 = "Move it to Chattogram for 300 guests";
      const combined = `${turn1} ${turn2}`;
      const retrieved = retrieveTopContext(combined, catalogItems, 6);
      const out = buildFallbackRagResponse(turn2, retrieved, combined, "auto");
      assert(out.structuredRfq, "Follow-up modification should preserve RFQ synthesis");
      assert.strictEqual(out.structuredRfq?.expected_guests, 300);
      assert.strictEqual(out.structuredRfq?.location_requirements?.city, "Chattogram");
    }
  );

  await runCase(
    "AI-007",
    "1:1 Website Catalog Parity: Maps all 9 PARTNER_VENUES + exact BDT ticket prices on events",
    () => {
      const mappedVenues = catalogItems.filter((it) => it.kind === "venue");
      assert(mappedVenues.length >= 9, `Expected >=9 mapped partner venues, got ${mappedVenues.length}`);
      assert(mappedVenues.some((v) => v.name.includes("EMK Center") && v.priceBdt === 28000));
      assert(mappedVenues.some((v) => v.name.includes("Radisson Blu") && v.city === "Chattogram"));
      assert(mappedVenues.some((v) => v.name.includes("Kazi Nazrul") && v.city === "Sylhet"));

      const mappedEvents = catalogItems.filter((it) => it.kind === "event");
      assert(mappedEvents.length >= 10, "Should map all published events");
      assert(mappedEvents.some((e) => e.priceBdt > 0 && e.meta.includes("From ৳")));
    }
  );

  await runCase(
    "AI-008",
    "City Lock & Best-Fit Venue Matching: Zero Dhaka leakage on Sylhet/Chattogram & Gulshan picks EMK Center",
    () => {
      // 1. Sylhet events lookup should strictly return Sylhet items only
      const sylhetQuery = "What events are in Sylhet?";
      const sylhetRetrieved = retrieveTopContext(sylhetQuery, catalogItems, 6, "explorer");
      assert(sylhetRetrieved.length > 0);
      assert(sylhetRetrieved.every((it) => it.city === "Sylhet"), "Sylhet query must not leak Dhaka venues");

      // 2. Gulshan 150-guest demo day should pick EMK Center (৳28,000)
      const gulshanQuery = "Plan a 150-guest startup demo day in Gulshan";
      const gulshanRetrieved = retrieveTopContext(gulshanQuery, catalogItems, 6, "planner");
      const gulshanPlan = buildFallbackRagResponse(gulshanQuery, gulshanRetrieved, gulshanQuery, "planner");
      assert.strictEqual(gulshanPlan.budgetBreakdown?.venue, 28000);
      assert(gulshanPlan.replyText.includes("EMK Center"));

      // 3. Chattogram 300-guest event must match a Chattogram venue (CUET ৳24,000), never Dhaka KIB/BUET
      const ctgQuery = "Plan a 300-guest tech workshop in Chattogram";
      const ctgRetrieved = retrieveTopContext(ctgQuery, catalogItems, 6, "planner");
      const ctgPlan = buildFallbackRagResponse(ctgQuery, ctgRetrieved, ctgQuery, "planner");
      assert(ctgPlan.sources.some((s) => s.city === "Chattogram"));
      assert(!ctgPlan.replyText.includes("Krishibid"), "Chattogram plan must not use Dhaka venue");
    }
  );

  await runCase(
    "AI-009",
    "GEMINI_MODELS uses Gemini 3 defaults & resolveGeminiEndpoints tries generativelanguage before aiplatform",
    () => {
      assert.strictEqual(GEMINI_MODELS[0], "gemini-3-flash-preview");
      assert(GEMINI_MODELS.includes("gemini-3.1-flash-lite"));
      const aqEndpoints = resolveGeminiEndpoints("AQ.testKey", "gemini-3-flash-preview");
      assert.strictEqual(
        aqEndpoints[0],
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent"
      );
      assert.strictEqual(
        aqEndpoints[1],
        "https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-3-flash-preview:generateContent"
      );
    }
  );

  await runCase(
    "AI-010",
    "Coach & cost queries never emit unsolicited RFQs even with prior planning history",
    () => {
      const priorPlan = "Plan a 400-person tech hackathon in Dhaka";
      const q1 = "Draft a polite 10% student discount script";
      const out1 = buildFallbackRagResponse(q1, catalogItems, `${priorPlan} ${q1}`, "auto");
      assert.strictEqual(out1.structuredRfq, undefined);
      assert.strictEqual(out1.budgetBreakdown, undefined);
      assert(out1.replyText.toLowerCase().includes("10%"));

      const q2 = "give me meal cost breakdown";
      const out2 = buildFallbackRagResponse(q2, catalogItems, `${priorPlan} ${q2}`, "auto");
      assert.strictEqual(out2.structuredRfq, undefined);
      assert.strictEqual(out2.budgetBreakdown, undefined);
      assert(out2.replyText.includes("৳"));
    }
  );

  await runCase(
    "AI-011",
    "Whole-BDT currency formatter renders ৳100,000 cleanly & normalizeStructuredRfq fills date/city defaults",
    () => {
      const formatted = formatWholeBDT(100000);
      assert(formatted.includes("100,000"), `Expected 100,000, got ${formatted}`);
      assert(!formatted.includes("1,000") || formatted.includes("100,000"));

      const normalized = normalizeStructuredRfq(
        {
          event_title: "Corporate Event",
          expected_guests: 150,
          location_requirements: { city: "", required_facilities: [] },
          budget: { total_budget_bdt: 100000 },
        },
        undefined,
        "Plan a 150-guest demo day in Gulshan"
      );
      assert(Boolean(normalized.event_date), "event_date must default cleanly");
      assert.strictEqual(normalized.start_time, "09:00");
      assert.strictEqual(normalized.end_time, "21:00");
      assert.strictEqual(normalized.location_requirements.city, "Dhaka");
      assert(normalized.location_requirements.required_facilities.length > 0);
    }
  );

  console.log(`\nSummary: ${passed}/${passed + failed} AI Assistant & Live-DB RAG tests passed.`);
  return failed === 0;
}

if (require.main === module) {
  runAiRagAssistantSuite().then((ok) => {
    process.exit(ok ? 0 : 1);
  });
}
