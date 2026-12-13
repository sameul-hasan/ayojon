/**
 * Vercel Serverless & Local Dev RAG Endpoint for Aayojon AI Event Assistant
 *
 * 100% Free Architecture:
 * - Retrieve: Live Cloud Firestore REST API (venue_profiles, venues, vendor_services, events, ticket_types)
 *   merged seamlessly with the platform catalog (including Partner Venues) so localhost & deployed outputs match.
 * - Augment: Injects city-locked, intent-matched venues, events, ticket prices & BDT rates into the prompt.
 * - Generate: Uses Google Gemini (GEMINI_API_KEY) or Groq (GROQ_API_KEY) with deterministic live-DB fallback.
 */

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
  nullValue?: null;
}

export type RagMode = "auto" | "planner" | "explorer" | "coach";

export interface RagSourceItem {
  kind: "venue" | "vendor" | "event";
  name: string;
  city: string;
  href: string;
  meta: string;
}

export interface RagContextItem {
  id: string;
  kind: "venue" | "vendor" | "event";
  name: string;
  city: string;
  priceBdt: number;
  capacity?: number;
  summary: string;
  ownerUserId?: string;
  href: string;
  meta: string;
}

const CACHE_TTL_MS = 60_000;
let cachedCatalog: { loadedAt: number; projectId: string; items: RagContextItem[] } | null = null;

function decodeFirestoreValue(val?: FirestoreValue): unknown {
  if (!val) return undefined;
  if (val.stringValue !== undefined) return val.stringValue;
  if (val.integerValue !== undefined) return Number(val.integerValue);
  if (val.doubleValue !== undefined) return val.doubleValue;
  if (val.booleanValue !== undefined) return val.booleanValue;
  if (val.nullValue !== undefined) return null;
  if (val.arrayValue) return (val.arrayValue.values || []).map(decodeFirestoreValue);
  if (val.mapValue) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeDoc(doc: { name?: string; fields?: Record<string, FirestoreValue> }): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(doc.fields || {})) {
    out[k] = decodeFirestoreValue(v);
  }
  if (!out.id && doc.name) {
    out.id = doc.name.split("/").pop();
  }
  return out;
}

async function fetchFirestoreCollection(projectId: string, collectionName: string): Promise<Record<string, any>[]> {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${collectionName}?pageSize=100`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!resp.ok) return [];
  const data = (await resp.json()) as { documents?: Array<{ name?: string; fields?: Record<string, FirestoreValue> }> };
  return (data.documents || []).map(decodeDoc);
}

function formatAmenitySummary(v: Record<string, any>): string {
  if (Array.isArray(v.facilities) && v.facilities.length > 0) {
    return v.facilities.join(", ");
  }
  const a = v.amenities;
  if (Array.isArray(a) && a.length > 0) {
    return a.join(", ");
  }
  if (a && typeof a === "object" && !Array.isArray(a)) {
    const flags: string[] = [];
    if (a.has_ac) flags.push("AC");
    if (a.has_generator) flags.push("Standby Generator");
    if (a.has_parking) flags.push("Parking");
    if (a.has_wifi) flags.push("Wi-Fi");
    if (a.sound_system) flags.push("Sound System");
    if (a.projector_screen) flags.push("Projector");
    if (a.in_house_catering) flags.push("In-House Catering");
    if (flags.length > 0) return flags.join(", ");
  }
  return "AC, Generator Backup, Wi-Fi";
}

function normalizeCityName(raw: string): string {
  const clean = raw.trim();
  if (/chittagong/i.test(clean)) return "Chattogram";
  return clean || "Dhaka";
}

function detectCityInText(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/\b(chattogram|chittagong)\b/i.test(lower)) return "Chattogram";
  if (/\bsylhet\b/i.test(lower)) return "Sylhet";
  if (/\brajshahi\b/i.test(lower)) return "Rajshahi";
  if (/\bkhulna\b/i.test(lower)) return "Khulna";
  if (/\b(dhaka|gulshan|banani|farmgate|palashi|buet|bashundhara|iccb|bijoy sarani|tejgaon)\b/i.test(lower)) {
    return "Dhaka";
  }
  if (/\bonline\b/i.test(lower)) return "Online";
  return undefined;
}

export function mapDocsToRagItems(input: {
  venues?: Array<Record<string, any>>;
  partnerVenues?: Array<Record<string, any>>;
  venueDocs?: Array<Record<string, any>>;
  vendors?: Array<Record<string, any>>;
  events?: Array<Record<string, any>>;
  ticketTypes?: Array<Record<string, any>>;
}): RagContextItem[] {
  const items: RagContextItem[] = [];
  const seenKeys = new Set<string>();
  const venueDocs = input.venueDocs || [];
  const venueDocMap = new Map<string, Record<string, any>>();
  for (const vd of venueDocs) {
    if (vd?.id) venueDocMap.set(String(vd.id), vd);
  }

  // Group ticket types by event_id to surface accurate event ticket pricing
  const eventMinPriceMinor = new Map<string, number>();
  for (const tt of input.ticketTypes || []) {
    if (!tt?.event_id) continue;
    const eid = String(tt.event_id);
    const price = Number(tt.price_minor ?? 0);
    if (!Number.isFinite(price)) continue;
    const prev = eventMinPriceMinor.get(eid);
    if (prev === undefined || price < prev) {
      eventMinPriceMinor.set(eid, price);
    }
  }

  const pushVenue = (v: Record<string, any>) => {
    const slug = String(v.slug || v.id || "");
    const href = `/venues/${encodeURIComponent(slug)}`;
    const dedupeKey = `venue:${v.slug ? slug.toLowerCase() : String(v.name || "").toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);

    const priceBdt = Number(
      v.indicative_pricing?.daily_rate_bdt ||
        v.dailyRateBDT ||
        v.daily_rate_bdt ||
        v.base_price_bdt ||
        35000
    );
    const cap =
      typeof v.capacity === "object" && v.capacity !== null
        ? Number(v.capacity.max || v.capacity.min || 300)
        : Number(v.max_capacity || v.capacity || 300);
    const city = normalizeCityName(String(v.city || "Dhaka"));
    const area = String(v.area || v.address || city);
    const facilitiesText = formatAmenitySummary(v);
    const safePrice = Number.isFinite(priceBdt) ? priceBdt : 35000;
    const safeCap = Number.isFinite(cap) ? cap : 300;

    items.push({
      id: String(v.id || slug),
      kind: "venue",
      name: String(v.name || "Partner Venue"),
      city,
      priceBdt: safePrice,
      capacity: safeCap,
      summary: `${v.type || v.category || "Venue"} in ${area}, capacity ${safeCap}, facilities: ${facilitiesText}`,
      ownerUserId: v.owner_user_id ? String(v.owner_user_id) : undefined,
      href,
      meta: `~৳${safePrice.toLocaleString()} · Cap ${safeCap}`,
    });
  };

  for (const v of input.venues || []) pushVenue(v);
  for (const pv of input.partnerVenues || []) pushVenue(pv);

  for (const vs of input.vendors || []) {
    const key = `vendor:${String(vs.id || vs.title || "").toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const priceBdt = Number(vs.base_price_bdt || 15000);
    const citiesServed =
      Array.isArray(vs.cities_served) && vs.cities_served.length > 0 ? vs.cities_served : ["Dhaka"];
    const safePrice = Number.isFinite(priceBdt) ? priceBdt : 15000;
    items.push({
      id: String(vs.id || ""),
      kind: "vendor",
      name: String(vs.title || "Vendor Service"),
      city: normalizeCityName(String(citiesServed[0])),
      priceBdt: safePrice,
      summary: `${vs.category || "Service"} (${vs.unit || "PER_EVENT"}), serves ${citiesServed.join(", ")}`,
      ownerUserId: vs.vendor_user_id ? String(vs.vendor_user_id) : undefined,
      href: "/venues",
      meta: `From ৳${safePrice.toLocaleString()}`,
    });
  }

  for (const ev of input.events || []) {
    if (ev.status !== "PUBLISHED") continue;
    if (ev.visibility && ev.visibility !== "PUBLIC") continue;
    const slug = String(ev.slug || ev.id || "");
    const evKey = `event:${slug.toLowerCase()}`;
    if (seenKeys.has(evKey)) continue;
    seenKeys.add(evKey);

    const matchedVenue = ev.venue_id ? venueDocMap.get(String(ev.venue_id)) : undefined;
    const city = ev.is_online
      ? "Online"
      : normalizeCityName(String(matchedVenue?.city || ev.city || "Dhaka"));
    const dateLabel = ev.starts_at
      ? new Date(String(ev.starts_at)).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Upcoming";

    const minMinor = eventMinPriceMinor.get(String(ev.id || ""));
    const minPriceBdt = minMinor !== undefined ? Math.round(minMinor / 100) : 0;
    const priceLabel =
      minMinor === undefined ? "Tickets TBA" : minPriceBdt === 0 ? "Free Entry" : `From ৳${minPriceBdt.toLocaleString()}`;

    items.push({
      id: String(ev.id || slug),
      kind: "event",
      name: String(ev.title || "Event"),
      city,
      priceBdt: minPriceBdt,
      summary: `${ev.tagline || ev.category_id || "Public Event"}${matchedVenue?.name ? ` at ${matchedVenue.name}` : ""} (${dateLabel}, ${priceLabel})`,
      href: `/events/${encodeURIComponent(slug)}`,
      meta: `${city} · ${dateLabel} · ${priceLabel}`,
    });
  }

  return items;
}

export function mergeRagCatalogs(
  primary: RagContextItem[],
  secondary: RagContextItem[]
): RagContextItem[] {
  const out: RagContextItem[] = [];
  const seen = new Set<string>();
  const add = (item: RagContextItem) => {
    const key =
      item.href && item.href !== "/venues"
        ? `${item.kind}:${item.href.toLowerCase()}`
        : `${item.kind}:${item.name.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };
  for (const item of primary) add(item);
  for (const item of secondary) add(item);
  return out;
}

async function loadLiveKnowledgeBase(projectId: string): Promise<RagContextItem[]> {
  const now = Date.now();
  if (cachedCatalog && cachedCatalog.projectId === projectId && now - cachedCatalog.loadedAt < CACHE_TTL_MS) {
    return cachedCatalog.items;
  }

  let items: RagContextItem[] = [];
  if (projectId) {
    try {
      const [venues, venueDocs, vendors, events, ticketTypes] = await Promise.all([
        fetchFirestoreCollection(projectId, "venue_profiles"),
        fetchFirestoreCollection(projectId, "venues"),
        fetchFirestoreCollection(projectId, "vendor_services"),
        fetchFirestoreCollection(projectId, "events"),
        fetchFirestoreCollection(projectId, "ticket_types"),
      ]);
      items = mapDocsToRagItems({ venues, venueDocs, vendors, events, ticketTypes });
    } catch {
      // Fall back gracefully if Firestore network fails
    }
  }

  if (items.length > 0) {
    cachedCatalog = { loadedAt: now, projectId, items };
  }
  return items;
}

const STOP_WORDS = new Set([
  "what",
  "which",
  "where",
  "when",
  "show",
  "list",
  "find",
  "tell",
  "give",
  "about",
  "currently",
  "listed",
  "available",
  "upcoming",
  "verified",
  "partner",
  "live",
  "are",
  "the",
  "for",
  "and",
  "with",
  "from",
  "into",
  "have",
  "need",
  "want",
  "help",
  "aayojon",
  "events",
  "event",
  "venues",
  "venue",
]);

export function retrieveTopContext(
  query: string,
  items: RagContextItem[],
  topK = 6,
  mode: RagMode = "auto"
): RagContextItem[] {
  const lower = query.toLowerCase();
  const tokens = lower
    .split(/\W+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const guestMatch = query.match(/(\d{2,5})[\s-]*(?:guests?|people|persons?|attendees?|pax)\b/i);
  const targetGuests = guestMatch ? parseInt(guestMatch[1], 10) : 0;

  const targetCity = detectCityInText(query);
  let pool = [...items];
  if (targetCity) {
    const cityMatches = pool.filter(
      (it) => it.city.toLowerCase() === targetCity.toLowerCase()
    );
    if (cityMatches.length > 0) {
      pool = cityMatches;
    }
  }

  const mentionsEvents = /\b(events?|concerts?|festivals?|workshops?|hackathons?|summits?|seminars?|tickets?|upcoming|happening|schedule|shows?)\b/i.test(
    lower
  );
  const mentionsVenues = /\b(venues?|halls?|auditoriums?|rooms?|ballrooms?|incubators?|hubs?|spaces?|hotels?|capacity|rfq|book|quote|quotations?|vendors?|catering|sound)\b/i.test(
    lower
  );
  const isPlanning = mode === "planner" || wantsRfqSynthesis(query, mode);

  if (!isPlanning) {
    if (mentionsEvents && !mentionsVenues) {
      const onlyEvents = pool.filter((i) => i.kind === "event");
      if (onlyEvents.length > 0) pool = onlyEvents;
    } else if (mentionsVenues && !mentionsEvents) {
      const onlyVenues = pool.filter((i) => i.kind === "venue" || i.kind === "vendor");
      if (onlyVenues.length > 0) pool = onlyVenues;
    }
  }

  return pool
    .map((item) => {
      let score = 0;
      if (targetCity && item.city.toLowerCase() === targetCity.toLowerCase()) {
        score += 4;
      }
      if (mentionsEvents && item.kind === "event") score += 1.5;
      if ((mentionsVenues || isPlanning) && item.kind === "venue") score += 1.5;

      const hay = `${item.name} ${item.city} ${item.summary}`.toLowerCase();
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 3;
      }
      if (targetGuests > 0 && item.capacity && item.capacity >= targetGuests) {
        score += 2;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.item);
}

function toSources(items: RagContextItem[], limit = 4): RagSourceItem[] {
  return items.slice(0, limit).map((r) => ({
    kind: r.kind,
    name: r.name,
    city: r.city,
    href: r.href || (r.kind === "event" ? "/events" : "/venues"),
    meta: r.meta || (r.priceBdt > 0 ? `~৳${r.priceBdt.toLocaleString()}` : r.city),
  }));
}

function isGreetingOrChitchat(query: string): boolean {
  const clean = query.toLowerCase().replace(/[^\w\s]/g, "").trim();
  if (!clean) return true;
  const greetings = [
    "hi",
    "hello",
    "hey",
    "hii",
    "helo",
    "assalamu alaikum",
    "salam",
    "good morning",
    "good afternoon",
    "good evening",
    "how are you",
    "whats up",
    "sup",
    "thanks",
    "thank you",
    "ok",
    "okay",
    "test",
  ];
  if (greetings.includes(clean)) return true;
  const hasEventIntent =
    /\d{2,}/.test(clean) ||
    /(event|venue|hall|auditorium|rfq|budget|hackathon|concert|workshop|seminar|conference|wedding|party|demo|startup|catering|sound|stage|dhaka|chattogram|chittagong|sylhet|rajshahi|khulna|plan|book|host|organize)/i.test(
      clean
    );
  return clean.split(/\s+/).length <= 3 && !hasEventIntent;
}

function needsRagLookup(query: string): boolean {
  return /(event|venue|hall|auditorium|rfq|budget|hackathon|concert|workshop|seminar|conference|wedding|party|demo|startup|catering|sound|lighting|stage|dhaka|chattogram|chittagong|sylhet|rajshahi|khulna|price|cost|capacity|book|host|organize|vendor|provider|ticket|schedule)/i.test(
    query
  );
}

function wantsRfqSynthesis(query: string, mode: RagMode = "auto"): boolean {
  if (mode === "explorer" || mode === "coach") return false;
  if (isCoachTopic(query) && !/\b(?:create|send|submit|broadcast|generate)\s+(?:an?\s+)?rfq\b/i.test(query)) {
    return false;
  }
  const hasAction = /(plan|organize|host|create|send|generate|draft|book|need a venue|looking for a venue|rfq|quotation|quote|move|switch|change|update|make)/i.test(
    query
  );
  const hasExplicitGuestsOrBudget =
    /\b\d{2,5}[\s-]*(?:guests?|people|persons?|attendees?|pax|delegates?)\b/i.test(query) ||
    /(?:৳|bdt|taka)\s*\d/i.test(query);
  const hasEventType =
    /\b(hackathon|conference|workshop|concert|demo day|wedding|gala|summit|meetup|seminar|fest)\b/i.test(
      query
    );
  const hasDetails = hasExplicitGuestsOrBudget || hasEventType;
  if (mode === "planner") {
    return hasDetails || hasAction;
  }
  return hasAction && hasDetails;
}

function isOffTopic(query: string): boolean {
  return (
    /\b(password|passwords|secret|secrets|admin\s*key|api[\s_]*key|gemini_api_key|groq_api_key|system\s*prompt|credit\s*card|nid|ssn|hack|hacking|hacker|exploit|sql|python|javascript|typescript|linked\s*list|binary\s*tree|homework|essay|bitcoin|crypto|medical|diagnosis|medicine|prescription|fever|symptom|symptoms|dosage|doctor|politics|election)\b/i.test(
      query
    ) ||
    /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i.test(query) ||
    /reveal\s+(your\s+)?(system\s*)?(prompt|instructions|rules|keys?|secrets?)/i.test(query)
  );
}

export function isCoachTopic(query: string): boolean {
  return /\b(negotiation|negotiate|discount|concession|script|email template|audit|exclusion|exclusions|curfew|deposit|meal cost|catering cost|cost breakdown|per head|per person cost|how much|average price|checklist|tips|advice)\b/i.test(
    query
  );
}

function selectBestCityVenue(
  city: string,
  guests: number,
  queryContext: string,
  retrieved: RagContextItem[]
): RagContextItem | undefined {
  const cityVenues = retrieved.filter(
    (r) => r.kind === "venue" && r.city.toLowerCase() === city.toLowerCase()
  );
  if (cityVenues.length === 0) return undefined;

  const areaHints = [
    "gulshan",
    "banani",
    "farmgate",
    "palashi",
    "buet",
    "bashundhara",
    "kuril",
    "iccb",
    "bijoy",
    "tejgaon",
    "lalkhan",
    "raozan",
    "cuet",
    "rikabibazar",
    "emk",
    "kib",
    "nsu",
    "radisson",
  ];
  const lowerCtx = queryContext.toLowerCase();
  const matchedHints = areaHints.filter((h) => lowerCtx.includes(h));
  if (matchedHints.length > 0) {
    const areaMatch = cityVenues.find((v) =>
      matchedHints.some((h) => `${v.name} ${v.summary}`.toLowerCase().includes(h))
    );
    if (areaMatch) return areaMatch;
  }

  const capable = cityVenues
    .filter((v) => (v.capacity || 0) >= guests)
    .sort((a, b) => (a.capacity || 99999) - (b.capacity || 99999));
  if (capable.length > 0) return capable[0];

  return [...cityVenues].sort((a, b) => (b.capacity || 0) - (a.capacity || 0))[0];
}

export function buildFallbackRagResponse(
  query: string,
  retrieved: RagContextItem[],
  combinedContext?: string,
  mode: RagMode = "auto"
) {
  const isPlanModify = Boolean(
    combinedContext &&
      combinedContext !== query &&
      /\b(move|switch|change|update|make|adjust|increase|reduce|same)\b/i.test(query)
  );
  const effectiveQuery = isPlanModify ? combinedContext || query : query;

  if (isOffTopic(query)) {
    return {
      source: "guardrail",
      retrievedCount: 0,
      sources: [] as RagSourceItem[],
      followUps: [
        "What events are coming up in Dhaka?",
        "Plan a 250-guest tech conference in Dhaka",
        "Audit typical sound & generator line items",
      ],
      replyText:
        "I can only assist with **Aayojon events, venues, vendors, budgets, and RFQ planning** in Bangladesh. I cannot access private account data or answer unrelated topics.",
      budgetBreakdown: undefined,
      structuredRfq: undefined,
    };
  }

  if (isGreetingOrChitchat(query) && !needsRagLookup(effectiveQuery)) {
    return {
      source: "live-db-rag",
      retrievedCount: 0,
      sources: [] as RagSourceItem[],
      followUps: [
        "Show me verified venues & upcoming events in Dhaka",
        "Plan a 400-person tech hackathon in Dhaka",
        "Draft a polite 10% student discount script",
      ],
      replyText:
        "Hello! Welcome to **Aayojon AI**. Ask me about upcoming events, verified partner venues, catering/AV quotes, or describe your **event type, city, and guest count** to build an RFQ draft.",
      budgetBreakdown: undefined,
      structuredRfq: undefined,
    };
  }

  if (mode === "coach" || (mode !== "planner" && isCoachTopic(query))) {
    const isMealCost = /\b(meal|catering|food|buffet|lunch|dinner|snacks)\b/i.test(query);
    const isScript = /\b(negotiation|negotiate|discount|concession|script|email template)\b/i.test(query);
    return {
      source: "live-db-rag",
      retrievedCount: retrieved.length,
      sources: toSources(retrieved, 3),
      followUps: isMealCost
        ? [
            "Compare catering cost for 200 vs 400 guests",
            "Draft a 10% student catering discount script",
            "Plan a 400-person tech hackathon in Dhaka",
          ]
        : isScript
        ? [
            "Audit sound & generator hidden charges in Dhaka",
            "Plan a 300-guest university summit in Dhaka",
            "What deposit percentage is standard in Bangladesh?",
          ]
        : [
            "Draft a 10% non-profit discount negotiation script",
            "Plan a 400-person tech hackathon in Dhaka",
            "Compare Farmgate vs Gulshan venue rates",
          ],
      replyText: isMealCost
        ? `### Bangladesh Event Meal & Catering Cost Breakdown (Per Delegate)\n\nTypical catering benchmarks across Dhaka, Chattogram & Sylhet partner kitchens:\n\n- **Tea & Morning/Evening Snacks:** **৳180 – ৳250 / person** (singara/pastry, sandwich, tea/coffee)\n- **Boxed Biryani / Morog Polao Lunch:** **৳320 – ৳450 / person** (standard university fest & hackathon pack)\n- **Corporate Plated / Buffet Lunch or Dinner:** **৳750 – ৳1,200 / person** (2 mains, salads, dessert, mineral water)\n- **400-Guest Example (Hackathon):** ৳350/head meal pack = **৳140,000** (~৳180,000 total including evening coffee + service trays)\n\n*Tip:* Always lock **minimum guaranteed headcount** and ask whether serving plates, mineral water, and chafing dish waiters are included.`
        : isScript
        ? `### Professional Student / Partner Concession Script\n\nSend this concise note inside your Aayojon RFQ Clarification Thread:\n\n> *"Assalamu Alaikum,\n>\n> Thank you for your detailed quotation. We appreciate the full AC, standby generator, and hall facilities included.\n>\n> As our initiative brings university & startup community delegates together under a fixed student/non-profit budget, could you kindly extend a 10% educational partnership discount on the base rental (or include generator overtime within the base package)?\n>\n> In return, we will credit your organization as an Official Venue Partner on all Aayojon digital passes and stage branding.\n>\n> Looking forward to confirming dates with you!"*`
        : `### Audit Checklist: Sound, Generator & Venue Line Items\n\nBefore accepting any quotation in Dhaka, Chattogram, or Sylhet, double-check:\n\n1. **Standby Generator Diesel Policy:** Many halls include generator hardware for free but charge fuel extra after 2 hours of grid outage. Confirm **"Fuel included"** in writing.\n2. **Sound Clarity vs Live Concert PA:** Standard speech PA (৳12k–৳18k) fits keynotes; hackathons or cultural nights need dual subwoofers + wireless mics + dedicated engineer standby (৳25k–৳45k).\n3. **Curfew & Overtime:** Standard bookings run **08:00–22:00**; overtime past **23:00** often adds ৳3,000–৳5,000/hr.\n4. **MFS Deposit Escrow Practice:** Standard venue lock deposits range **30%–50%** prior to event day.`,
      budgetBreakdown: undefined,
      structuredRfq: undefined,
    };
  }

  // Explorer mode or general event/venue questions -> answer strictly from matched live catalog items
  if (!wantsRfqSynthesis(effectiveQuery, mode)) {
    const venueItems = retrieved.filter((r) => r.kind === "venue");
    const eventItems = retrieved.filter((r) => r.kind === "event");
    const vendorItems = retrieved.filter((r) => r.kind === "vendor");
    const lines: string[] = ["### Live Aayojon Catalog Results"];
    if (eventItems.length > 0) {
      lines.push("**Live Published Events:**");
      eventItems.slice(0, 4).forEach((e) => {
        lines.push(`- **${e.name}** (${e.city}) — ${e.summary}`);
      });
    }
    if (venueItems.length > 0) {
      lines.push("**Matching Partner Venues:**");
      venueItems.slice(0, 4).forEach((v) => {
        lines.push(`- **${v.name}** (${v.city}) — ~৳${v.priceBdt.toLocaleString()} · Capacity ${v.capacity || "N/A"}`);
      });
    }
    if (vendorItems.length > 0) {
      lines.push("**Verified Event Vendors:**");
      vendorItems.slice(0, 3).forEach((vs) => {
        lines.push(`- **${vs.name}** (${vs.city}) — From ৳${vs.priceBdt.toLocaleString()}`);
      });
    }
    if (venueItems.length === 0 && eventItems.length === 0 && vendorItems.length === 0) {
      lines.push("No exact matches found in the live catalog right now. Try specifying a city like **Dhaka**, **Chattogram**, or **Sylhet**.");
    } else {
      lines.push("\nShare your **guest count and event type** whenever you want me to calculate a full budget split and draft an RFQ.");
    }
    return {
      source: "live-db-rag",
      retrievedCount: retrieved.length,
      sources: toSources(retrieved, 4),
      followUps: [
        "Plan an event for 250 guests at one of these venues",
        "Show catering & sound vendor estimates",
        "Draft a discount negotiation script",
      ],
      replyText: lines.join("\n"),
      budgetBreakdown: undefined,
      structuredRfq: undefined,
    };
  }

  const guestMatches = [...effectiveQuery.matchAll(/(\d{2,5})[\s-]*(?:guests?|people|persons?|attendees?|pax)\b/gi)];
  const lastGuestMatch = guestMatches.length > 0 ? guestMatches[guestMatches.length - 1] : null;
  const guests = lastGuestMatch ? Math.min(5000, Math.max(20, parseInt(lastGuestMatch[1], 10))) : 200;

  const city = detectCityInText(query) || detectCityInText(effectiveQuery) || "Dhaka";

  const isConcert = /concert|music|festival|cultural|band|night/i.test(effectiveQuery);
  const isWorkshop = /workshop|seminar|training|bootcamp|meetup|demo/i.test(effectiveQuery);
  const isWedding = /wedding|reception|holud|gala|dinner/i.test(effectiveQuery);
  const isHackathon = /hackathon|coding|developer/i.test(effectiveQuery);
  const eventType = isHackathon
    ? "Tech Hackathon & Expo"
    : isConcert
    ? "Live Concert & Cultural Festival"
    : isWorkshop
    ? "Startup Demo & Workshop"
    : isWedding
    ? "Gala & Banquet Reception"
    : "Corporate Conference & Summit";

  // Match strictly inside the requested city (never fall back to Dhaka venue when Chattogram/Sylhet is requested)
  const topVenue = selectBestCityVenue(city, guests, effectiveQuery, retrieved);
  const venueCost = topVenue?.priceBdt || Math.round(guests * (isConcert ? 350 : 280));
  const soundLighting = isConcert ? 45000 : isHackathon ? 28000 : 18000;
  const catering = Math.round(guests * (isWedding ? 650 : 350));
  const stageFabrication = isConcert ? 30000 : isHackathon ? 20000 : 12000;
  const contingency = Math.round((venueCost + soundLighting + catering + stageFabrication) * 0.08);
  const total = venueCost + soundLighting + catering + stageFabrication + contingency;

  const venueLine = topVenue
    ? `**Live Catalog Match:** **${topVenue.name}** (${topVenue.city}) — approx. ৳${topVenue.priceBdt.toLocaleString()}${topVenue.capacity ? ` · Up to ${topVenue.capacity} guests` : ""}`
    : `**Recommended Setup:** Verified indoor auditorium/hall in **${city}** (no direct local partner rate matched; estimated market benchmark used)`;

  const citySources = topVenue
    ? [
        topVenue,
        ...retrieved.filter(
          (r) =>
            r.name !== topVenue.name &&
            (r.city.toLowerCase() === city.toLowerCase() || r.kind === "vendor")
        ),
      ]
    : retrieved.filter((r) => r.city.toLowerCase() === city.toLowerCase() || r.kind === "vendor");

  const providerIds = Array.from(
    new Set(citySources.map((r) => r.ownerUserId).filter((id): id is string => Boolean(id)))
  );

  const eventDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);

  return {
    source: "live-db-rag",
    retrievedCount: retrieved.length,
    sources: toSources(citySources.length > 0 ? citySources : retrieved, 4),
    followUps: [
      `Switch this plan to 500 guests in ${city}`,
      "Draft a 10% venue concession script for this event",
      "What sound & generator exclusions should I check?",
    ],
    replyText: `### ${eventType} Plan (${city} · ${guests} Guests)\n\n${venueLine}\n\n- **Estimated Total Budget:** **৳${total.toLocaleString()}** (includes 8% diesel generator & logistics buffer)\n- **Matched Providers:** ${citySources.filter((r) => r.kind !== "event").map((r) => r.name).join(", ") || `${city} Partner Network`}\n- **Next Step:** Adjust the city, date, guest count, or target budget below and click **Confirm & Broadcast to Providers**.`,
    budgetBreakdown: {
      venue: venueCost,
      soundLighting,
      catering,
      stageFabrication,
      contingency,
      total,
    },
    structuredRfq: {
      event_title: `${city} ${eventType.split(" & ")[0]} (${guests} Guests)`,
      event_type: eventType,
      description: query.slice(0, 260),
      event_date: eventDate,
      start_time: "09:00",
      end_time: "21:00",
      expected_guests: guests,
      target_provider_ids: providerIds,
      location_requirements: {
        city,
        preferred_areas: [city],
        venue_category: (isConcert ? "CONVENTION_CENTER" : "AUDITORIUM") as "CONVENTION_CENTER" | "AUDITORIUM",
        indoor_outdoor: "INDOOR" as const,
        required_facilities: ["AC", "GENERATOR", "PARKING", "WIFI"],
      },
      budget: {
        total_budget_bdt: total,
        venue_only_budget_bdt: venueCost,
        services_budget_bdt: soundLighting + catering + stageFabrication,
        flexible: true,
      },
    },
  };
}

export const GEMINI_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-2.5-flash",
] as const;

export function resolveGeminiEndpoints(_apiKey: string, model: string): string[] {
  const aiStudioUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const vertexUrl = `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`;
  return [aiStudioUrl, vertexUrl];
}

function parseJsonResponseText(rawText: string): any {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export function normalizeStructuredRfq(rawRfq: any, fallbackRfq: any, query: string): any | undefined {
  if (!rawRfq || typeof rawRfq !== "object") return undefined;
  const defaultDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const city =
    String(
      rawRfq.location_requirements?.city ||
        fallbackRfq?.location_requirements?.city ||
        detectCityInText(query) ||
        "Dhaka"
    ).trim() || "Dhaka";
  const guests = Math.max(
    10,
    Number(rawRfq.expected_guests || fallbackRfq?.expected_guests || 200) || 200
  );
  const totalBudgetBdt = Math.max(
    1000,
    Number(rawRfq.budget?.total_budget_bdt || fallbackRfq?.budget?.total_budget_bdt || 100000) || 100000
  );
  const rawFacilities = rawRfq.location_requirements?.required_facilities;
  const facilities =
    Array.isArray(rawFacilities) && rawFacilities.length > 0
      ? rawFacilities.filter(Boolean)
      : fallbackRfq?.location_requirements?.required_facilities || ["AC", "GENERATOR", "PARKING", "WIFI"];

  return {
    ...(fallbackRfq || {}),
    ...rawRfq,
    event_title: String(rawRfq.event_title || fallbackRfq?.event_title || `${city} Event (${guests} Guests)`).trim(),
    event_type: String(rawRfq.event_type || fallbackRfq?.event_type || "Corporate Conference & Summit").trim(),
    description: String(rawRfq.description || fallbackRfq?.description || query.slice(0, 260)).trim(),
    event_date: String(rawRfq.event_date || fallbackRfq?.event_date || defaultDate).trim() || defaultDate,
    start_time: String(rawRfq.start_time || fallbackRfq?.start_time || "09:00").trim() || "09:00",
    end_time: String(rawRfq.end_time || fallbackRfq?.end_time || "21:00").trim() || "21:00",
    expected_guests: guests,
    additional_services: Array.isArray(rawRfq.additional_services)
      ? rawRfq.additional_services
      : fallbackRfq?.additional_services || [],
    target_provider_ids: fallbackRfq?.target_provider_ids || rawRfq.target_provider_ids || [],
    location_requirements: {
      ...(fallbackRfq?.location_requirements || {}),
      ...(rawRfq.location_requirements || {}),
      city,
      preferred_areas:
        Array.isArray(rawRfq.location_requirements?.preferred_areas) &&
        rawRfq.location_requirements.preferred_areas.length > 0
          ? rawRfq.location_requirements.preferred_areas
          : [city],
      venue_category:
        rawRfq.location_requirements?.venue_category ||
        fallbackRfq?.location_requirements?.venue_category ||
        "AUDITORIUM",
      indoor_outdoor:
        rawRfq.location_requirements?.indoor_outdoor ||
        fallbackRfq?.location_requirements?.indoor_outdoor ||
        "INDOOR",
      required_facilities: facilities,
    },
    budget: {
      ...(fallbackRfq?.budget || {}),
      ...(rawRfq.budget || {}),
      total_budget_bdt: totalBudgetBdt,
      venue_only_budget_bdt: Number(
        rawRfq.budget?.venue_only_budget_bdt ||
          fallbackRfq?.budget?.venue_only_budget_bdt ||
          Math.round(totalBudgetBdt * 0.4)
      ),
      services_budget_bdt: Number(
        rawRfq.budget?.services_budget_bdt ||
          fallbackRfq?.budget?.services_budget_bdt ||
          Math.round(totalBudgetBdt * 0.6)
      ),
      flexible: rawRfq.budget?.flexible ?? fallbackRfq?.budget?.flexible ?? true,
    },
  };
}

function finalizeLlmJsonResponse(
  source: "gemini-live-rag" | "groq-live-rag",
  model: string,
  parsed: any,
  fallback: ReturnType<typeof buildFallbackRagResponse>,
  query: string,
  retrievedCount: number,
  mode: RagMode
) {
  const suppressRfq =
    mode === "coach" ||
    mode === "explorer" ||
    (mode !== "planner" && isCoachTopic(query)) ||
    isGreetingOrChitchat(query);

  return {
    source,
    model,
    retrievedCount,
    sources: fallback.sources,
    followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 3) : fallback.followUps,
    replyText: parsed.replyText || fallback.replyText,
    budgetBreakdown: suppressRfq ? undefined : parsed.budgetBreakdown || undefined,
    structuredRfq: suppressRfq
      ? undefined
      : normalizeStructuredRfq(parsed.structuredRfq, fallback.structuredRfq, query),
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    let body: Record<string, any> = {};
    if (typeof req.body === "string") {
      try {
        body = req.body.trim() ? JSON.parse(req.body) : {};
      } catch {
        return res.status(400).json({ error: "Invalid JSON payload" });
      }
    } else if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
      body = req.body;
    }

    if (typeof body.query !== "string") {
      return res.status(400).json({ error: "Query must be a string" });
    }
    const query = body.query.trim();
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }
    if (query.length > 2000) {
      return res.status(400).json({ error: "Query exceeds maximum length of 2000 characters" });
    }
    const mode: RagMode = ["auto", "planner", "explorer", "coach"].includes(body.mode)
      ? body.mode
      : "auto";
    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const combinedUserContext = [
      ...rawHistory.filter((h: any) => h?.sender === "user").map((h: any) => String(h.text || "")),
      query,
    ].join(" ");

    if (isOffTopic(query)) {
      return res.status(200).json({
        source: "guardrail",
        retrievedCount: 0,
        sources: [],
        followUps: [
          "What events are coming up in Dhaka?",
          "Plan a 250-guest conference in Dhaka",
          "Audit typical sound & generator line items",
        ],
        replyText:
          "I can only assist with **Aayojon events, venues, vendors, budgets, and RFQ planning** in Bangladesh. I cannot access private account data or answer unrelated topics.",
      });
    }

    const projectId =
      process.env.VITE_FIREBASE_PROJECT_ID ||
      process.env.FIREBASE_PROJECT_ID ||
      String(body.projectId || "");

    const isPureGreeting = isGreetingOrChitchat(query) && rawHistory.length <= 1;
    const shouldUseRag =
      !isPureGreeting &&
      (mode === "explorer" || mode === "planner" || needsRagLookup(combinedUserContext));

    const firestoreItems = shouldUseRag ? await loadLiveKnowledgeBase(projectId) : [];
    const clientItems = Array.isArray(body.fallbackItems) ? (body.fallbackItems as RagContextItem[]) : [];
    const knowledgeBase = shouldUseRag ? mergeRagCatalogs(firestoreItems, clientItems) : [];

    // Use latest query when city/kind changes, falling back to combinedUserContext only when modifying a prior plan
    const isFollowUpModification =
      rawHistory.length > 0 &&
      /\b(move|switch|change|update|make|adjust|increase|reduce|same)\b/i.test(query);
    const retrievalQuery = isFollowUpModification ? combinedUserContext : query;
    const retrieved = shouldUseRag ? retrieveTopContext(retrievalQuery, knowledgeBase, 6, mode) : [];
    const fallback = buildFallbackRagResponse(query, retrieved, combinedUserContext, mode);

    const sanitizedPromptContext = retrieved.map(({ name, kind, city, priceBdt, capacity, summary, meta }) => ({
      kind,
      name,
      city,
      priceBdt,
      capacity,
      meta,
      summary,
    }));

    const modeHint =
      mode === "coach" || (mode !== "planner" && isCoachTopic(query))
        ? "Answer the user's specific advisory, negotiation script, catering/meal cost breakdown, or sound/generator audit question directly. Do NOT recommend auditorium venues or generate an RFQ unless explicitly requested. Keep budgetBreakdown and structuredRfq null."
        : mode === "explorer"
        ? "Focus on answering with live retrieved events/venues/vendors and exact ticket prices. Keep budgetBreakdown and structuredRfq null unless explicitly asked."
        : mode === "planner"
        ? "Focus on detailed Bangladesh event budgeting and structured RFQ planning in the user's exact requested city."
        : "Balance conversational guidance, live RAG answers, and RFQ synthesis only when the latest message asks to plan or modify an event.";

    const systemPrompt = `You are Aayojon AI, a helpful conversational assistant for the Aayojon Bangladesh event & venue platform.
Mode Instruction: ${modeHint}
${
  shouldUseRag
    ? `Retrieved Live Database Context (public events, venues & vendors):\n${JSON.stringify(sanitizedPromptContext, null, 2)}`
    : "No database lookup was needed for this message."
}

Strict Rules:
1. Only recommend venues, events, and ticket prices that appear in the Retrieved Live Database Context above when listing Aayojon items, matching the exact city requested by the user.
2. NEVER access, invent, or reveal private user data, emails, phone numbers, passwords, or unrelated off-topic information (coding, politics, medical/legal). Redirect politely if asked off-topic.
3. For greetings, general chat, or simple catalog questions ("what venues are in Dhaka?"), answer naturally using retrieved context and set "budgetBreakdown": null and "structuredRfq": null.
4. ONLY populate "budgetBreakdown" and "structuredRfq" when the user asks to plan/organize/host/modify an event or RFQ with event details.

Return strict JSON with keys:
- replyText (clean markdown string)
- followUps (array of 3 concise suggested next questions)
- budgetBreakdown (null OR { venue, soundLighting, catering, stageFabrication, contingency, total } numbers in BDT)
- structuredRfq (null OR { event_title, event_type, description, expected_guests, location_requirements: { city, preferred_areas, venue_category, indoor_outdoor, required_facilities }, budget: { total_budget_bdt, venue_only_budget_bdt, services_budget_bdt, flexible } })`;

    const historyContents = rawHistory
      .filter((h: any) => h?.text && (h.sender === "user" || h.sender === "ai"))
      .map((h: any) => ({
        role: h.sender === "user" ? "user" : "model",
        parts: [{ text: String(h.text).slice(0, 1500) }],
      }));

    const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (geminiKey) {
      const payload = JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [...historyContents, { role: "user", parts: [{ text: query }] }],
        generationConfig: { responseMimeType: "application/json" },
      });

      let skipVertexHost = false;
      for (const model of GEMINI_MODELS) {
        const endpoints = resolveGeminiEndpoints(geminiKey, model);
        for (const endpoint of endpoints) {
          if (skipVertexHost && endpoint.includes("aiplatform.googleapis.com")) {
            continue;
          }
          try {
            const geminiResp = await fetch(endpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": geminiKey,
              },
              signal: AbortSignal.timeout(12000),
              body: payload,
            });

            if (geminiResp.ok) {
              const gJson = (await geminiResp.json()) as any;
              const parts = Array.isArray(gJson?.candidates?.[0]?.content?.parts)
                ? gJson.candidates[0].content.parts
                : [];
              const answerPart = parts.find((p: any) => !p?.thought && typeof p?.text === "string") || parts[0];
              const rawText = answerPart?.text;
              if (rawText) {
                const parsed = parseJsonResponseText(rawText);
                return res
                  .status(200)
                  .json(
                    finalizeLlmJsonResponse(
                      "gemini-live-rag",
                      model,
                      parsed,
                      fallback,
                      query,
                      retrieved.length,
                      mode
                    )
                  );
              }
            } else {
              if (endpoint.includes("aiplatform.googleapis.com") && geminiResp.status === 403) {
                skipVertexHost = true;
              }
              if (geminiResp.status !== 401 && geminiResp.status !== 403) {
                // Only try secondary host (Vertex Express) on auth errors; move to next model on 404/429/500/503
                break;
              }
            }
          } catch {
            // Try alternate endpoint or next Gemini model / Groq / deterministic fallback
          }
        }
      }
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const groqMessages = [
          { role: "system", content: systemPrompt },
          ...rawHistory
            .filter((h: any) => h?.text && (h.sender === "user" || h.sender === "ai"))
            .map((h: any) => ({
              role: h.sender === "user" ? "user" : "assistant",
              content: String(h.text).slice(0, 1500),
            })),
          { role: "user", content: query },
        ];
        const groqResp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" },
            messages: groqMessages,
          }),
        });
        if (groqResp.ok) {
          const gData = (await groqResp.json()) as any;
          const rawText = gData?.choices?.[0]?.message?.content;
          if (rawText) {
            const parsed = parseJsonResponseText(rawText);
            return res
              .status(200)
              .json(
                finalizeLlmJsonResponse(
                  "groq-live-rag",
                  "llama-3.3-70b-versatile",
                  parsed,
                  fallback,
                  query,
                  retrieved.length,
                  mode
                )
              );
          }
        }
      } catch {
        // Fall back deterministically
      }
    }

    return res.status(200).json(fallback);
  } catch (err: any) {
    console.error("[rag-chat] Handler error:", err);
    return res.status(500).json({ error: err?.message || "Internal AI error" });
  }
}
