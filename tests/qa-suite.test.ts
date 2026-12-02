import assert from "assert";
import crypto from "crypto";
import { createInitialSeed } from "../src/lib/seed";
import {
  createEventDraft,
  createPackageOrPromoOrder,
  createTicketOrder,
  DomainError,
  getAuthorizedEventAttendees,
  moderateEventListing,
  processPaymentWebhook,
  publishEvent,
  publishEventWithCommission,
  registerFreeEvent,
  resolveHostnameTarget,
  retryPendingNotifications,
  setTestDatabaseOverride,
  signWebhookPayload,
  updateEventCustomCname,
  validateAndStoreEventMedia,
  validateTicketQr,
  verifyOrganizationCustomDomain,
} from "../src/lib/db";
import {
  computeOrganizerNetPayout,
  getCommissionBpsForPackage,
  summarizeTicketCommissionLedger,
} from "../src/lib/commission";
import { buildCanonicalPlatformUrl, extractTenantHostname, isTrustedReturnUrl } from "../src/lib/domain-routing";
import {
  buildSsoCookieHeader,
  isTrustedSsoRequestOrigin,
  mintFirebaseCustomToken,
  parseServiceAccountEnv,
  signSsoCookiePayload,
  verifySsoCookieValue,
} from "../api/sso";

function freshDb() {
  const state = createInitialSeed();
  setTestDatabaseOverride(state);
  return state;
}

const results: Array<{ id: string; scenario: string; passed: boolean }> = [];

function runCase(id: string, scenario: string, fn: () => void) {
  try {
    fn();
    results.push({ id, scenario, passed: true });
    console.log(`✅ [${id}] PASS — ${scenario}`);
  } catch (err) {
    results.push({ id, scenario, passed: false });
    console.error(`❌ [${id}] FAIL — ${scenario}`, err);
    process.exitCode = 1;
  }
}

// QA-001: Create event draft without package payment -> Draft saved; not public
runCase("QA-001", "Create event draft without package payment -> Draft saved; not public", () => {
  const db = freshDb();
  const draft = createEventDraft(db, "usr-org-nusrat", {
    organizationId: "org-buet-cc",
    categoryId: "cat-tech",
    title: "BUET Robotics Workshop 2027",
    description: "Hands-on embedded systems workshop",
    startsAt: "2027-03-01T09:00:00Z",
    endsAt: "2027-03-01T15:00:00Z",
    capacity: 60,
  });
  assert.strictEqual(draft.status, "DRAFT");
  assert.strictEqual(draft.package_code, null);
  const publicEvents = db.events.filter((e) => e.status === "PUBLISHED");
  assert.strictEqual(publicEvents.some((e) => e.id === draft.id), false);
});

// QA-002: Purchase Basic package for ৳799 -> Verified payment activates package
runCase("QA-002", "Purchase Basic package for ৳799 -> Verified payment activates package", () => {
  const db = freshDb();
  const order = createPackageOrPromoOrder(db, "usr-org-nusrat", {
    eventId: "evt-draft-cyber-ctf",
    packageCode: "BASIC",
    idempotencyKey: "qa-002-idem",
  });
  assert.strictEqual(order.total_minor, 79900); // ৳799 in paisa
  assert.strictEqual(order.status, "PENDING");

  const rawBody = JSON.stringify({
    webhookEventId: "wh-qa-002",
    providerReference: "BKASH-QA-002",
    orderId: order.id,
    status: "SUCCESS",
    amountMinor: 79900,
  });
  const res = processPaymentWebhook(db, {
    provider: "BKASH_SANDBOX",
    rawBody,
    signatureHeader: signWebhookPayload(rawBody),
  });
  assert.strictEqual(res.order.status, "PAID");
  assert.strictEqual(res.activatedPackage, "BASIC");
  const activePurchase = db.package_purchases.find(
    (pp) => pp.event_id === "evt-draft-cyber-ctf" && pp.status === "ACTIVE"
  );
  assert.ok(activePurchase);
});

// QA-003: Webhook delivered twice -> One payment transition and one entitlement
runCase("QA-003", "Webhook delivered twice -> One payment transition and one entitlement", () => {
  const db = freshDb();
  const order = createPackageOrPromoOrder(db, "usr-org-nusrat", {
    eventId: "evt-draft-cyber-ctf",
    packageCode: "PROMOTED",
    idempotencyKey: "qa-003-idem",
  });
  const rawBody = JSON.stringify({
    webhookEventId: "wh-qa-003-dup",
    providerReference: "SSLCZ-QA-003",
    orderId: order.id,
    status: "SUCCESS",
    amountMinor: 149900,
  });
  const sig = signWebhookPayload(rawBody);

  const first = processPaymentWebhook(db, {
    provider: "SSLCOMMERZ_SANDBOX",
    rawBody,
    signatureHeader: sig,
  });
  const second = processPaymentWebhook(db, {
    provider: "SSLCOMMERZ_SANDBOX",
    rawBody,
    signatureHeader: sig,
  });

  assert.strictEqual(first.alreadyProcessed, false);
  assert.strictEqual(second.alreadyProcessed, true);

  const purchases = db.package_purchases.filter((pp) => pp.order_id === order.id);
  const entitlements = db.subscriptions_or_entitlements.filter((e) => e.event_id === "evt-draft-cyber-ctf");
  assert.strictEqual(purchases.length, 1);
  assert.strictEqual(entitlements.length, 1);
});

// QA-004: Publish with failed/unverified payment -> Publication blocked
runCase("QA-004", "Publish with failed/unverified payment -> Publication blocked", () => {
  const db = freshDb();
  let blockedError: DomainError | null = null;
  try {
    publishEvent(db, "usr-org-nusrat", "evt-draft-cyber-ctf");
  } catch (err) {
    blockedError = err as DomainError;
  }
  assert.ok(blockedError);
  assert.strictEqual(blockedError?.code, "FORBIDDEN");
  assert.strictEqual(db.events.find((e) => e.id === "evt-draft-cyber-ctf")?.status, "DRAFT");
});

// QA-005: Two users request final ticket concurrently -> Only available inventory is sold
runCase("QA-005", "Two users request final ticket concurrently -> Only available inventory is sold", () => {
  const db = freshDb();
  const tt = db.ticket_types.find((t) => t.id === "tt-ai-student")!;
  tt.sold_count = tt.capacity - 1; // Only 1 ticket left

  const order1 = createTicketOrder(db, {
    eventId: "evt-dhaka-ai-summit",
    buyerUserId: "usr-attendee-rafiq",
    items: [{ ticketTypeId: tt.id, quantity: 1 }],
    attendee: { name: "User One", email: "user1@buet.ac.bd" },
    idempotencyKey: "qa-005-user1",
  });
  assert.ok(order1.id);

  let secondErr: DomainError | null = null;
  try {
    createTicketOrder(db, {
      eventId: "evt-dhaka-ai-summit",
      buyerUserId: "usr-attendee-rafiq",
      items: [{ ticketTypeId: tt.id, quantity: 1 }],
      attendee: { name: "User Two", email: "user2@buet.ac.bd" },
      idempotencyKey: "qa-005-user2",
    });
  } catch (err) {
    secondErr = err as DomainError;
  }
  assert.ok(secondErr);
  assert.strictEqual(secondErr?.code, "CONFLICT");
  assert.strictEqual(tt.sold_count, tt.capacity);
});

// QA-006: Free registration at full capacity -> Registration rejected or waitlist offered
runCase("QA-006", "Free registration at full capacity -> Registration rejected", () => {
  const db = freshDb();
  const freeTt = db.ticket_types.find((t) => t.id === "tt-design-free")!;
  freeTt.sold_count = freeTt.capacity; // 80/80 full

  let rejectedErr: DomainError | null = null;
  try {
    registerFreeEvent(db, {
      eventId: "evt-product-design-workshop",
      ticketTypeId: freeTt.id,
      attendeeName: "Late Attendee",
      attendeeEmail: "late@dhaka.bd",
    });
  } catch (err) {
    rejectedErr = err as DomainError;
  }
  assert.ok(rejectedErr);
  assert.strictEqual(rejectedErr?.code, "CONFLICT");
});

// QA-007: Paid ticket payment success -> Unique ticket issued once
runCase("QA-007", "Paid ticket payment success -> Unique ticket issued once", () => {
  const db = freshDb();
  const order = createTicketOrder(db, {
    eventId: "evt-dhaka-ai-summit",
    buyerUserId: "usr-attendee-rafiq",
    items: [{ ticketTypeId: "tt-ai-pro", quantity: 1 }],
    attendee: { name: "Nadia Karim", email: "nadia@bracu.ac.bd" },
    idempotencyKey: "qa-007-order",
  });

  const rawBody = JSON.stringify({
    webhookEventId: "wh-qa-007",
    providerReference: "NAGAD-QA-007",
    orderId: order.id,
    status: "SUCCESS",
    amountMinor: order.total_minor,
  });
  const res = processPaymentWebhook(db, {
    provider: "NAGAD_SANDBOX",
    rawBody,
    signatureHeader: signWebhookPayload(rawBody),
  });

  assert.strictEqual(res.issuedTickets.length, 1);
  assert.strictEqual(res.issuedTickets[0].status, "VALID");
  assert.ok(res.issuedTickets[0].token_hash.length === 64);
});

// QA-008: Payment success browser redirect but no verified webhook -> No ticket until server verifies payment
runCase("QA-008", "Payment success browser redirect but no verified webhook -> No ticket issued", () => {
  const db = freshDb();
  const initialTicketCount = db.tickets.length;
  const order = createTicketOrder(db, {
    eventId: "evt-dhaka-ai-summit",
    buyerUserId: "usr-attendee-rafiq",
    items: [{ ticketTypeId: "tt-ai-student", quantity: 1 }],
    attendee: { name: "Redirect User", email: "redirect@du.ac.bd" },
    idempotencyKey: "qa-008-order",
  });

  // Order exists in PENDING state, browser redirected, no webhook called yet
  assert.strictEqual(order.status, "PENDING");
  assert.strictEqual(db.tickets.length, initialTicketCount);
});

// QA-009: Scan valid ticket twice -> First accepted; second flagged already used
runCase("QA-009", "Scan valid ticket twice -> First accepted; second flagged ALREADY_USED", () => {
  const db = freshDb();
  const validTicket = db.tickets.find((t) => t.id === "tkt-1")!;
  assert.strictEqual(validTicket.status, "VALID");

  const firstScan = validateTicketQr(db, "usr-staff-mehedi", {
    qrToken: validTicket.qr_token,
    eventId: validTicket.event_id,
  });
  assert.strictEqual(firstScan.result, "VALID");

  const secondScan = validateTicketQr(db, "usr-staff-mehedi", {
    qrToken: validTicket.qr_token,
    eventId: validTicket.event_id,
  });
  assert.strictEqual(secondScan.result, "ALREADY_USED");
  assert.ok(secondScan.previousCheckIn?.checkedInAt);
});

// QA-010: Organizer A requests Organizer B attendee data -> 403/denied; no data leakage
runCase("QA-010", "Organizer A requests Organizer B attendee data -> 403 FORBIDDEN; no data leakage", () => {
  const db = freshDb();
  // Nusrat (BUET CC) requests attendees for NSU Startup Pitch (owned by Tanvir / NSU YES!)
  let accessError: DomainError | null = null;
  try {
    getAuthorizedEventAttendees(db, "usr-org-nusrat", "evt-nsu-startup-pitch");
  } catch (err) {
    accessError = err as DomainError;
  }
  assert.ok(accessError);
  assert.strictEqual(accessError?.code, "FORBIDDEN");
  assert.strictEqual(accessError?.status, 403);
});

// QA-011: Upload executable/oversized image -> Rejected safely
runCase("QA-011", "Upload executable or oversized (>5MB) file -> Rejected safely", () => {
  const db = freshDb();
  let execErr: DomainError | null = null;
  try {
    validateAndStoreEventMedia(db, "usr-org-nusrat", {
      eventId: "evt-dhaka-ai-summit",
      filename: "payload.exe",
      mimeType: "application/x-msdownload",
      sizeBytes: 12000,
    });
  } catch (err) {
    execErr = err as DomainError;
  }
  assert.ok(execErr);
  assert.strictEqual(execErr?.code, "VALIDATION_ERROR");

  let sizeErr: DomainError | null = null;
  try {
    validateAndStoreEventMedia(db, "usr-org-nusrat", {
      eventId: "evt-dhaka-ai-summit",
      filename: "huge-poster.png",
      mimeType: "image/png",
      sizeBytes: 8 * 1024 * 1024, // 8 MB > 5 MB
    });
  } catch (err) {
    sizeErr = err as DomainError;
  }
  assert.ok(sizeErr);
  assert.strictEqual(sizeErr?.code, "VALIDATION_ERROR");
});

// QA-012: Admin suspends reported event -> Event hidden and audit record created
runCase("QA-012", "Admin suspends reported event -> Event hidden and audit record created", () => {
  const db = freshDb();
  const { event, auditLog } = moderateEventListing(db, "usr-admin-tariq", {
    eventId: "evt-nsu-startup-pitch",
    decision: "SUSPEND",
    reason: "Pending venue safety permit verification",
  });
  assert.strictEqual(event.status, "SUSPENDED");
  assert.strictEqual(auditLog.action, "ADMIN_MODERATE_SUSPEND");
  assert.strictEqual(auditLog.actor_id, "usr-admin-tariq");
  const publicVisible = db.events.filter((e) => e.status === "PUBLISHED");
  assert.strictEqual(publicVisible.some((e) => e.id === "evt-nsu-startup-pitch"), false);
});

// QA-013: Custom domain DNS incorrect -> Domain remains pending/error; default URL works
runCase("QA-013", "Custom domain DNS incorrect -> Domain status ERROR; default URL remains active", () => {
  const db = freshDb();
  const res = verifyOrganizationCustomDomain(db, "usr-org-tanvir", {
    organizationId: "org-nsu-yes",
    customDomain: "summit.nsu-yes.org",
    simulatedDnsCnameRecord: "wrong-target.example.com",
  });
  assert.strictEqual(res.dnsValid, false);
  assert.strictEqual(res.organization.custom_domain_status, "ERROR");
  assert.strictEqual(res.defaultPlatformUrl, "https://ayojon.select/org/nsu-yes-society");
});

// QA-013B: Per-event custom CNAME creation, organizer/admin editing & collision check
runCase("QA-013B", "Per-event custom CNAME defaults to <slug>.ayojon.select and supports organizer/admin editing with collision protection", () => {
  const db = freshDb();
  const evt = createEventDraft(db, "usr-org-nusrat", {
    organizationId: "org-buet-cc",
    categoryId: "cat-tech",
    title: "DIU Robotics Invitational",
    description: "National inter-university robotics showcase and autonomous navigation challenge.",
    startsAt: "2027-03-10T09:00:00Z",
    endsAt: "2027-03-10T18:00:00Z",
    capacity: 250,
    venueName: "DIU Auditorium",
    venueCity: "Dhaka",
  });
  assert.strictEqual(evt.custom_cname, "diu-robotics-invitational.ayojon.select");
  assert.strictEqual(evt.cname_target, "cname.ayojon.select");
  assert.strictEqual(evt.cname_status, "ACTIVE");

  const updatedByOrg = updateEventCustomCname(db, "usr-org-nusrat", {
    eventId: evt.id,
    customCname: "robotics-2027",
  });
  assert.strictEqual(updatedByOrg.custom_cname, "robotics-2027.ayojon.select");
  assert.strictEqual(updatedByOrg.cname_status, "ACTIVE");

  const updatedByAdmin = updateEventCustomCname(db, "usr-admin-tariq", {
    eventId: evt.id,
    customCname: "events.roboticsbd.org",
    dnsVerified: true,
    dnsChecked: true,
  });
  assert.strictEqual(updatedByAdmin.custom_cname, "events.roboticsbd.org");
  assert.strictEqual(updatedByAdmin.cname_status, "VERIFIED");

  assert.throws(
    () =>
      updateEventCustomCname(db, "usr-org-nusrat", {
        eventId: "evt-dhaka-ai-summit",
        customCname: "events.roboticsbd.org",
      }),
    (err: unknown) => err instanceof DomainError && err.status === 409
  );
});

// QA-015: Tiered commission schedule (5% without plan -> 2.5% / 1.5% / 1.0% / 0.5%)
runCase("QA-015", "Publish without upfront plan uses 5% commission; paid plans lower commission (2.5% -> 0.5%)", () => {
  const db = freshDb();
  const evt = createEventDraft(db, "usr-org-nusrat", {
    organizationId: "org-buet-cc",
    categoryId: "cat-tech",
    title: "Commission Tier Test Summit",
    description: "Testing tiered commission deductions across Aayojon hosting plans.",
    startsAt: "2027-04-01T09:00:00Z",
    endsAt: "2027-04-01T18:00:00Z",
    capacity: 200,
    venueName: "BUET Auditorium",
    venueCity: "Dhaka",
  });
  const pub = publishEventWithCommission(db, "usr-org-nusrat", evt.id);
  assert.strictEqual(pub.status, "PUBLISHED");
  assert.strictEqual(pub.package_code, "COMMISSION_5");
  assert.strictEqual(pub.commission_bps, 500);

  assert.strictEqual(getCommissionBpsForPackage(null), 500);
  assert.strictEqual(getCommissionBpsForPackage("COMMISSION_5"), 500);
  assert.strictEqual(getCommissionBpsForPackage("BASIC"), 250);
  assert.strictEqual(getCommissionBpsForPackage("PROMOTED"), 150);
  assert.strictEqual(getCommissionBpsForPackage("PLUS"), 100);
  assert.strictEqual(getCommissionBpsForPackage("PREMIUM"), 50);

  // Verify payout on a ৳1,000 (100000 paisa) ticket across all 5 tiers
  const noPlan = computeOrganizerNetPayout(100000, "COMMISSION_5");
  assert.strictEqual(noPlan.commissionMinor, 5000);
  assert.strictEqual(noPlan.netPayoutMinor, 95000);

  const basic = computeOrganizerNetPayout(100000, "BASIC");
  assert.strictEqual(basic.commissionMinor, 2500);
  assert.strictEqual(basic.netPayoutMinor, 97500);

  const promoted = computeOrganizerNetPayout(100000, "PROMOTED");
  assert.strictEqual(promoted.commissionMinor, 1500);
  assert.strictEqual(promoted.netPayoutMinor, 98500);

  const plus = computeOrganizerNetPayout(100000, "PLUS");
  assert.strictEqual(plus.commissionMinor, 1000);
  assert.strictEqual(plus.netPayoutMinor, 99000);

  const premium = computeOrganizerNetPayout(100000, "PREMIUM");
  assert.strictEqual(premium.commissionMinor, 500);
  assert.strictEqual(premium.netPayoutMinor, 99500);

  // Verify attendees pay ৳0 extra service fee on ticket checkout
  const tktRes = createTicketOrder(db, {
    buyerUserId: "usr-attendee-rafiq",
    eventId: "evt-dhaka-ai-summit",
    items: [{ ticketTypeId: "tt-ai-student", quantity: 2 }],
    attendee: { name: "Zero Fee Buyer", email: "zerofee@ayojon.select" },
    idempotencyKey: "qa-015-zero-fee-ticket",
  });
  assert.strictEqual(tktRes.fee_minor, 0);
  assert.strictEqual(tktRes.total_minor, tktRes.subtotal_minor);

  // Verify shared platform cut & organizer net payout ledger aggregation
  const ledger = summarizeTicketCommissionLedger(
    [
      { order_type: "TICKET", status: "PAID", event_id: evt.id, subtotal_minor: 100000, total_minor: 100000 },
      { order_type: "PACKAGE", status: "PAID", event_id: evt.id, subtotal_minor: 79900, total_minor: 79900 },
    ],
    [evt]
  );
  assert.strictEqual(ledger.grossTicketSalesMinor, 100000);
  assert.strictEqual(ledger.platformCommissionMinor, 5000);
  assert.strictEqual(ledger.organizerNetPayoutMinor, 95000);
  assert.strictEqual(ledger.hostingPackageRevenueMinor, 79900);
  assert.strictEqual(ledger.totalPlatformEarningsMinor, 84900);
});

// QA-016: Pure Vercel Free-Tier auto-<slug>.ayojon.select routing & collision safety
runCase("QA-016", "Auto <slug>.ayojon.select generation avoids collisions and resolves published microsites", () => {
  const db = freshDb();

  // Event A manually claims "custom-fest.ayojon.select"
  const evtA = createEventDraft(db, "usr-org-nusrat", {
    organizationId: "org-buet-cc",
    categoryId: "cat-tech",
    title: "Early Fest Alpha",
    description: "First fest taking a custom handle.",
    startsAt: "2027-05-01T09:00:00Z",
    endsAt: "2027-05-01T18:00:00Z",
    capacity: 100,
    venueName: "BUET Auditorium",
    venueCity: "Dhaka",
    customCname: "custom-fest",
  });
  assert.strictEqual(evtA.custom_cname, "custom-fest.ayojon.select");

  // Event B has title "Custom Fest" -> auto-CNAME must avoid collision with Event A
  const evtB = createEventDraft(db, "usr-org-nusrat", {
    organizationId: "org-buet-cc",
    categoryId: "cat-tech",
    title: "Custom Fest",
    description: "Second fest whose slug matches an already-claimed handle.",
    startsAt: "2027-06-01T09:00:00Z",
    endsAt: "2027-06-01T18:00:00Z",
    capacity: 100,
    venueName: "BUET Auditorium",
    venueCity: "Dhaka",
  });
  assert.strictEqual(evtB.custom_cname, "custom-fest-2.ayojon.select");

  // Draft event must not resolve publicly as an active microsite
  const draftRes = resolveHostnameTarget(db, evtB.custom_cname!);
  assert.strictEqual(draftRes.kind, "EVENT_UNPUBLISHED");

  // Once published, subdomain resolves directly to Event B
  publishEventWithCommission(db, "usr-org-nusrat", evtB.id);
  const liveRes = resolveHostnameTarget(db, "custom-fest-2.ayojon.select");
  assert.strictEqual(liveRes.kind, "EVENT");
  if (liveRes.kind === "EVENT") {
    assert.strictEqual(liveRes.event.id, evtB.id);
  }

  // Editing Event B's CNAME immediately shifts subdomain resolution
  updateEventCustomCname(db, "usr-org-nusrat", { eventId: evtB.id, customCname: "renamed-fest" });
  assert.strictEqual(resolveHostnameTarget(db, "custom-fest-2.ayojon.select").kind, "NOT_FOUND");
  const updatedRes = resolveHostnameTarget(db, "renamed-fest.ayojon.select");
  assert.strictEqual(updatedRes.kind, "EVENT");

  // Suspending event blocks public subdomain access immediately
  moderateEventListing(db, "usr-admin-tariq", {
    eventId: evtB.id,
    decision: "SUSPEND",
    reason: "QA-016 suspension check",
  });
  assert.strictEqual(resolveHostnameTarget(db, "renamed-fest.ayojon.select").kind, "EVENT_UNPUBLISHED");

  // Verified org custom_domain resolves to ORG hub; pending DNS org returns NOT_FOUND
  const orgVerifiedRes = resolveHostnameTarget(db, "events.buetcs.org");
  assert.strictEqual(orgVerifiedRes.kind, "ORG");
  assert.strictEqual(resolveHostnameTarget(db, "summit.nsu-yes.org").kind, "NOT_FOUND");

  // Primary hosts return null; tenant subdomains & local preview handles extract cleanly
  assert.strictEqual(extractTenantHostname("ayojon.select"), null);
  assert.strictEqual(extractTenantHostname("www.ayojon.select"), null);
  assert.strictEqual(extractTenantHostname("localhost"), null);
  assert.strictEqual(extractTenantHostname("aayojon-git-main.vercel.app"), null);
  assert.strictEqual(extractTenantHostname("dhaka-ai-summit.ayojon.select"), "dhaka-ai-summit.ayojon.select");
  assert.strictEqual(extractTenantHostname("dhaka-ai-summit.localhost"), "dhaka-ai-summit.ayojon.select");
  assert.strictEqual(
    extractTenantHostname("localhost", "?__cname=dhaka-ai-summit"),
    "dhaka-ai-summit.ayojon.select"
  );

  // Canonical handoff URLs stay on primary origin
  assert.strictEqual(
    buildCanonicalPlatformUrl("/events/dhaka-ai-summit/checkout", { hostname: "dhaka-ai-summit.ayojon.select" }),
    "https://ayojon.select/events/dhaka-ai-summit/checkout"
  );
  assert.strictEqual(
    buildCanonicalPlatformUrl("/events/dhaka-ai-summit/checkout", {
      protocol: "http:",
      hostname: "dhaka-ai-summit.localhost",
      port: "5173",
    }),
    "http://localhost:5173/events/dhaka-ai-summit/checkout"
  );
});

// QA-017: Cross-subdomain SSO custom tokens, HMAC cookie verification, and safe returnUrl guard
runCase("QA-017", "Cross-subdomain SSO token minting, .ayojon.select cookie flags, and returnUrl security", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const saRaw = JSON.stringify({
    project_id: "ayojon-d3350",
    client_email: "firebase-adminsdk@ayojon-d3350.iam.gserviceaccount.com",
    private_key: pem,
  });

  // Raw JSON, base64-encoded, and multi-line pasted service account strings all parse cleanly
  const saFromJson = parseServiceAccountEnv(saRaw);
  const saFromB64 = parseServiceAccountEnv(Buffer.from(saRaw, "utf8").toString("base64"));
  const saMultiline = parseServiceAccountEnv(
    `{\n  "project_id": "ayojon-d3350",\n  "client_email": "firebase-adminsdk@ayojon-d3350.iam.gserviceaccount.com",\n  "private_key": "${pem}"\n}`
  );
  assert.ok(saFromJson && saFromB64 && saMultiline);
  assert.strictEqual(saFromB64!.client_email, saFromJson!.client_email);
  assert.strictEqual(saMultiline!.private_key, saFromJson!.private_key);

  // Mint custom token and verify RS256 signature + Firebase claims
  const nowSec = 1_800_000_000;
  const jwt = mintFirebaseCustomToken(saFromJson!, "usr-sso-test", nowSec);
  const parts = jwt.split(".");
  assert.strictEqual(parts.length, 3);
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  assert.strictEqual(header.alg, "RS256");
  assert.strictEqual(claims.uid, "usr-sso-test");
  assert.strictEqual(claims.iss, saFromJson!.client_email);
  assert.strictEqual(claims.exp, nowSec + 3600);
  const verifiedSig = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    publicKey,
    Buffer.from(parts[2], "base64url")
  );
  assert.strictEqual(verifiedSig, true);

  // HMAC SSO cookie verifies within TTL and rejects tampering or expiry
  const secret = "test-hmac-secret";
  const cookieVal = signSsoCookiePayload(
    {
      uid: "usr-sso-test",
      email: "attendee@diu.edu.bd",
      displayName: "Sameul",
      photoURL: null,
      iat: nowSec,
      exp: nowSec + 600,
    },
    secret
  );
  const okSession = verifySsoCookieValue(cookieVal, secret, nowSec + 100);
  assert.ok(okSession && okSession.uid === "usr-sso-test");
  assert.strictEqual(verifySsoCookieValue(`${cookieVal}tamper`, secret, nowSec + 100), null);
  assert.strictEqual(verifySsoCookieValue(cookieVal, secret, nowSec + 700), null);

  // Production hostnames receive Domain=.ayojon.select; HttpOnly; Secure; SameSite=Lax
  const prodCookie = buildSsoCookieHeader(cookieVal, "diu-fest.ayojon.select", false);
  assert.ok(prodCookie.includes("Domain=.ayojon.select"));
  assert.ok(prodCookie.includes("HttpOnly"));
  assert.ok(prodCookie.includes("Secure"));

  // Safe returnUrl validation allows subdomains & relative paths, rejects open redirects
  assert.strictEqual(isTrustedReturnUrl("/checkout?ticket=t1"), true);
  assert.strictEqual(isTrustedReturnUrl("https://diu-fest.ayojon.select/checkout"), true);
  assert.strictEqual(isTrustedReturnUrl("https://ayojon.select/wallet"), true);
  assert.strictEqual(isTrustedReturnUrl("https://evil.com/phish"), false);
  assert.strictEqual(isTrustedReturnUrl("//evil.com/phish"), false);
});

// QA-017B: /api/sso enforces Origin and Sec-Fetch-Site CSRF guards across subdomains
runCase("QA-017B", "/api/sso enforces Origin and Sec-Fetch-Site guards across subdomains", () => {
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://ayojon.select", "sec-fetch-site": "same-origin" } }, "POST"),
    true
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://diu-fest.ayojon.select", "sec-fetch-site": "same-site" } }, "POST"),
    true
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://ayojon.select", "sec-fetch-site": "same-origin" } }, "GET"),
    true
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://diu-fest.ayojon.select", "sec-fetch-site": "same-site" } }, "DELETE"),
    true
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "http://localhost:5173" } }, "POST"),
    true
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "http://fest.localhost:5173" } }, "POST"),
    true
  );

  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://evil.com" } }, "POST"),
    false
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://ayojon.select.evil.com" } }, "GET"),
    false
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "http://ayojon.select" } }, "DELETE"),
    false
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { origin: "https://ayojon.select", "sec-fetch-site": "cross-site" } }, "POST"),
    false
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { "sec-fetch-site": "cross-site" } }, "GET"),
    false
  );
  assert.strictEqual(
    isTrustedSsoRequestOrigin({ headers: { referer: "https://evil.com/csrf" } }, "POST"),
    false
  );
});

// QA-014: Email provider temporarily unavailable -> Job retries; no duplicate confirmation
runCase("QA-014", "Email provider temporarily unavailable -> Job retries without duplicate confirmation", () => {
  const db = freshDb();
  const { registration } = registerFreeEvent(db, {
    eventId: "evt-online-nextjs-clinic",
    attendeeName: "Retry Test User",
    attendeeEmail: "retry@sylhet.bd",
    simulateEmailProviderDown: true,
  });

  const jobBefore = db.notifications.find((n) => n.idempotency_key === `notif-reg-${registration.id}`)!;
  assert.strictEqual(jobBefore.status, "RETRYING");

  const retriedIds = retryPendingNotifications(db);
  assert.ok(retriedIds.includes(jobBefore.id));
  assert.strictEqual(jobBefore.status, "SENT");

  const matchingJobs = db.notifications.filter((n) => n.destination === "retry@sylhet.bd");
  assert.strictEqual(matchingJobs.length, 1);
});

console.log(`\nSummary: ${results.filter((r) => r.passed).length}/${results.length} QA test cases passed.`);
