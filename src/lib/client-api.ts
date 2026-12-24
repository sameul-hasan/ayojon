import { useState, useEffect } from "react";
import type {
  AbuseReport,
  AuditLog,
  CampaignLink,
  CheckInRecord,
  DatabaseState,
  EventRecord,
  NotificationJob,
  Order,
  OrderItem,
  Organization,
  OrganizationMember,
  PackageCode,
  PaymentProvider,
  PlatformPaymentAccountsMap,
  PlatformRole,
  Profile,
  RFQMessage,
  ReceivingAccount,
  Registration,
  RoleApplication,
  RoleApplicationTarget,
  RoleDefinition,
  SponsorInquiry,
  TicketRecord,
  TicketType,
  VenueProfile,
} from "@/lib/types";
import { createInitialSeed } from "./seed";
import {
  type PublicCatalog,
  type PublicEvent,
  type PublicCategory,
  type PublicEventDetail,
} from "./public-events-shared";
import {
  loadFirestoreState,
  loadPublicMicrositeStateFromFirestore,
  type PublicMicrositeSnapshot,
  saveEventToFirestore,
  updateEventStatusInFirestore,
  saveOrderToFirestore,
  saveTicketToFirestore,
  saveRegistrationToFirestore,
  saveVenueProfileToFirestore,
  saveVenueRequestToFirestore,
  saveQuotationToFirestore,
  saveVenueBookingToFirestore,
  syncUserProfileToFirestore,
  updateUserProfileInFirestore,
  deleteUserProfileFromFirestore,
  saveRoleApplicationToFirestore,
  saveNotificationToFirestore,
  markNotificationsReadInFirestore,
  saveCheckInToFirestore,
  saveOrganizationToFirestore,
  saveOrgMemberToFirestore,
  deleteOrgMemberFromFirestore,
  saveSponsorInquiryToFirestore,
  saveRfqMessageToFirestore,
  saveAbuseReportToFirestore,
  saveCampaignLinkToFirestore,
  savePlatformPaymentAccountsToFirestore,
  saveReceivingAccountToFirestore,
  saveVendorServiceToFirestore,
} from "./firebase/firestore";
import { isFirebaseConfigured } from "./firebase/config";
import {
  PLATFORM_CNAME_TARGET,
  defaultEventCname,
  generateUniqueEventCname,
  isPlatformSubdomain,
  normalizeCustomCname,
  resolveHostnameTarget,
  type HostnameResolutionResult,
} from "./domain-routing";
import {
  PACKAGE_FALLBACK_PRICE_MINOR,
  formatCommissionRate,
  getCommissionBpsForPackage,
  getEffectivePlatformPaymentAccounts,
} from "./commission";

let cachedDb: DatabaseState | null = null;
let dbFetchPromise: Promise<DatabaseState> | null = null;
let micrositeCache: { data: PublicMicrositeSnapshot; fetchedAt: number } | null = null;
let micrositePromise: Promise<PublicMicrositeSnapshot> | null = null;

const MICROSITE_CACHE_KEY = "aayojon_microsite_snapshot_v1";
const MICROSITE_CACHE_TTL_MS = 45_000;

export function invalidateDbCache() {
  cachedDb = null;
  dbFetchPromise = null;
  micrositeCache = null;
  micrositePromise = null;
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(MICROSITE_CACHE_KEY);
    } catch {
      // ignore storage errors
    }
  }
}

function readCachedMicrositeSnapshot(): PublicMicrositeSnapshot | null {
  if (micrositeCache && Date.now() - micrositeCache.fetchedAt < MICROSITE_CACHE_TTL_MS) {
    return micrositeCache.data;
  }
  if (typeof window === "undefined" || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(MICROSITE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: PublicMicrositeSnapshot; fetchedAt?: number };
    if (parsed?.data && Array.isArray(parsed.data.events) && parsed.fetchedAt && Date.now() - parsed.fetchedAt < MICROSITE_CACHE_TTL_MS) {
      micrositeCache = { data: parsed.data, fetchedAt: parsed.fetchedAt };
      return parsed.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedMicrositeSnapshot(data: PublicMicrositeSnapshot): void {
  const fetchedAt = Date.now();
  micrositeCache = { data, fetchedAt };
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(MICROSITE_CACHE_KEY, JSON.stringify({ data, fetchedAt }));
  } catch {
    // ignore quota errors
  }
}

export async function fetchPublicMicrositeState(): Promise<PublicMicrositeSnapshot> {
  if (cachedDb) return cachedDb;
  const fresh = readCachedMicrositeSnapshot();
  if (fresh) return fresh;

  if (!micrositePromise) {
    micrositePromise = (async () => {
      try {
        const snap = await loadPublicMicrositeStateFromFirestore();
        if (snap && snap.events.length > 0) {
          writeCachedMicrositeSnapshot(snap);
          return snap;
        }
      } catch {
        // Fallback below
      }

      try {
        const res = await fetch("/api/v1/state");
        if (res.ok) {
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("application/json")) {
            const db = (await res.json()) as DatabaseState;
            writeCachedMicrositeSnapshot(db);
            return db;
          }
        }
      } catch {
        // API middleware unavailable
      }

      const fallback = createInitialSeed();
      writeCachedMicrositeSnapshot(fallback);
      return fallback;
    })().finally(() => {
      micrositePromise = null;
    });
  }

  return micrositePromise;
}

const OFFLINE_DB_SNAPSHOT_KEY = "aayojon_offline_wallet_snapshot_v1";

const LEGACY_DEMO_PROFILE_IDS = new Set([
  "usr-attendee-rafiq",
  "usr-org-nusrat",
  "usr-org-tanvir",
  "usr-staff-mehedi",
  "usr-sponsor-farhana",
  "usr-superadmin",
  "usr-admin-tariq",
  "usr-venue-kamal",
  "usr-vendor-tariq",
]);

function stripLegacyDemoProfiles(profiles: Profile[] | undefined): Profile[] {
  return (profiles || []).filter((p) => !LEGACY_DEMO_PROFILE_IDS.has(p.id));
}

function loadOfflineWalletSnapshot(): Partial<DatabaseState> | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(OFFLINE_DB_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    if (Array.isArray(parsed.profiles)) {
      parsed.profiles = stripLegacyDemoProfiles(parsed.profiles);
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveOfflineWalletSnapshot(db: DatabaseState): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const snapshot = {
      profiles: db.profiles,
      organizations: db.organizations,
      categories: db.categories,
      venues: db.venues,
      events: db.events,
      ticket_types: db.ticket_types,
      registrations: db.registrations,
      orders: db.orders,
      tickets: db.tickets,
      check_ins: db.check_ins,
      platform_payment_accounts: db.platform_payment_accounts,
    };
    window.localStorage.setItem(OFFLINE_DB_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function emitDbUpdated(): void {
  if (cachedDb) {
    saveOfflineWalletSnapshot(cachedDb);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("aayojon:db-updated"));
  }
}

export function subscribeToDbChanges(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("aayojon:db-updated", listener);
  return () => window.removeEventListener("aayojon:db-updated", listener);
}

const NOTIFICATIONS_STORAGE_KEY = "aayojon_notifications_v1";

function loadLocalNotifications(): NotificationJob[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as NotificationJob[]) : [];
  } catch {
    return [];
  }
}

function saveLocalNotifications(notifications: NotificationJob[]): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

function resolveEventCoverUrl(e: EventRecord, db: Partial<DatabaseState>): string | undefined {
  if (e.cover_image_url && e.cover_image_url.trim()) {
    return e.cover_image_url.trim();
  }
  const media = db.event_media?.find(
    (m) => m.event_id === e.id && m.media_type === "COVER" && /^https?:\/\//i.test(m.storage_key)
  );
  return media?.storage_key;
}

const VENUE_REQUESTS_STORAGE_KEY = "aayojon_venue_requests_v1";

function loadLocalVenueRequests(): any[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(VENUE_REQUESTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as any[]) : [];
  } catch {
    return [];
  }
}

function saveLocalVenueRequests(rfqs: any[]): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(VENUE_REQUESTS_STORAGE_KEY, JSON.stringify(rfqs));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchDatabaseState(): Promise<DatabaseState> {
  if (cachedDb) return cachedDb;
  if (!dbFetchPromise) {
    dbFetchPromise = (async () => {
      // 1. Try Firebase Cloud Firestore first (live DB)
      try {
        const firestoreState = await loadFirestoreState();
        if (firestoreState && firestoreState.events && firestoreState.events.length > 0) {
          cachedDb = firestoreState;
        }
      } catch (err) {
        console.warn("[ClientApi] Firestore fetch failed, trying API middleware:", err);
      }

      // 2. Try Local API Middleware if running and firestore didn't populate
      if (!cachedDb) {
        try {
          const res = await fetch("/api/v1/state");
          if (res.ok) {
            const db = await res.json();
            cachedDb = db;
          }
        } catch {
          // API middleware not reachable (e.g. static hosting)
        }
      }

      // 3. Fallback to Offline Wallet Snapshot or Initial Seed State (never include demo users)
      if (!cachedDb) {
        const seed = createInitialSeed();
        const offlineSnap = loadOfflineWalletSnapshot();
        cachedDb = offlineSnap ? { ...seed, ...offlineSnap } : seed;
        cachedDb.profiles = stripLegacyDemoProfiles(cachedDb.profiles);
      } else {
        cachedDb.profiles = stripLegacyDemoProfiles(cachedDb.profiles);
      }

      // 4. Attach active session profile if present so user is immediately in DB
      try {
        if (typeof window !== "undefined" && cachedDb) {
          const raw = localStorage.getItem("aayojon_user_session");
          if (raw) {
            const user = JSON.parse(raw);
            if (user && (user.uid || user.id)) {
              const uid = user.uid || user.id;
              const exists = cachedDb.profiles.some(
                (p) => p.id === uid || (user.email && p.email?.toLowerCase() === user.email.toLowerCase())
              );
              if (!exists) {
                cachedDb.profiles.unshift({
                  id: uid,
                  email: user.email || "",
                  display_name: user.displayName || user.display_name || user.email?.split("@")[0] || "User",
                  platform_role: user.platform_role || "ATTENDEE",
                  avatar_url: user.photoURL || undefined,
                  phone: user.phone || "",
                  organization_label: user.organization_label || "",
                  mfa_enabled: false,
                  interests: user.interests || [],
                  preferred_city: user.preferred_city || "Dhaka",
                  created_at: user.created_at || new Date().toISOString(),
                });
              }
            }
          }
        }
      } catch {
        // Ignore
      }

      if (cachedDb) {
        const localApps = loadLocalRoleApplications();
        if (localApps.length > 0) {
          const map = new Map<string, RoleApplication>();
          for (const a of cachedDb.role_applications || []) map.set(a.id, a);
          for (const a of localApps) map.set(a.id, a);
          cachedDb.role_applications = Array.from(map.values()).sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        }
        const localRfqs = loadLocalVenueRequests();
        if (localRfqs.length > 0) {
          const cancelledIds = new Set(
            (cachedDb.venue_requests || [])
              .filter((r) => r.status === "CANCELLED")
              .map((r) => r.id)
          );
          const rfqMap = new Map<string, any>();
          for (const r of cachedDb.venue_requests || []) rfqMap.set(r.id, r);
          for (const r of localRfqs) {
            if (!cancelledIds.has(r.id) && r.status !== "CANCELLED") {
              rfqMap.set(r.id, r);
            }
          }
          cachedDb.venue_requests = Array.from(rfqMap.values()).sort((a, b) =>
            String(b.created_at || "").localeCompare(String(a.created_at || ""))
          );
        }
        const localNotifs = loadLocalNotifications();
        if (localNotifs.length > 0) {
          const notifMap = new Map<string, NotificationJob>();
          for (const n of cachedDb.notifications || []) notifMap.set(n.id, n);
          for (const n of localNotifs) notifMap.set(n.id, n);
          cachedDb.notifications = Array.from(notifMap.values()).sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        }
      }

      if (cachedDb) {
        cachedDb.platform_payment_accounts = getEffectivePlatformPaymentAccounts(
          cachedDb.platform_payment_accounts
        );
        saveOfflineWalletSnapshot(cachedDb);
      }

      dbFetchPromise = null;
      return cachedDb;
    })();
  }
  return dbFetchPromise;
}

export async function dispatchStateAction(
  action: string,
  payload: Record<string, unknown> = {},
  actorUserId?: string
): Promise<any> {
  let resultData: any = null;
  if (!cachedDb) {
    try {
      cachedDb = await fetchDatabaseState();
    } catch {
      cachedDb = createInitialSeed();
    }
  }
  const firebaseActive = isFirebaseConfigured();

  // 1. Send to server API middleware if available (only overwrite cachedDb when running pure local/no-Firebase mode)
  try {
    const res = await fetch("/api/v1/state", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(actorUserId ? { "X-Actor-User-Id": actorUserId } : {}),
      },
      body: JSON.stringify({ action, actorUserId, payload }),
    });
    if (res.ok) {
      const data = await res.json();
      resultData = data;
      if (data.data && !firebaseActive) cachedDb = data.data;
    }
  } catch {
    // API middleware not reachable
  }

  // 2. Sync directly to Cloud Firestore
  try {
    if (action === "CREATE_EVENT_DRAFT") {
      const p = payload as any;
      const dbSnapshot = cachedDb || (await fetchDatabaseState().catch(() => createInitialSeed()));
      const eventId = `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const slugBase = (p.title || "event")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const finalSlug = `${slugBase || "event"}-${Math.random().toString(36).slice(2, 6)}`;

      const actorOrg =
        dbSnapshot.organizations.find((o) => o.owner_id === actorUserId) ||
        dbSnapshot.organizations.find((o) =>
          dbSnapshot.organization_members.some(
            (m) => m.organization_id === o.id && m.user_id === actorUserId && m.status === "ACTIVE"
          )
        );
      const resolvedOrgId = p.organizationId || actorOrg?.id || "";

      let resolvedCname = generateUniqueEventCname(finalSlug, dbSnapshot.events);
      if (typeof p.customCname === "string" && p.customCname.trim()) {
        const checked = normalizeCustomCname(p.customCname);
        if (!checked.valid) {
          throw new Error(checked.error || "Invalid custom CNAME.");
        }
        const conflict = dbSnapshot.events.some(
          (e) => (e.custom_cname || defaultEventCname(e.slug)).toLowerCase() === checked.value
        );
        if (conflict) {
          throw new Error(`CNAME ${checked.value} is already assigned to another event.`);
        }
        resolvedCname = checked.value;
      }

      const newEvent: EventRecord = {
        id: eventId,
        organization_id: resolvedOrgId,
        organizer_user_id: p.organizerUserId || actorUserId,
        category_id: p.categoryId || "cat-tech",
        venue_id: null,
        title: p.title || "Untitled Event",
        slug: finalSlug,
        custom_cname: resolvedCname,
        cname_target: PLATFORM_CNAME_TARGET,
        cname_status: isPlatformSubdomain(resolvedCname) ? "ACTIVE" : "PENDING_DNS",
        tagline: p.description ? p.description.slice(0, 100) : "",
        description: p.description || "",
        status: "DRAFT",
        visibility: "PUBLIC",
        starts_at: p.startsAt || new Date().toISOString(),
        ends_at: p.endsAt || new Date(Date.now() + 86400000).toISOString(),
        timezone: "Asia/Dhaka",
        capacity: Number(p.capacity) || 100,
        is_online: Boolean(p.isOnline),
        cover_gradient: "from-blue-600 to-indigo-900",
        cover_image_url:
          typeof p.coverImageUrl === "string" && p.coverImageUrl.trim()
            ? p.coverImageUrl.trim()
            : undefined,
        banner_image_url:
          typeof p.bannerImageUrl === "string" && p.bannerImageUrl.trim()
            ? p.bannerImageUrl.trim()
            : undefined,
        brand_theme: p.brandTheme || "#2563eb",
        agenda: [],
        speakers: [],
        tags: ["tech", "bangladesh"],
        package_code: null,
        commission_bps: 500,
        is_featured: false,
        views_count: 0,
        saves_count: 0,
        refund_policy: "Standard 7-day refund policy",
        contact_email: "organizer@ayojon.select",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const ticketTypes: TicketType[] = (p.ticketTypes || []).map((t: any, idx: number) => ({
        id: `tkt-type-${Date.now().toString(36)}-${idx}`,
        event_id: eventId,
        name: t.name || "General Admission",
        description: t.description || "Official event admission pass",
        price_minor: t.priceMinor || 0,
        currency: "BDT",
        capacity: t.capacity || 100,
        sold_count: 0,
        sales_start: new Date().toISOString(),
        sales_end: p.endsAt || new Date(Date.now() + 86400000).toISOString(),
      }));

      await saveEventToFirestore(newEvent, ticketTypes);

      if (!cachedDb) {
        cachedDb = createInitialSeed();
      }
      cachedDb.events = [newEvent, ...cachedDb.events.filter((e) => e.id !== eventId)];
      if (ticketTypes.length > 0) {
        cachedDb.ticket_types = [...ticketTypes, ...cachedDb.ticket_types];
      }

      resultData = {
        success: true,
        data: { ...cachedDb },
        result: { id: eventId, title: newEvent.title, slug: newEvent.slug },
      };
    } else if (action === "PUBLISH_WITH_COMMISSION") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const ev = db.events.find((e) => e.id === p.eventId);
      if (!ev) {
        throw new Error("Event not found.");
      }
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const org = db.organizations.find((o) => o.id === ev.organization_id);
      const isAuthorized =
        ev.organizer_user_id === actorUserId ||
        org?.owner_id === actorUserId ||
        db.organization_members.some(
          (m) =>
            m.organization_id === ev.organization_id &&
            m.user_id === actorUserId &&
            (m.role === "OWNER" || m.role === "EVENT_MANAGER") &&
            m.status === "ACTIVE"
        );
      if (!isAdminActor && !isAuthorized) {
        throw new Error("Only the event organizer or Platform Admin can publish this event.");
      }

      const now = new Date().toISOString();
      await updateEventStatusInFirestore(ev.id, {
        status: "PUBLISHED",
        package_code: "COMMISSION_5",
        commission_bps: 500,
        updated_at: now,
      });
      ev.status = "PUBLISHED";
      ev.package_code = "COMMISSION_5";
      ev.commission_bps = 500;
      ev.updated_at = now;

      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "EVENT_PUBLISHED_COMMISSION_5",
        resource_type: "events",
        resource_id: ev.id,
        metadata: { package_code: "COMMISSION_5", commission_bps: 500 },
        created_at: now,
      });

      cachedDb = db;
      resultData = {
        success: true,
        data: { ...db },
        result: { id: ev.id, status: "PUBLISHED", package_code: "COMMISSION_5", commission_bps: 500 },
      };
    } else if (action === "SUBMIT_PACKAGE_PAYMENT" || action === "PURCHASE_PACKAGE_AND_VERIFY") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const ev = db.events.find((e) => e.id === p.eventId);
      if (!ev) {
        throw new Error("Target event not found.");
      }
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const org = db.organizations.find((o) => o.id === ev.organization_id);
      const isAuthorized =
        ev.organizer_user_id === actorUserId ||
        org?.owner_id === actorUserId ||
        db.organization_members.some(
          (m) =>
            m.organization_id === ev.organization_id &&
            m.user_id === actorUserId &&
            (m.role === "OWNER" || m.role === "EVENT_MANAGER") &&
            m.status === "ACTIVE"
        );
      if (!isAdminActor && !isAuthorized) {
        throw new Error("Only the event organizer or Platform Admin can submit hosting payments.");
      }

      const packageCode = p.packageCode as PackageCode;
      if (!["BASIC", "PROMOTED", "PLUS", "PREMIUM", "FEATURED_ADDON"].includes(packageCode)) {
        throw new Error(`Invalid hosting package code: ${String(packageCode || "")}`);
      }
      const trxId = String(p.trxId || "").trim().toUpperCase();
      if (trxId.length < 4) {
        throw new Error("Please enter a valid payment Transaction ID (at least 4 characters).");
      }
      const provider = (p.provider || "BKASH_SANDBOX") as PaymentProvider;
      const senderNumber = String(p.senderNumber || "").trim();
      if ((provider === "BKASH_SANDBOX" || provider === "NAGAD_SANDBOX") && senderNumber.length < 6) {
        throw new Error(`Please enter the sender wallet number used for ${provider.replace("_SANDBOX", "")}.`);
      }

      const pkg = db.packages.find((x) => x.code === packageCode);
      const priceMinor = pkg?.price_minor ?? PACKAGE_FALLBACK_PRICE_MINOR[packageCode] ?? 79900;
      const isAddon = packageCode === "FEATURED_ADDON" || Boolean(pkg?.is_addon);
      const now = new Date().toISOString();
      const orderId = `ord-pkg-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`;

      const order: Order = {
        id: orderId,
        buyer_user_id: actorUserId || null,
        event_id: ev.id,
        order_type: isAddon ? "PROMOTION" : "PACKAGE",
        package_code: packageCode,
        status: "AWAITING_VERIFICATION",
        subtotal_minor: priceMinor,
        fee_minor: 0,
        total_minor: priceMinor,
        currency: "BDT",
        idempotency_key: `pkg-${ev.id}-${packageCode}-${Date.now().toString(36)}`,
        attendee_name: actor?.display_name || org?.name || "Event Organizer",
        attendee_email: actor?.email || ev.contact_email || "organizer@ayojon.select",
        attendee_phone: senderNumber || actor?.phone || "",
        payment_provider: provider,
        payment_reference: trxId,
        sender_number: senderNumber || undefined,
        payment_submitted_at: now,
        created_at: now,
      };

      await saveOrderToFirestore(order);
      db.orders = [order, ...db.orders.filter((o) => o.id !== order.id)];

      // Notify Platform Admins to verify hosting payment
      const adminProfiles = db.profiles.filter(
        (pr) => pr.platform_role === "ADMIN" || pr.platform_role === "SUPER_ADMIN"
      );
      db.notifications = db.notifications || [];
      for (const adminProf of adminProfiles) {
        const adminNotif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: adminProf.id,
          destination: adminProf.email,
          channel: "EMAIL",
          template: "PAYMENT_VERIFICATION_REQUIRED",
          subject: `Hosting payment proof submitted: ${packageCode} (${trxId}) for "${ev.title}"`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-pkg-${order.id}-${adminProf.id}`,
          sent_at: null,
          read_at: null,
          action_url: "/admin",
          created_at: now,
        };
        db.notifications.unshift(adminNotif);
        await saveNotificationToFirestore(adminNotif);
      }
      saveLocalNotifications(db.notifications);

      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "PACKAGE_PAYMENT_SUBMITTED",
        resource_type: "orders",
        resource_id: order.id,
        metadata: {
          eventId: ev.id,
          packageCode,
          provider,
          trxId,
          amountMinor: priceMinor,
        },
        created_at: now,
      });

      cachedDb = db;
      resultData = {
        success: true,
        data: { ...db },
        result: order,
      };
    } else if (action === "PUBLISH_EVENT") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const ev = db.events.find((e) => e.id === p.eventId);
      if (!ev) {
        throw new Error("Event not found.");
      }
      const hasPaidEntitlement =
        (ev.package_code && ["BASIC", "PROMOTED", "PLUS", "PREMIUM", "COMMISSION_5"].includes(ev.package_code)) ||
        (db.orders || []).some(
          (o) => o.event_id === ev.id && o.order_type === "PACKAGE" && o.status === "PAID"
        );
      if (!hasPaidEntitlement) {
        throw new Error(
          "Publication blocked: Please select a hosting plan (with admin payment verification) or choose Pay-As-You-Go 5% commission."
        );
      }
      const pkgToApply = ev.package_code || "BASIC";
      const bpsToApply = getCommissionBpsForPackage(pkgToApply, ev.commission_bps);
      const now = new Date().toISOString();
      await updateEventStatusInFirestore(ev.id, {
        status: "PUBLISHED",
        package_code: pkgToApply,
        commission_bps: bpsToApply,
        updated_at: now,
      });
      ev.status = "PUBLISHED";
      ev.package_code = pkgToApply;
      ev.commission_bps = bpsToApply;
      ev.updated_at = now;
      cachedDb = db;
      resultData = {
        success: true,
        data: { ...db },
        result: { id: ev.id, status: "PUBLISHED" },
      };
    } else if (action === "VERIFY_PENDING_ORDER_WEBHOOK" || action === "PURCHASE_TICKET") {
      const p = payload as any;
      if (p.orderId && cachedDb) {
        const order = cachedDb.orders.find((o) => o.id === p.orderId);
        if (order) {
          await saveOrderToFirestore(order);
          const regs = cachedDb.registrations.filter((r) => r.order_id === p.orderId);
          const regIds = new Set(regs.map((r) => r.id));
          const tickets = cachedDb.tickets.filter((t) => regIds.has(t.registration_id));
          for (const t of tickets) {
            await saveTicketToFirestore(t);
          }
        }
      }
    } else if (action === "REGISTER_FREE" || action === "BUY_TICKET") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const ticketType =
        cachedDb.ticket_types.find((t) => t.id === p.ticketTypeId) ||
        cachedDb.ticket_types.find((t) => t.event_id === p.eventId);
      const isPaid = action === "BUY_TICKET";
      const orderId = isPaid
        ? `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
        : null;
      const regId = `reg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const ticketId = `tkt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const qrToken = `AAYOJON-TKT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      const attendeeName = (p.attendeeName || "Attendee").trim();
      const attendeeEmail = (p.attendeeEmail || "attendee@ayojon.select").trim().toLowerCase();

      let newOrder: Order | null = null;
      if (isPaid && orderId) {
        const subtotal = ticketType ? ticketType.price_minor : 0;
        newOrder = {
          id: orderId,
          buyer_user_id: actorUserId || null,
          event_id: p.eventId,
          order_type: "TICKET",
          status: "PAID",
          subtotal_minor: subtotal,
          fee_minor: 0,
          total_minor: subtotal,
          currency: "BDT",
          idempotency_key: `client-${orderId}`,
          attendee_name: attendeeName,
          attendee_email: attendeeEmail,
          attendee_phone: p.phone || "",
          created_at: now,
        };
        cachedDb.orders = [newOrder, ...cachedDb.orders];
      }

      const newReg: Registration = {
        id: regId,
        order_id: orderId,
        event_id: p.eventId,
        user_id: actorUserId || null,
        ticket_type_id: ticketType?.id || (isPaid ? "tt-gen" : "tt-free"),
        attendee_name: attendeeName,
        attendee_email: attendeeEmail,
        attendee_phone: p.phone || "",
        institute_or_company: p.instituteOrCompany || "",
        marketing_consent: false,
        status: "CONFIRMED",
        created_at: now,
      };

      const newTicket: TicketRecord = {
        id: ticketId,
        registration_id: regId,
        event_id: p.eventId,
        ticket_type_id: newReg.ticket_type_id,
        attendee_name: attendeeName,
        attendee_email: attendeeEmail,
        ticket_type_name: ticketType?.name || (isPaid ? "General Admission" : "Free Pass"),
        qr_token: qrToken,
        token_hash: await browserSha256(qrToken),
        status: "VALID",
        issued_at: now,
      };

      cachedDb.registrations = [newReg, ...cachedDb.registrations];
      cachedDb.tickets = [newTicket, ...cachedDb.tickets];
      if (ticketType) {
        ticketType.sold_count = (ticketType.sold_count || 0) + 1;
      }

      if (newOrder) await saveOrderToFirestore(newOrder);
      await saveRegistrationToFirestore(newReg);
      await saveTicketToFirestore(newTicket);

      resultData = {
        success: true,
        data: { ...cachedDb },
        result: newOrder ? { order: newOrder, registration: newReg, ticket: newTicket } : { registration: newReg, ticket: newTicket },
      };
    } else if (action === "SUBMIT_VENUE_RFQ" || action === "CREATE_VENUE_RFQ") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const rfqId = p.id || `rfq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();

      // Auto-match Venue Providers & Service Vendors by city when target_provider_ids is empty
      let targetProviderIds: string[] = Array.isArray(p.target_provider_ids)
        ? p.target_provider_ids.filter(Boolean)
        : [];

      if (targetProviderIds.length === 0) {
        const reqCity = String(p.location_requirements?.city || "Dhaka").toLowerCase();
        const matchedVenues = (cachedDb.venue_profiles || []).filter(
          (v) => v.city?.toLowerCase() === reqCity
        );
        const venuePool =
          matchedVenues.length > 0 ? matchedVenues : (cachedDb.venue_profiles || []);
        const matchedVendors = (cachedDb.vendor_services || []).filter((vs) =>
          (vs.cities_served || []).some((c) => c.toLowerCase() === reqCity)
        );
        const vendorPool =
          matchedVendors.length > 0 ? matchedVendors : (cachedDb.vendor_services || []);

        const matchedIds = new Set<string>();
        venuePool.slice(0, 3).forEach((v) => {
          if (v.owner_user_id) matchedIds.add(v.owner_user_id);
        });
        vendorPool.slice(0, 2).forEach((vs) => {
          if (vs.vendor_user_id) matchedIds.add(vs.vendor_user_id);
        });
        targetProviderIds = Array.from(matchedIds);
      }

      const newRfq: any = {
        ...p,
        id: rfqId,
        organizer_user_id: p.organizer_user_id || actorUserId || "usr-org-current",
        target_provider_ids: targetProviderIds,
        status: "SUBMITTED",
        created_at: now,
        updated_at: now,
      };
      cachedDb.venue_requests = cachedDb.venue_requests || [];
      cachedDb.venue_requests = [newRfq, ...cachedDb.venue_requests.filter((r) => r.id !== rfqId)];
      saveLocalVenueRequests(cachedDb.venue_requests);

      // Dispatch notifications directly to matched Venue & Vendor providers
      cachedDb.notifications = cachedDb.notifications || [];
      const createdRfqNotifs: NotificationJob[] = [];
      for (const providerId of targetProviderIds) {
        const prof = cachedDb.profiles.find((pr) => pr.id === providerId);
        const notif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: providerId,
          destination: prof?.email || providerId,
          channel: "EMAIL",
          template: "NEW_RFQ_RECEIVED",
          subject: `New RFQ (${rfqId}): ${newRfq.event_title || "Event Inquiry"} — Submit Quotation`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-rfq-${rfqId}-${providerId}`,
          sent_at: null,
          read_at: null,
          action_url: "/provider",
          created_at: now,
        };
        cachedDb.notifications.unshift(notif);
        createdRfqNotifs.push(notif);
      }
      saveLocalNotifications(cachedDb.notifications);

      await saveVenueRequestToFirestore(newRfq);
      await Promise.all(createdRfqNotifs.map(saveNotificationToFirestore));
      resultData = {
        success: true,
        data: { ...cachedDb },
        result: newRfq,
      };
    } else if (action === "SUBMIT_PROVIDER_QUOTATION") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const quoteId = p.id || `qt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const newQuote: any = {
        ...p,
        id: quoteId,
        provider_user_id: p.provider_user_id || actorUserId || "usr-venue-kamal",
        status: "SUBMITTED",
        created_at: p.created_at || now,
        updated_at: now,
      };
      cachedDb.quotations = cachedDb.quotations || [];
      cachedDb.quotations = [newQuote, ...cachedDb.quotations.filter((q) => q.id !== quoteId)];
      await saveQuotationToFirestore(newQuote);

      const rfq = (cachedDb.venue_requests || []).find((r) => r.id === newQuote.rfq_id);
      if (rfq?.organizer_user_id) {
        const orgProfile = cachedDb.profiles.find((pr) => pr.id === rfq.organizer_user_id);
        const notif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: rfq.organizer_user_id,
          destination: orgProfile?.email || rfq.organizer_user_id,
          channel: "EMAIL",
          template: "QUOTATION_RECEIVED",
          subject: `New quotation (${quoteId}) from ${newQuote.provider_name || "Provider"} for ${rfq.event_title}`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-qt-${quoteId}`,
          sent_at: null,
          read_at: null,
          action_url: "/organizer",
          created_at: now,
        };
        cachedDb.notifications = [notif, ...(cachedDb.notifications || [])];
        saveLocalNotifications(cachedDb.notifications);
        await saveNotificationToFirestore(notif);
      }

      resultData = {
        success: true,
        data: { ...cachedDb },
        result: newQuote,
      };
    } else if (action === "BOOK_VENUE_ESCROW" || action === "CREATE_VENUE_BOOKING") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const bookingId = p.id || `vb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const matchedVenue = p.venue_id
        ? (cachedDb.venue_profiles || []).find((v) => v.id === p.venue_id)
        : undefined;
      const resolvedProviderId = p.provider_user_id || matchedVenue?.owner_user_id || "usr-venue-kamal";
      const newBooking: any = {
        ...p,
        id: bookingId,
        provider_user_id: resolvedProviderId,
        status: p.status || "CONFIRMED",
        created_at: p.created_at || now,
        updated_at: now,
      };
      cachedDb.venue_bookings = cachedDb.venue_bookings || [];
      cachedDb.venue_bookings = [newBooking, ...cachedDb.venue_bookings.filter((b) => b.id !== bookingId)];
      await saveVenueBookingToFirestore(newBooking);

      if (newBooking.accepted_quotation_id) {
        const acceptedQuote = (cachedDb.quotations || []).find(
          (q) => q.id === newBooking.accepted_quotation_id
        );
        if (acceptedQuote) {
          acceptedQuote.status = "ACCEPTED";
          acceptedQuote.updated_at = now;
          await saveQuotationToFirestore(acceptedQuote);
        }
      }

      if (resolvedProviderId) {
        const provProfile = cachedDb.profiles.find((pr) => pr.id === resolvedProviderId);
        const notif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: resolvedProviderId,
          destination: provProfile?.email || resolvedProviderId,
          channel: "EMAIL",
          template: "VENUE_BOOKING_CONFIRMED",
          subject: `Venue booking ${bookingId} for ${p.venue_name || p.event_title || "your space"} on ${p.booking_date || p.event_date || "selected date"}`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-vb-${bookingId}`,
          sent_at: null,
          read_at: null,
          action_url: "/provider",
          created_at: now,
        };
        cachedDb.notifications = [notif, ...(cachedDb.notifications || [])];
        saveLocalNotifications(cachedDb.notifications);
        await saveNotificationToFirestore(notif);
      }

      resultData = {
        success: true,
        data: { ...cachedDb },
        result: newBooking,
      };
    } else if (action === "SEND_RFQ_MESSAGE") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const now = new Date().toISOString();
      const msg: RFQMessage = {
        id: p.id || `msg-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        rfq_id: p.rfq_id,
        quotation_id: p.quotation_id,
        sender_user_id: p.sender_user_id || actorUserId || "usr-org-nusrat",
        sender_role: p.sender_role === "PROVIDER" ? "PROVIDER" : "ORGANIZER",
        message_text: String(p.message_text || "").trim(),
        read: false,
        created_at: p.created_at || now,
      };
      if (msg.message_text) {
        cachedDb.rfq_messages = [...(cachedDb.rfq_messages || []), msg];
        await saveRfqMessageToFirestore(msg);

        const rfq = (cachedDb.venue_requests || []).find((r) => r.id === msg.rfq_id);
        const recipientIds =
          msg.sender_role === "ORGANIZER"
            ? (rfq?.target_provider_ids || []).slice(0, 3)
            : rfq?.organizer_user_id
            ? [rfq.organizer_user_id]
            : [];
        const createdMsgNotifs: NotificationJob[] = [];
        for (const uid of recipientIds) {
          if (!uid || uid === msg.sender_user_id) continue;
          const recipient = cachedDb.profiles.find((pr) => pr.id === uid);
          const notif: NotificationJob = {
            id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
            user_id: uid,
            destination: recipient?.email || uid,
            channel: "EMAIL",
            template: "RFQ_MESSAGE_RECEIVED",
            subject: `New RFQ message on ${rfq?.event_title || msg.rfq_id}`,
            status: "QUEUED",
            retry_count: 0,
            idempotency_key: `notif-msg-${msg.id}-${uid}`,
            sent_at: null,
            read_at: null,
            action_url: msg.sender_role === "ORGANIZER" ? "/provider" : "/organizer",
            created_at: now,
          };
          cachedDb.notifications = [notif, ...(cachedDb.notifications || [])];
          createdMsgNotifs.push(notif);
        }
        if (createdMsgNotifs.length > 0) {
          saveLocalNotifications(cachedDb.notifications);
          await Promise.all(createdMsgNotifs.map(saveNotificationToFirestore));
        }
      }
      resultData = { success: true, data: { ...cachedDb }, result: msg };
    } else if (action === "SUBMIT_SPONSOR_INQUIRY") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const now = new Date().toISOString();
      const budgetMinor =
        typeof p.budget_minor === "number"
          ? p.budget_minor
          : Math.round(Number(p.budgetBDT || 0) * 100);
      const inquiry: SponsorInquiry = {
        id: p.id || `spn-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        sponsor_user_id: p.sponsorUserId || actorUserId || "usr-sponsor-farhana",
        sponsor_name: String(p.sponsorName || "Sponsor Representative"),
        company_name: String(p.companyName || "Corporate Partner"),
        contact_email: String(p.contactEmail || "sponsor@ayojon.select"),
        event_id: String(p.eventId || ""),
        budget_minor: budgetMinor,
        placement_tier: (p.placementTier || "GOLD_BOOTH") as SponsorInquiry["placement_tier"],
        message: String(p.message || ""),
        status: "PENDING",
        created_at: now,
      };
      cachedDb.sponsor_inquiries = [
        inquiry,
        ...(cachedDb.sponsor_inquiries || []).filter((s) => s.id !== inquiry.id),
      ];
      await saveSponsorInquiryToFirestore(inquiry);

      const ev = cachedDb.events.find((e) => e.id === inquiry.event_id);
      const org = ev ? cachedDb.organizations.find((o) => o.id === ev.organization_id) : undefined;
      const recipientIds = new Set<string>();
      if (ev?.organizer_user_id) recipientIds.add(ev.organizer_user_id);
      if (org?.owner_id) recipientIds.add(org.owner_id);
      const createdSpnNotifs: NotificationJob[] = [];
      for (const uid of recipientIds) {
        const prof = cachedDb.profiles.find((pr) => pr.id === uid);
        const notif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: uid,
          destination: prof?.email || uid,
          channel: "EMAIL",
          template: "SPONSOR_INQUIRY_RECEIVED",
          subject: `New sponsorship bid (${inquiry.company_name}) for ${ev?.title || inquiry.event_id}`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-spn-${inquiry.id}-${uid}`,
          sent_at: null,
          read_at: null,
          action_url: "/organizer",
          created_at: now,
        };
        cachedDb.notifications = [notif, ...(cachedDb.notifications || [])];
        createdSpnNotifs.push(notif);
      }
      if (createdSpnNotifs.length > 0) {
        saveLocalNotifications(cachedDb.notifications);
        await Promise.all(createdSpnNotifs.map(saveNotificationToFirestore));
      }
      resultData = { success: true, data: { ...cachedDb }, result: inquiry };
    } else if (action === "REVIEW_SPONSOR_INQUIRY") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const inquiry = (cachedDb.sponsor_inquiries || []).find((s) => s.id === p.inquiryId);
      if (inquiry) {
        const now = new Date().toISOString();
        inquiry.status = p.status === "APPROVED" ? "APPROVED" : "DECLINED";
        await saveSponsorInquiryToFirestore(inquiry);
        const ev = cachedDb.events.find((e) => e.id === inquiry.event_id);
        const notif: NotificationJob = {
          id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          user_id: inquiry.sponsor_user_id,
          destination: inquiry.contact_email,
          channel: "EMAIL",
          template: "SPONSOR_INQUIRY_REVIEWED",
          subject: `Your sponsorship proposal for ${ev?.title || inquiry.event_id} was ${inquiry.status.toLowerCase()}.`,
          status: "QUEUED",
          retry_count: 0,
          idempotency_key: `notif-spn-rev-${inquiry.id}-${inquiry.status}`,
          sent_at: null,
          read_at: null,
          action_url: "/sponsor",
          created_at: now,
        };
        cachedDb.notifications = [notif, ...(cachedDb.notifications || [])];
        saveLocalNotifications(cachedDb.notifications);
        await saveNotificationToFirestore(notif);
      }
      resultData = { success: true, data: { ...cachedDb }, result: inquiry };
    } else if (action === "CREATE_CAMPAIGN_LINK") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const link: CampaignLink = {
        id: `cmp-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        event_id: p.eventId || "",
        code: String(p.code || "REF").trim().toUpperCase(),
        source: String(p.source || "direct"),
        medium: String(p.medium || "social"),
        campaign: String(p.campaign || "promo"),
        clicks: 0,
        conversions: 0,
        revenue_minor: 0,
        created_by: actorUserId || "usr-org-nusrat",
        created_at: new Date().toISOString(),
      };
      cachedDb.campaign_links = [link, ...(cachedDb.campaign_links || [])];
      await saveCampaignLinkToFirestore(link);
      resultData = { success: true, data: { ...cachedDb }, result: link };
    } else if (action === "TRANSFER_TICKET") {
      const p = payload as any;
      const transferred = await clientTransferTicket({
        ticketId: p.ticketId,
        actorUserId: actorUserId || "",
        actorEmail: p.actorEmail,
        recipientName: p.recipientName,
        recipientEmail: p.recipientEmail,
        recipientPhone: p.recipientPhone,
      });
      resultData = { success: true, data: { ...(cachedDb || createInitialSeed()) }, result: transferred };
    } else if (action === "JOIN_WAITLIST") {
      const p = payload as any;
      const reg = await clientJoinEventWaitlist({
        eventId: p.eventId,
        ticketTypeId: p.ticketTypeId,
        userId: p.userId || actorUserId || null,
        attendeeName: p.attendeeName,
        attendeeEmail: p.attendeeEmail,
        attendeePhone: p.attendeePhone,
      });
      resultData = { success: true, data: { ...(cachedDb || createInitialSeed()) }, result: reg };
    } else if (action === "SUBMIT_ABUSE_REPORT") {
      const p = payload as any;
      const rep = await clientSubmitAbuseReport({
        eventId: p.eventId,
        reporterId: actorUserId || p.reporterId || "",
        reporterEmail: p.reporterEmail || "",
        reason: p.reason || "Misleading or fraudulent event",
        details: p.details || "",
      });
      resultData = { success: true, data: { ...(cachedDb || createInitialSeed()) }, result: rep };
    } else if (action === "RESOLVE_ABUSE_REPORT") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const rep = (cachedDb.reports || []).find((r) => r.id === p.reportId);
      if (rep) {
        rep.status = p.status === "RESOLVED" ? "RESOLVED" : "DISMISSED";
        rep.resolution_note = p.note || undefined;
        await saveAbuseReportToFirestore(rep);
      }
      resultData = { success: true, data: { ...cachedDb }, result: rep };
    } else if (action === "MODERATE_EVENT") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const ev = cachedDb.events.find((e) => e.id === p.eventId);
      if (ev) {
        const nextStatus = p.moderationAction === "APPROVE" ? "PUBLISHED" : "SUSPENDED";
        ev.status = nextStatus;
        ev.updated_at = new Date().toISOString();
        await updateEventStatusInFirestore(ev.id, { status: nextStatus });
      }
      resultData = { success: true, data: { ...cachedDb }, result: ev };
    } else if (action === "SAVE_VENUE_PROFILE") {
      const p = payload as any;
      if (!cachedDb) cachedDb = createInitialSeed();
      const venueId = p.id || `vp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const newVp: any = {
        ...p,
        id: venueId,
        updated_at: new Date().toISOString(),
      };
      cachedDb.venue_profiles = cachedDb.venue_profiles || [];
      cachedDb.venue_profiles = [newVp, ...cachedDb.venue_profiles.filter((v) => v.id !== venueId)];
      await saveVenueProfileToFirestore(newVp);
      resultData = {
        success: true,
        data: { ...cachedDb },
        result: newVp,
      };
    } else if (action === "SCAN_TICKET_QR" && !resultData?.result) {
      const p = payload as any;
      if (!cachedDb) cachedDb = await fetchDatabaseState();
      const trimmed = String(p.qrToken || "").trim();
      const hashed = await browserSha256(trimmed);
      const ticket = cachedDb.tickets.find(
        (t) => t.token_hash === hashed || t.qr_token.toLowerCase() === trimmed.toLowerCase()
      );
      if (!ticket) {
        resultData = {
          success: true,
          data: { ...cachedDb },
          result: { result: "INVALID", message: "Unrecognized or forged QR token." },
        };
      } else if (p.eventId && ticket.event_id !== p.eventId) {
        resultData = {
          success: true,
          data: { ...cachedDb },
          result: { result: "INVALID_EVENT", message: "Ticket belongs to a different event.", ticket },
        };
      } else if (ticket.status === "CANCELLED" || ticket.status === "TRANSFERRED") {
        resultData = {
          success: true,
          data: { ...cachedDb },
          result: { result: "CANCELLED", message: `Ticket is ${ticket.status.toLowerCase()} and cannot be used.`, ticket },
        };
      } else if (ticket.status === "USED") {
        const prev = cachedDb.check_ins.find((c) => c.ticket_id === ticket.id);
        resultData = {
          success: true,
          data: { ...cachedDb },
          result: {
            result: "ALREADY_USED",
            message: "Ticket has already been checked in.",
            ticket,
            previousCheckIn: prev
              ? { checkedInAt: prev.checked_in_at, staffName: prev.staff_name }
              : undefined,
          },
        };
      } else {
        const now = new Date().toISOString();
        ticket.status = "USED";
        const staffProfile = cachedDb.profiles.find((pr) => pr.id === actorUserId);
        const newCheckIn: CheckInRecord = {
          id: `chk-${Date.now().toString(36)}`,
          ticket_id: ticket.id,
          event_id: ticket.event_id,
          staff_user_id: actorUserId || "usr-staff-tanvir",
          staff_name: staffProfile?.display_name || "Gate Staff",
          checked_in_at: now,
        };
        cachedDb.check_ins.unshift(newCheckIn);
        await saveTicketToFirestore(ticket);
        await saveCheckInToFirestore(newCheckIn);
        resultData = {
          success: true,
          data: { ...cachedDb },
          result: {
            result: "VALID",
            message: "Check-in confirmed! Gate entry granted.",
            ticket,
            checkedInAt: now,
          },
        };
      }
    } else if (action === "SUBMIT_PAYMENT_PROOF") {
      const p = payload as any;
      const updated = await clientSubmitPaymentProof({
        orderId: p.orderId,
        provider: p.provider || "BKASH_SANDBOX",
        trxId: p.trxId || "",
        senderNumber: p.senderNumber,
      });
      if (cachedDb) {
        resultData = { success: true, data: { ...cachedDb }, result: updated };
      }
    } else if (action === "VERIFY_ORDER_PAYMENT") {
      const p = payload as any;
      const res = await clientVerifyOrderPayment({
        orderId: p.orderId,
        actorUserId: actorUserId || "",
        approve: p.approve !== false,
        reason: p.reason,
      });
      cachedDb = res.db;
      resultData = { success: true, data: { ...res.db }, result: res.order };
    } else if (action === "SUBMIT_ROLE_APPLICATION") {
      const p = payload as any;
      const res = await clientSubmitRoleApplication({
        userId: p.userId || actorUserId || "",
        applicantName: p.applicantName || "",
        applicantEmail: p.applicantEmail || "",
        applicantPhone: p.applicantPhone,
        requestedRole: p.requestedRole,
        organizationName: p.organizationName || "",
        justification: p.justification || "",
        portfolioOrIdRef: p.portfolioOrIdRef,
      });
      cachedDb = res.db;
      resultData = { success: true, data: { ...res.db }, result: res.application };
    } else if (action === "REVIEW_ROLE_APPLICATION") {
      const p = payload as any;
      const res = await clientReviewRoleApplication({
        applicationId: p.applicationId,
        actorUserId: actorUserId || "",
        approve: p.approve !== false,
        reviewNote: p.reviewNote,
      });
      cachedDb = res.db;
      resultData = { success: true, data: { ...res.db }, result: res.application };
    } else if (action === "UPDATE_USER_ROLE") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      if (!isAdminActor) {
        throw new Error("Only Platform Admins can update user roles.");
      }
      const VALID_PLATFORM_ROLES: PlatformRole[] = [
        "ATTENDEE",
        "ORGANIZER_OWNER",
        "EVENT_MANAGER",
        "CHECKIN_STAFF",
        "SPONSOR",
        "VENUE_OWNER",
        "VENDOR",
        "ADMIN",
        "SUPER_ADMIN",
      ];
      const nextRole = p.newRole as PlatformRole;
      if (!VALID_PLATFORM_ROLES.includes(nextRole)) {
        throw new Error(`Invalid role: ${String(p.newRole || "")}`);
      }
      const target = db.profiles.find((pr) => pr.id === p.targetUserId);
      if (!target) {
        throw new Error("Target user profile not found.");
      }
      if (nextRole === "SUPER_ADMIN" && actor?.platform_role !== "SUPER_ADMIN") {
        throw new Error("Only a Super Admin can grant the SUPER_ADMIN role.");
      }
      await updateUserProfileInFirestore(target.id, {
        id: target.id,
        email: target.email,
        display_name: target.display_name,
        platform_role: nextRole,
      });
      target.platform_role = nextRole;
      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Admin",
        actor_role: actor?.platform_role || "ADMIN",
        action: "USER_ROLE_UPDATED",
        resource_type: "profiles",
        resource_id: target.id,
        metadata: { email: target.email, newRole: nextRole },
        created_at: new Date().toISOString(),
      });
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: target };
    } else if (action === "SUSPEND_USER") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      if (!isAdminActor) {
        throw new Error("Only Platform Admins can suspend or reactivate accounts.");
      }
      const target = db.profiles.find((pr) => pr.id === p.targetUserId);
      if (!target) {
        throw new Error("Target user profile not found.");
      }
      if (target.id === actorUserId) {
        throw new Error("You cannot suspend your own signed-in account.");
      }
      const nextStatus: "ACTIVE" | "SUSPENDED" = p.status === "ACTIVE" ? "ACTIVE" : "SUSPENDED";
      await updateUserProfileInFirestore(target.id, {
        id: target.id,
        email: target.email,
        status: nextStatus,
        is_suspended: nextStatus === "SUSPENDED",
      });
      target.status = nextStatus;
      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Admin",
        actor_role: actor?.platform_role || "ADMIN",
        action: nextStatus === "SUSPENDED" ? "USER_SUSPENDED" : "USER_REACTIVATED",
        resource_type: "profiles",
        resource_id: target.id,
        metadata: { email: target.email, status: nextStatus, reason: p.reason || "" },
        created_at: new Date().toISOString(),
      });
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: target };
    } else if (action === "DELETE_USER_PROFILE") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      if (!isAdminActor) {
        throw new Error("Only Platform Admins can delete user profiles.");
      }
      const target = db.profiles.find((pr) => pr.id === p.targetUserId);
      if (!target) {
        throw new Error("Target user profile not found.");
      }
      if (target.id === actorUserId) {
        throw new Error("You cannot delete your own active admin profile.");
      }
      await deleteUserProfileFromFirestore(target.id);
      db.profiles = db.profiles.filter((pr) => pr.id !== target.id);
      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Admin",
        actor_role: actor?.platform_role || "ADMIN",
        action: "USER_PROFILE_DELETED",
        resource_type: "profiles",
        resource_id: target.id,
        metadata: { email: target.email },
        created_at: new Date().toISOString(),
      });
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: { deletedId: target.id } };
    } else if (action === "ADD_ORG_MEMBER") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const org = db.organizations.find((o) => o.id === p.organizationId);
      if (!org) {
        throw new Error("Organization not found.");
      }
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const isOrgOwner =
        org.owner_id === actorUserId ||
        db.organization_members.some(
          (m) =>
            m.organization_id === org.id &&
            m.user_id === actorUserId &&
            m.role === "OWNER" &&
            m.status === "ACTIVE"
        );
      if (!isOrgOwner && !isAdminActor) {
        throw new Error("Only the Organization Owner or Platform Admin can add employees.");
      }

      const normEmail = String(p.email || "").trim().toLowerCase();
      if (!normEmail) {
        throw new Error("Please enter the team member's registered email address.");
      }
      const targetUser = db.profiles.find((pr) => (pr.email || "").toLowerCase() === normEmail);
      if (!targetUser) {
        throw new Error(`No registered Aayojon user found with email ${normEmail}.`);
      }

      const alreadyInThisOrg =
        org.owner_id === targetUser.id ||
        db.organization_members.some(
          (m) =>
            m.organization_id === org.id &&
            m.user_id === targetUser.id &&
            m.status === "ACTIVE"
        );
      if (alreadyInThisOrg) {
        throw new Error("This user is already a member of your organization.");
      }

      const ownsAnotherOrg = db.organizations.some(
        (o) => o.owner_id === targetUser.id && o.id !== org.id
      );
      const activeInAnotherOrg = db.organization_members.some(
        (m) =>
          m.user_id === targetUser.id &&
          m.status === "ACTIVE" &&
          m.organization_id !== org.id
      );
      if (ownsAnotherOrg || activeInAnotherOrg) {
        throw new Error(
          "This user already belongs to another organization. One user cannot belong to multiple organizations."
        );
      }

      const allowedRoles = ["EVENT_MANAGER", "CHECKIN_STAFF", "FINANCE_VIEWER"] as const;
      const memberRole = allowedRoles.includes(p.role) ? p.role : "CHECKIN_STAFF";
      const now = new Date().toISOString();
      const newMember: OrganizationMember = {
        id: `mem-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        organization_id: org.id,
        user_id: targetUser.id,
        role: memberRole,
        status: "ACTIVE",
        created_at: now,
      };
      db.organization_members = [...db.organization_members, newMember];
      await saveOrgMemberToFirestore(newMember, true);

      if (targetUser.platform_role === "ATTENDEE") {
        const nextPlatformRole: PlatformRole =
          memberRole === "CHECKIN_STAFF" ? "CHECKIN_STAFF" : "EVENT_MANAGER";
        await updateUserProfileInFirestore(targetUser.id, {
          id: targetUser.id,
          email: targetUser.email,
          platform_role: nextPlatformRole,
          organization_label: org.name,
        });
        targetUser.platform_role = nextPlatformRole;
        targetUser.organization_label = org.name;
      }

      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "ORG_MEMBER_ADDED",
        resource_type: "organization_members",
        resource_id: newMember.id,
        metadata: { organizationId: org.id, memberUserId: targetUser.id, email: targetUser.email, role: memberRole },
        created_at: now,
      });
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: newMember };
    } else if (action === "REMOVE_ORG_MEMBER") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const member = db.organization_members.find(
        (m) => m.id === p.memberId && (!p.organizationId || m.organization_id === p.organizationId)
      );
      if (!member) {
        throw new Error("Organization member record not found.");
      }
      if (member.role === "OWNER") {
        throw new Error("Cannot remove the primary Organization Owner.");
      }
      const org = db.organizations.find((o) => o.id === member.organization_id);
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const isOrgOwner =
        org?.owner_id === actorUserId ||
        db.organization_members.some(
          (m) =>
            m.organization_id === member.organization_id &&
            m.user_id === actorUserId &&
            m.role === "OWNER" &&
            m.status === "ACTIVE"
        );
      if (!isOrgOwner && !isAdminActor) {
        throw new Error("Only the Organization Owner or Platform Admin can remove employees.");
      }
      await deleteOrgMemberFromFirestore(member.id);
      db.organization_members = db.organization_members.filter((m) => m.id !== member.id);
      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "ORG_MEMBER_REMOVED",
        resource_type: "organization_members",
        resource_id: member.id,
        metadata: { organizationId: member.organization_id, memberUserId: member.user_id },
        created_at: new Date().toISOString(),
      });
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: { removedId: member.id } };
    } else if (action === "CANCEL_VENUE_RFQ") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const rfq = (db.venue_requests || []).find((r) => r.id === p.rfqId);
      if (!rfq) {
        throw new Error("RFQ requirement not found.");
      }
      const actor = db.profiles.find((pr) => pr.id === actorUserId);
      const isAdminActor = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      if (rfq.organizer_user_id !== actorUserId && !isAdminActor) {
        throw new Error("Only the RFQ owner or Platform Admin can withdraw this requirement.");
      }
      rfq.status = "CANCELLED";
      rfq.updated_at = new Date().toISOString();
      await saveVenueRequestToFirestore(rfq);
      const updatedLocal = loadLocalVenueRequests().filter((r) => r.id !== rfq.id);
      saveLocalVenueRequests(updatedLocal);
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: rfq };
    } else if (action === "VERIFY_CUSTOM_DOMAIN") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const org = (db.organizations || []).find((o) => o.id === p.organizationId);
      if (!org) {
        throw new Error("Organization not found.");
      }
      const actor = (db.profiles || []).find((pr) => pr.id === actorUserId);
      const isAdminActor =
        actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const isOrgOwner =
        org.owner_id === actorUserId ||
        (db.organization_members || []).some(
          (m) =>
            m.organization_id === org.id &&
            m.user_id === actorUserId &&
            m.role === "OWNER" &&
            m.status === "ACTIVE"
        );
      if (!isOrgOwner && !isAdminActor) {
        throw new Error("Only the Organization Owner or Platform Admin can configure the custom domain.");
      }

      const rawDomain = typeof p.customDomain === "string" ? p.customDomain.trim() : "";
      if (p.clear === true || !rawDomain) {
        delete org.custom_domain;
        org.custom_domain_status = "NONE";
        org.custom_domain_dns_target = PLATFORM_CNAME_TARGET;
      } else {
        const checked = normalizeCustomCname(rawDomain);
        if (!checked.valid) {
          throw new Error(checked.error || "Invalid custom domain hostname.");
        }
        const duplicateOrg = (db.organizations || []).find(
          (o) =>
            o.id !== org.id &&
            o.custom_domain &&
            o.custom_domain.toLowerCase() === checked.value
        );
        if (duplicateOrg) {
          throw new Error(`Domain ${checked.value} is already assigned to ${duplicateOrg.name}.`);
        }

        org.custom_domain = checked.value;
        org.custom_domain_dns_target = PLATFORM_CNAME_TARGET;

        const simTarget =
          typeof p.simulatedDnsCnameRecord === "string"
            ? p.simulatedDnsCnameRecord.trim().toLowerCase()
            : "";

        if (
          isPlatformSubdomain(checked.value) ||
          p.verifiedViaDns === true ||
          simTarget === PLATFORM_CNAME_TARGET
        ) {
          org.custom_domain_status = "VERIFIED";
        } else if (p.dnsChecked === true) {
          org.custom_domain_status = "ERROR";
        } else {
          org.custom_domain_status = "PENDING_DNS";
        }
      }

      await saveOrganizationToFirestore(org);
      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "CUSTOM_DOMAIN_UPDATED",
        resource_type: "organizations",
        resource_id: org.id,
        metadata: {
          custom_domain: org.custom_domain || null,
          cname_target: org.custom_domain_dns_target,
          status: org.custom_domain_status,
        },
        created_at: new Date().toISOString(),
      });

      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: org };
    } else if (action === "UPDATE_EVENT_CNAME") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const event = (db.events || []).find((e) => e.id === p.eventId);
      if (!event) {
        throw new Error("Event not found.");
      }

      const actor = (db.profiles || []).find((pr) => pr.id === actorUserId);
      const isAdminActor =
        actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const org = (db.organizations || []).find((o) => o.id === event.organization_id);
      const isOrgAuthorized =
        event.organizer_user_id === actorUserId ||
        org?.owner_id === actorUserId ||
        (db.organization_members || []).some(
          (m) =>
            m.organization_id === event.organization_id &&
            m.user_id === actorUserId &&
            (m.role === "OWNER" || m.role === "EVENT_MANAGER") &&
            m.status === "ACTIVE"
        );
      if (!isAdminActor && !isOrgAuthorized) {
        throw new Error("Only the event organizer or Platform Admin can update this event CNAME.");
      }

      let targetCname: string;
      if (p.resetToDefault === true) {
        targetCname = defaultEventCname(event.slug);
      } else {
        const checked = normalizeCustomCname(typeof p.customCname === "string" ? p.customCname : "");
        if (!checked.valid) {
          throw new Error(checked.error || "Invalid event CNAME hostname.");
        }
        targetCname = checked.value;
      }

      const collision = (db.events || []).find(
        (e) =>
          e.id !== event.id &&
          (e.custom_cname || defaultEventCname(e.slug)).toLowerCase() === targetCname
      );
      if (collision) {
        throw new Error(`CNAME ${targetCname} is already assigned to "${collision.title}".`);
      }

      const now = new Date().toISOString();
      event.custom_cname = targetCname;
      event.cname_target = PLATFORM_CNAME_TARGET;
      if (isPlatformSubdomain(targetCname)) {
        event.cname_status = "ACTIVE";
      } else if (p.verifiedViaDns === true) {
        event.cname_status = "VERIFIED";
      } else if (p.dnsChecked === true) {
        event.cname_status = "ERROR";
      } else {
        event.cname_status = "PENDING_DNS";
      }
      event.updated_at = now;

      await updateEventStatusInFirestore(event.id, {
        custom_cname: event.custom_cname,
        cname_target: event.cname_target,
        cname_status: event.cname_status,
        updated_at: now,
      });

      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: actorUserId || "",
        actor_name: actor?.display_name || "Organizer",
        actor_role: actor?.platform_role || "ORGANIZER_OWNER",
        action: "EVENT_CNAME_UPDATED",
        resource_type: "events",
        resource_id: event.id,
        metadata: {
          custom_cname: event.custom_cname,
          cname_target: event.cname_target,
          cname_status: event.cname_status,
        },
        created_at: now,
      });

      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: event };
    } else if (action === "UPDATE_EVENT") {
      const p = payload as any;
      const db = await fetchDatabaseState();
      const event = (db.events || []).find((e) => e.id === p.eventId);
      if (!event) {
        throw new Error("Event not found.");
      }

      const actor = (db.profiles || []).find((pr) => pr.id === actorUserId);
      const isAdminActor =
        actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
      const org = (db.organizations || []).find((o) => o.id === event.organization_id);
      const isOrgAuthorized =
        event.organizer_user_id === actorUserId ||
        org?.owner_id === actorUserId ||
        (db.organization_members || []).some(
          (m) => m.organization_id === event.organization_id && m.user_id === actorUserId
        );

      if (!isAdminActor && !isOrgAuthorized) {
        throw new Error("You are not authorized to edit this event.");
      }

      const nextTitle = typeof p.title === "string" ? p.title.trim() : event.title;
      if (!nextTitle) {
        throw new Error("Event title cannot be empty.");
      }
      const nextDescription =
        typeof p.description === "string" ? p.description.trim() : event.description;
      const nextCapacity =
        p.capacity !== undefined && Number.isFinite(Number(p.capacity)) && Number(p.capacity) > 0
          ? Math.round(Number(p.capacity))
          : event.capacity;

      if (typeof p.startsAt === "string" && p.startsAt.trim()) {
        const d = new Date(p.startsAt);
        if (!Number.isNaN(d.getTime())) event.starts_at = d.toISOString();
      }
      if (typeof p.endsAt === "string" && p.endsAt.trim()) {
        const d = new Date(p.endsAt);
        if (!Number.isNaN(d.getTime())) event.ends_at = d.toISOString();
      }

      event.title = nextTitle;
      event.description = nextDescription;
      event.tagline = nextDescription ? nextDescription.slice(0, 100) : "";
      event.capacity = nextCapacity;
      if (typeof p.coverImageUrl === "string") {
        event.cover_image_url = p.coverImageUrl.trim() || undefined;
      }
      if (typeof p.bannerImageUrl === "string") {
        event.banner_image_url = p.bannerImageUrl.trim() || undefined;
      }
      event.updated_at = new Date().toISOString();

      await saveEventToFirestore(event);
      cachedDb = db;
      resultData = { success: true, data: { ...db }, result: event };
    }
  } catch (err: any) {
    if (
      [
        "CREATE_EVENT_DRAFT",
        "PUBLISH_WITH_COMMISSION",
        "SUBMIT_PACKAGE_PAYMENT",
        "PURCHASE_PACKAGE_AND_VERIFY",
        "PUBLISH_EVENT",
        "REVIEW_ROLE_APPLICATION",
        "UPDATE_USER_ROLE",
        "SUSPEND_USER",
        "DELETE_USER_PROFILE",
        "VERIFY_ORDER_PAYMENT",
        "ADD_ORG_MEMBER",
        "REMOVE_ORG_MEMBER",
        "CANCEL_VENUE_RFQ",
        "VERIFY_CUSTOM_DOMAIN",
        "UPDATE_EVENT_CNAME",
        "UPDATE_EVENT",
      ].includes(action)
    ) {
      throw err;
    }
    console.warn("[Firestore] Action sync notice:", err?.message);
  }

  if (resultData?.data) {
    cachedDb = resultData.data;
  }
  emitDbUpdated();
  return resultData || { success: true };
}

export function transformDbToCatalog(db: PublicMicrositeSnapshot | DatabaseState): PublicCatalog {
  const events: PublicEvent[] = db.events
    .filter((e) => e.status === "PUBLISHED" && e.visibility === "PUBLIC")
    .map((e) => {
      const venue = e.venue_id ? db.venues.find((v) => v.id === e.venue_id) : undefined;
      const org = db.organizations.find((o) => o.id === e.organization_id);
      const prices = db.ticket_types.filter((t) => t.event_id === e.id).map((t) => t.price_minor);
      return {
        id: e.id,
        slug: e.slug,
        title: e.title,
        tagline: e.tagline,
        categoryId: e.category_id,
        categoryName: db.categories.find((c) => c.id === e.category_id)?.name ?? "Event",
        startsAt: e.starts_at,
        endsAt: e.ends_at,
        city: venue?.city || (e.is_online ? "Online" : "Dhaka"),
        venueName: venue?.name || (e.is_online ? "Online Event" : ((e as any).venue_name || "Dhaka, Bangladesh")),
        isOnline: Boolean(e.is_online),
        lat: venue?.geo_lat ?? null,
        lng: venue?.geo_lng ?? null,
        minPriceMinor: prices.length ? Math.min(...prices) : null,
        organizerName: org?.name ?? "Aayojon Organizer",
        organizerVerified: !!org?.verified_badge,
        isFeatured: Boolean(e.is_featured),
        popularity: e.views_count || 100,
        coverImageUrl: resolveEventCoverUrl(e, db),
        bannerImageUrl:
          (e.banner_image_url && e.banner_image_url.trim()) ||
          resolveEventCoverUrl(e, db),
      };
    });

  const categories: PublicCategory[] = db.categories
    .filter((c) => c.active)
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      count: events.filter((e) => e.categoryId === c.id).length,
    }));

  const citySet = new Set<string>();
  events.forEach((e) => {
    if (e.city) citySet.add(e.city);
  });

  return {
    events,
    categories,
    cities: Array.from(citySet),
  };
}

export function usePublicCatalog() {
  const [catalog, setCatalog] = useState<PublicCatalog>(() =>
    transformDbToCatalog(cachedDb || createInitialSeed())
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchDatabaseState()
      .then((db) => {
        if (active) {
          setCatalog(transformDbToCatalog(db));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { catalog, loading, error };
}

export function buildPublicEventDetailFromSnapshot(
  db: PublicMicrositeSnapshot | DatabaseState,
  event: EventRecord
): PublicEventDetail {
  const venue = event.venue_id ? db.venues.find((v) => v.id === event.venue_id) : undefined;
  const org = db.organizations.find((o) => o.id === event.organization_id);
  const ticketTypes = db.ticket_types.filter((t) => t.event_id === event.id);
  const prices = ticketTypes.map((t) => t.price_minor);

  const relatedEvents = transformDbToCatalog(db)
    .events.filter(
      (e) =>
        e.id !== event.id &&
        (e.categoryId === event.category_id || e.city === (venue?.city || "Dhaka"))
    )
    .slice(0, 3);

  const approvedSponsors = (db.sponsor_inquiries || [])
    .filter((s) => s.event_id === event.id && s.status === "APPROVED")
    .map((s) => ({
      id: s.id,
      name: s.sponsor_name,
      companyName: s.company_name,
      tier: s.placement_tier.replace(/_/g, " "),
    }));

  return {
    id: event.id,
    slug: event.slug,
    customCname: event.custom_cname || defaultEventCname(event.slug),
    title: event.title,
    tagline: event.tagline,
    categoryId: event.category_id,
    categoryName: db.categories.find((c) => c.id === event.category_id)?.name ?? "Event",
    startsAt: event.starts_at,
    endsAt: event.ends_at,
    city: venue?.city || (event.is_online ? "Online" : "Dhaka"),
    venueName:
      venue?.name ||
      (event.is_online ? "Online Event" : (event as any).venue_name || "Dhaka, Bangladesh"),
    isOnline: Boolean(event.is_online),
    lat: venue?.geo_lat ?? null,
    lng: venue?.geo_lng ?? null,
    minPriceMinor: prices.length ? Math.min(...prices) : null,
    organizerName: org?.name ?? "Aayojon Organizer",
    organizerVerified: !!org?.verified_badge,
    isFeatured: Boolean(event.is_featured),
    popularity: event.views_count || 150,
    coverImageUrl: resolveEventCoverUrl(event, db),
    bannerImageUrl:
      (event.banner_image_url && event.banner_image_url.trim()) ||
      resolveEventCoverUrl(event, db),
    description: event.description,
    address: venue?.address || "Dhaka, Bangladesh",
    agenda: event.agenda || [],
    speakers: event.speakers || [],
    sponsors: approvedSponsors,
    tags: event.tags || [],
    refundPolicy: event.refund_policy || "Full refund up to 48 hours before the event starts.",
    contactEmail: event.contact_email || "support@ayojon.select",
    organizerDescription: org?.description || "Verified Organizer on Aayojon",
    tickets: ticketTypes.map((tt) => ({
      id: tt.id,
      name: tt.name,
      description: tt.description,
      priceMinor: tt.price_minor,
      remaining: Math.max(0, tt.capacity - tt.sold_count),
    })),
    hasEnded: new Date(event.ends_at).getTime() < Date.now(),
    related: relatedEvents,
  };
}

export function useEventDetail(slug: string, preloaded?: PublicEventDetail | null) {
  const matchedPreloaded =
    preloaded && (preloaded.slug === slug || preloaded.id === slug) ? preloaded : null;

  const [eventDetail, setEventDetail] = useState<PublicEventDetail | null>(() => {
    if (matchedPreloaded) return matchedPreloaded;
    const snap = cachedDb || readCachedMicrositeSnapshot();
    if (!snap || !slug) return null;
    const found = snap.events.find((e) => e.slug === slug || e.id === slug);
    return found ? buildPublicEventDetailFromSnapshot(snap, found) : null;
  });
  const [loading, setLoading] = useState(!eventDetail);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setError("Event not found");
      setLoading(false);
      return;
    }

    let active = true;
    fetchPublicMicrositeState()
      .then((snap) => {
        if (!active) return;
        const event = snap.events.find((e) => e.slug === slug || e.id === slug);
        if (!event) {
          setError("Event not found");
          setLoading(false);
          return;
        }
        setEventDetail(buildPublicEventDetailFromSnapshot(snap, event));
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return { eventDetail, loading, error };
}

function buildTenantStateFromSnapshot(
  snap: PublicMicrositeSnapshot | DatabaseState | null,
  tenantHost: string | null
): {
  resolution: HostnameResolutionResult | null;
  preloadedEventDetail: PublicEventDetail | null;
  orgCatalogEvents: PublicEvent[];
  categories: PublicCategory[];
} {
  if (!snap || !tenantHost) {
    return {
      resolution: null,
      preloadedEventDetail: null,
      orgCatalogEvents: [],
      categories: [],
    };
  }
  const resolved = resolveHostnameTarget(snap, tenantHost);
  if (resolved.kind === "EVENT") {
    return {
      resolution: resolved,
      preloadedEventDetail: buildPublicEventDetailFromSnapshot(snap, resolved.event),
      orgCatalogEvents: [],
      categories: [],
    };
  }
  if (resolved.kind === "ORG") {
    const catalog = transformDbToCatalog(snap);
    const orgEventIds = new Set(resolved.events.map((e) => e.id));
    return {
      resolution: resolved,
      preloadedEventDetail: null,
      orgCatalogEvents: catalog.events.filter((e) => orgEventIds.has(e.id)),
      categories: catalog.categories,
    };
  }
  return {
    resolution: resolved,
    preloadedEventDetail: null,
    orgCatalogEvents: [],
    categories: [],
  };
}

export function useHostnameTenant(tenantHost: string | null) {
  const initial = buildTenantStateFromSnapshot(
    cachedDb || readCachedMicrositeSnapshot(),
    tenantHost
  );
  const [loading, setLoading] = useState(Boolean(tenantHost) && !initial.resolution);
  const [resolution, setResolution] = useState<HostnameResolutionResult | null>(
    initial.resolution
  );
  const [preloadedEventDetail, setPreloadedEventDetail] = useState<PublicEventDetail | null>(
    initial.preloadedEventDetail
  );
  const [orgCatalogEvents, setOrgCatalogEvents] = useState<PublicEvent[]>(
    initial.orgCatalogEvents
  );
  const [categories, setCategories] = useState<PublicCategory[]>(initial.categories);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantHost) {
      setResolution(null);
      setPreloadedEventDetail(null);
      setOrgCatalogEvents([]);
      setLoading(false);
      return;
    }

    let active = true;
    const cachedInitial = buildTenantStateFromSnapshot(
      cachedDb || readCachedMicrositeSnapshot(),
      tenantHost
    );
    if (cachedInitial.resolution) {
      setResolution(cachedInitial.resolution);
      setPreloadedEventDetail(cachedInitial.preloadedEventDetail);
      setOrgCatalogEvents(cachedInitial.orgCatalogEvents);
      setCategories(cachedInitial.categories);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetchPublicMicrositeState()
      .then((snap) => {
        if (!active) return;
        const next = buildTenantStateFromSnapshot(snap, tenantHost);
        setResolution(next.resolution);
        setPreloadedEventDetail(next.preloadedEventDetail);
        setOrgCatalogEvents(next.orgCatalogEvents);
        setCategories(next.categories);
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to resolve domain");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [tenantHost]);

  return { loading, resolution, preloadedEventDetail, orgCatalogEvents, categories, error };
}

export function useVenues() {
  const [venues, setVenues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDatabaseState()
      .then((db) => {
        const list = db.venue_profiles.map((vp) => {
          const venue = db.venues.find((v) => v.id === vp.id || v.name === vp.name);
          return {
            ...vp,
            venue,
          };
        });
        setVenues(list);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return { venues, loading };
}

export function useRoles() {
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoles = () => {
    setLoading(true);
    fetch("/api/v1/roles")
      .then((res) => (res.ok && res.headers.get("content-type")?.includes("application/json") ? res.json() : null))
      .then((data) => {
        if (data?.roles) setRoles(data.roles);
      })
      .catch(() => {
        // Static hosting fallback: ignore missing local API
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return { roles, loading, refresh: fetchRoles };
}

function browserRandomHex(bytes = 6): string {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(bytes);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  }
  return Math.random().toString(36).slice(2, 2 + bytes * 2).toUpperCase();
}

async function browserSha256(value: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const data = new TextEncoder().encode(value);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `hash-${value}`;
}

export async function clientCreateTicketOrder(input: {
  eventId: string;
  buyerUserId: string;
  items: { ticketTypeId: string; quantity: number }[];
  attendee: {
    name: string;
    email: string;
    phone?: string;
    instituteOrCompany?: string;
  };
  promoCode?: string;
  idempotencyKey?: string;
}): Promise<Order> {
  const db = await fetchDatabaseState();
  const event = db.events.find((e) => e.id === input.eventId);
  if (!event || event.status !== "PUBLISHED") {
    throw new Error("Published event not found for ticket purchase.");
  }

  const idemKey = input.idempotencyKey || `ord-idem-${Date.now()}-${browserRandomHex(4)}`;
  const existing = db.orders.find((o) => o.idempotency_key === idemKey);
  if (existing) {
    return existing;
  }

  let subtotalMinor = 0;
  const pendingItems: Array<{ ticketType: TicketType; quantity: number; lineTotal: number }> = [];

  for (const item of input.items) {
    const qty = Math.floor(item.quantity);
    if (qty <= 0 || qty > 10) {
      throw new Error("Quantity per ticket tier must be between 1 and 10.");
    }
    const tt = db.ticket_types.find((t) => t.id === item.ticketTypeId && t.event_id === event.id);
    if (!tt) {
      throw new Error("Selected ticket tier not found.");
    }
    const remaining = Math.max(0, tt.capacity - tt.sold_count);
    if (qty > remaining) {
      throw new Error(`Only ${remaining} ticket(s) remaining for ${tt.name}.`);
    }
    const lineTotal = tt.price_minor * qty;
    subtotalMinor += lineTotal;
    pendingItems.push({ ticketType: tt, quantity: qty, lineTotal });
  }

  let discountMinor = 0;
  if (input.promoCode?.trim().toUpperCase() === "HALF50") {
    discountMinor = Math.round(subtotalMinor * 0.5);
  }
  const discountedSubtotal = Math.max(0, subtotalMinor - discountMinor);
  const feeMinor = 0;
  const totalMinor = discountedSubtotal;
  const orderId = `ord-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`;
  const now = new Date().toISOString();

  const order: Order = {
    id: orderId,
    buyer_user_id: input.buyerUserId || null,
    event_id: event.id,
    order_type: "TICKET",
    status: "PENDING",
    subtotal_minor: discountedSubtotal,
    fee_minor: feeMinor,
    total_minor: totalMinor,
    currency: "BDT",
    idempotency_key: idemKey,
    attendee_name: input.attendee.name.trim(),
    attendee_email: input.attendee.email.trim().toLowerCase(),
    attendee_phone: input.attendee.phone?.trim(),
    institute_or_company: input.attendee.instituteOrCompany?.trim(),
    created_at: now,
  };

  for (const p of pendingItems) {
    p.ticketType.sold_count += p.quantity;
    const orderItem: OrderItem = {
      id: `oi-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      order_id: orderId,
      ticket_type_id: p.ticketType.id,
      package_id: null,
      description: `${event.title} — ${p.ticketType.name}`,
      quantity: p.quantity,
      unit_price_minor: p.ticketType.price_minor,
      line_total_minor: p.lineTotal,
    };
    db.order_items.push(orderItem);
  }

  db.orders.unshift(order);
  cachedDb = db;
  await saveOrderToFirestore(order);
  return order;
}

export async function clientSandboxConfirmPayment(input: {
  orderId: string;
  provider?: string;
}): Promise<Order> {
  const db = await fetchDatabaseState();
  const order = db.orders.find((o) => o.id === input.orderId);
  if (!order) {
    throw new Error("Order not found.");
  }
  if (order.status === "PAID") {
    return order;
  }

  order.status = "PAID";
  const now = new Date().toISOString();
  const items = db.order_items.filter((oi) => oi.order_id === order.id);

  for (const item of items) {
    if (!item.ticket_type_id) continue;
    const tt = db.ticket_types.find((t) => t.id === item.ticket_type_id);
    const reg: Registration = {
      id: `reg-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`,
      event_id: order.event_id,
      user_id: order.buyer_user_id,
      order_id: order.id,
      ticket_type_id: item.ticket_type_id,
      attendee_name: order.attendee_name,
      attendee_email: order.attendee_email,
      attendee_phone: order.attendee_phone || "",
      institute_or_company: order.institute_or_company || "",
      marketing_consent: true,
      status: "CONFIRMED",
      created_at: now,
    };
    db.registrations.unshift(reg);
    await saveRegistrationToFirestore(reg);

    for (let q = 0; q < item.quantity; q++) {
      const rawToken = `AAYOJON-TKT-${order.event_id.toUpperCase()}-${browserRandomHex(6)}`;
      const tkt: TicketRecord = {
        id: `tkt-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`,
        registration_id: reg.id,
        event_id: order.event_id,
        ticket_type_id: item.ticket_type_id,
        attendee_name: order.attendee_name,
        attendee_email: order.attendee_email,
        ticket_type_name: tt?.name || "General Admission",
        qr_token: rawToken,
        token_hash: await browserSha256(rawToken),
        status: "VALID",
        issued_at: now,
      };
      db.tickets.unshift(tkt);
      await saveTicketToFirestore(tkt);
    }
  }

  cachedDb = db;
  await saveOrderToFirestore(order);
  return order;
}

export async function clientRegisterFreeEvent(input: {
  eventSlugOrId: string;
  buyerUserId: string;
  ticketTypeId?: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
  instituteOrCompany?: string;
}): Promise<{ registration: Registration; ticket: TicketRecord }> {
  const db = await fetchDatabaseState();
  const event = db.events.find((e) => e.slug === input.eventSlugOrId || e.id === input.eventSlugOrId);
  if (!event || event.status !== "PUBLISHED") {
    throw new Error("Published event not found.");
  }

  const normalizedEmail = input.attendeeEmail.trim().toLowerCase();
  const duplicate = db.registrations.find(
    (r) =>
      r.event_id === event.id &&
      r.attendee_email.toLowerCase() === normalizedEmail &&
      r.status === "CONFIRMED"
  );
  if (duplicate) {
    throw new Error("This email is already registered for this event.");
  }

  const tt = input.ticketTypeId
    ? db.ticket_types.find((t) => t.id === input.ticketTypeId && t.event_id === event.id)
    : db.ticket_types.find((t) => t.event_id === event.id);

  if (!tt) {
    throw new Error("Ticket tier not found for event.");
  }
  if (tt.price_minor > 0) {
    throw new Error("Paid ticket types require order and payment checkout.");
  }
  if (tt.sold_count >= tt.capacity || tt.sold_count >= event.capacity) {
    throw new Error("Event is at full capacity.");
  }

  tt.sold_count += 1;
  const now = new Date().toISOString();

  const registration: Registration = {
    id: `reg-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`,
    event_id: event.id,
    user_id: input.buyerUserId || null,
    order_id: null,
    ticket_type_id: tt.id,
    attendee_name: input.attendeeName.trim(),
    attendee_email: normalizedEmail,
    attendee_phone: input.attendeePhone?.trim() || "",
    institute_or_company: input.instituteOrCompany?.trim() || "",
    marketing_consent: false,
    status: "CONFIRMED",
    created_at: now,
  };

  const rawQrToken = `AAYOJON-TKT-${event.id.toUpperCase()}-${browserRandomHex(6)}`;
  const ticket: TicketRecord = {
    id: `tkt-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`,
    registration_id: registration.id,
    event_id: event.id,
    ticket_type_id: tt.id,
    attendee_name: registration.attendee_name,
    attendee_email: registration.attendee_email,
    ticket_type_name: tt.name,
    qr_token: rawQrToken,
    token_hash: await browserSha256(rawQrToken),
    status: "VALID",
    issued_at: now,
  };

  db.registrations.unshift(registration);
  db.tickets.unshift(ticket);
  cachedDb = db;

  await saveRegistrationToFirestore(registration);
  await saveTicketToFirestore(ticket);

  return { registration, ticket };
}

export async function clientGetMyOrders(buyerUserId: string): Promise<Order[]> {
  const db = await fetchDatabaseState();
  return db.orders.filter((o) => o.buyer_user_id === buyerUserId || !buyerUserId);
}

export async function clientSubmitPaymentProof(input: {
  orderId: string;
  provider: string;
  trxId: string;
  senderNumber?: string;
}): Promise<Order> {
  const db = await fetchDatabaseState();
  const order = db.orders.find((o) => o.id === input.orderId);
  if (!order) {
    throw new Error("Order not found.");
  }
  if (order.status === "PAID") {
    return order;
  }
  const cleanTrx = input.trxId.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,24}$/.test(cleanTrx)) {
    throw new Error("Transaction ID (TrxID) must be 6–24 alphanumeric characters.");
  }

  const duplicateTrx = db.orders.find(
    (o) =>
      o.id !== order.id &&
      o.payment_reference === cleanTrx &&
      o.status !== "FAILED" &&
      o.status !== "CANCELLED"
  );
  if (duplicateTrx) {
    throw new Error(`Transaction ID ${cleanTrx} has already been submitted for another order.`);
  }

  const cleanSender = input.senderNumber?.trim() || "";
  if (
    (input.provider === "BKASH_SANDBOX" || input.provider === "NAGAD_SANDBOX") &&
    !/^(\+?88)?01[3-9]\d{8}$/.test(cleanSender)
  ) {
    throw new Error("Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
  }

  const now = new Date().toISOString();
  order.status = "AWAITING_VERIFICATION";
  order.payment_provider = input.provider;
  order.payment_reference = cleanTrx;
  order.sender_number = cleanSender;
  order.payment_submitted_at = now;

  const event = db.events.find((e) => e.id === order.event_id);
  const orgMembers = event
    ? db.organization_members.filter(
        (m) =>
          m.organization_id === event.organization_id &&
          (m.role === "OWNER" || m.role === "EVENT_MANAGER" || m.role === "CHECKIN_STAFF")
      )
    : [];
  const admins = db.profiles.filter(
    (p) => p.platform_role === "ADMIN" || p.platform_role === "SUPER_ADMIN"
  );

  const recipientIds = new Set<string>([
    ...orgMembers.map((m) => m.user_id),
    ...admins.map((a) => a.id),
  ]);

  db.notifications = db.notifications || [];
  const createdPayNotifs: NotificationJob[] = [];
  for (const uid of recipientIds) {
    const profile = db.profiles.find((p) => p.id === uid);
    const isAdminRecipient =
      profile?.platform_role === "ADMIN" || profile?.platform_role === "SUPER_ADMIN";
    const notif: NotificationJob = {
      id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      user_id: uid,
      destination: profile?.email || uid,
      channel: "EMAIL",
      template: "PAYMENT_VERIFICATION_REQUIRED",
      subject: `Verify payment ${cleanTrx} for ${event?.title || order.event_id} (${order.id})`,
      status: "QUEUED",
      retry_count: 0,
      idempotency_key: `notif-pay-${order.id}-${uid}`,
      sent_at: null,
      read_at: null,
      action_url: isAdminRecipient ? "/admin" : "/organizer",
      created_at: now,
    };
    db.notifications.unshift(notif);
    createdPayNotifs.push(notif);
  }
  saveLocalNotifications(db.notifications);

  cachedDb = db;
  await saveOrderToFirestore(order);
  await Promise.all(createdPayNotifs.map(saveNotificationToFirestore));
  emitDbUpdated();
  return order;
}

export async function clientVerifyOrderPayment(input: {
  orderId: string;
  actorUserId: string;
  approve: boolean;
  reason?: string;
}): Promise<{ order: Order; db: DatabaseState }> {
  const db = await fetchDatabaseState();
  const order = db.orders.find((o) => o.id === input.orderId);
  if (!order) {
    throw new Error("Order not found.");
  }

  const actor = db.profiles.find((p) => p.id === input.actorUserId);
  const event = db.events.find((e) => e.id === order.event_id);
  const isAdmin = actor?.platform_role === "ADMIN" || actor?.platform_role === "SUPER_ADMIN";
  const isOrgStaffOrOwner =
    event &&
    db.organization_members.some(
      (m) =>
        m.organization_id === event.organization_id &&
        m.user_id === input.actorUserId &&
        (m.role === "OWNER" || m.role === "EVENT_MANAGER" || m.role === "CHECKIN_STAFF")
    );

  if (!isAdmin && (order.order_type === "PACKAGE" || order.order_type === "PROMOTION")) {
    throw new Error("Only Platform Admins can verify event hosting package payments.");
  }

  if (!isAdmin && !isOrgStaffOrOwner) {
    throw new Error("Only the event organizer, dedicated staff, or platform admin can verify payments.");
  }

  const now = new Date().toISOString();
  if (input.approve) {
    order.verified_by_user_id = input.actorUserId;
    order.verified_at = now;

    if (order.order_type === "PACKAGE" || order.order_type === "PROMOTION") {
      order.status = "PAID";
      await saveOrderToFirestore(order);

      const targetPkg: PackageCode =
        order.package_code ||
        (order.order_type === "PROMOTION" ? "FEATURED_ADDON" : "BASIC");
      const commissionBps = getCommissionBpsForPackage(targetPkg, event?.commission_bps);

      if (event) {
        if (order.order_type === "PACKAGE") {
          const eventUpdates: Partial<EventRecord> = {
            status: "PUBLISHED",
            package_code: targetPkg,
            commission_bps: commissionBps,
            is_featured: targetPkg === "PREMIUM" ? true : event.is_featured,
            updated_at: now,
          };
          await updateEventStatusInFirestore(event.id, eventUpdates);
          event.status = "PUBLISHED";
          event.package_code = targetPkg;
          event.commission_bps = commissionBps;
          if (targetPkg === "PREMIUM") event.is_featured = true;
          event.updated_at = now;
        } else {
          await updateEventStatusInFirestore(event.id, {
            is_featured: true,
            updated_at: now,
          });
          event.is_featured = true;
          event.updated_at = now;
        }
      }

      db.notifications = db.notifications || [];
      const orgNotif: NotificationJob = {
        id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        user_id: order.buyer_user_id,
        destination: order.attendee_email || event?.contact_email || "",
        channel: "EMAIL",
        template: "PACKAGE_RECEIPT_CONFIRMATION",
        subject:
          order.order_type === "PACKAGE"
            ? `Payment verified! "${event?.title || order.event_id}" is now published (${targetPkg}, ${formatCommissionRate(commissionBps)} ticket fee).`
            : `Featured add-on verified! "${event?.title || order.event_id}" is now spotlighted.`,
        status: "QUEUED",
        retry_count: 0,
        idempotency_key: `notif-pkg-verified-${order.id}`,
        sent_at: null,
        read_at: null,
        action_url: "/organizer",
        created_at: now,
      };
      db.notifications.unshift(orgNotif);
      saveLocalNotifications(db.notifications);
      await saveNotificationToFirestore(orgNotif);

      db.audit_logs = db.audit_logs || [];
      db.audit_logs.unshift({
        id: `aud-${Date.now().toString(36)}`,
        actor_id: input.actorUserId,
        actor_name: actor?.display_name || input.actorUserId,
        actor_role: actor?.platform_role || "ADMIN",
        action: "PACKAGE_PAYMENT_VERIFIED_AND_PUBLISHED",
        resource_type: "orders",
        resource_id: order.id,
        metadata: {
          eventId: order.event_id,
          orderType: order.order_type,
          packageCode: targetPkg,
          commissionBps,
          trxId: order.payment_reference || "SANDBOX",
          provider: order.payment_provider || "MFS",
          amountMinor: order.total_minor,
        },
        created_at: now,
      });

      cachedDb = db;
      emitDbUpdated();
      return { order, db };
    }

    const paidOrder = await clientSandboxConfirmPayment({
      orderId: order.id,
      provider: order.payment_provider,
    });
    db.notifications = db.notifications || [];
    const ticketNotif: NotificationJob = {
      id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      user_id: order.buyer_user_id,
      destination: order.attendee_email,
      channel: "EMAIL",
      template: "TICKET_ISSUED",
      subject: `Payment verified! Your QR ticket for ${event?.title || order.event_id} is ready.`,
      status: "QUEUED",
      retry_count: 0,
      idempotency_key: `notif-tkt-${order.id}`,
      sent_at: null,
      read_at: null,
      action_url: "/wallet",
      created_at: now,
    };
    db.notifications.unshift(ticketNotif);
    saveLocalNotifications(db.notifications);
    await saveNotificationToFirestore(ticketNotif);
    db.audit_logs = db.audit_logs || [];
    db.audit_logs.unshift({
      id: `aud-${Date.now().toString(36)}`,
      actor_id: input.actorUserId,
      actor_name: actor?.display_name || input.actorUserId,
      actor_role: actor?.platform_role || "STAFF",
      action: "PAYMENT_VERIFIED_AND_TICKET_ISSUED",
      resource_type: "orders",
      resource_id: order.id,
      metadata: {
        trxId: order.payment_reference || "SANDBOX",
        provider: order.payment_provider || "MFS",
        amountMinor: order.total_minor,
      },
      created_at: now,
    });
    cachedDb = db;
    emitDbUpdated();
    return { order: paidOrder, db };
  }

  // Reject payment & release reserved inventory (for tickets) or notify organizer (for hosting)
  order.status = "FAILED";
  order.rejection_reason = input.reason?.trim() || "Transaction ID could not be verified.";
  if (order.order_type === "TICKET") {
    const items = db.order_items.filter((oi) => oi.order_id === order.id);
    for (const item of items) {
      const tt = db.ticket_types.find((t) => t.id === item.ticket_type_id);
      if (tt) {
        tt.sold_count = Math.max(0, tt.sold_count - item.quantity);
      }
    }
  } else {
    db.notifications = db.notifications || [];
    const rejNotif: NotificationJob = {
      id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      user_id: order.buyer_user_id,
      destination: order.attendee_email || event?.contact_email || "",
      channel: "EMAIL",
      template: "PACKAGE_RECEIPT_CONFIRMATION",
      subject: `Hosting payment rejected for "${event?.title || order.event_id}" — please check your TrxID.`,
      status: "QUEUED",
      retry_count: 0,
      idempotency_key: `notif-pkg-rej-${order.id}`,
      sent_at: null,
      read_at: null,
      action_url: "/organizer",
      created_at: now,
    };
    db.notifications.unshift(rejNotif);
    saveLocalNotifications(db.notifications);
    await saveNotificationToFirestore(rejNotif);
  }
  db.audit_logs = db.audit_logs || [];
  db.audit_logs.unshift({
    id: `aud-${Date.now().toString(36)}`,
    actor_id: input.actorUserId,
    actor_name: actor?.display_name || input.actorUserId,
    actor_role: actor?.platform_role || "STAFF",
    action: order.order_type === "TICKET" ? "PAYMENT_REJECTED" : "PACKAGE_PAYMENT_REJECTED",
    resource_type: "orders",
    resource_id: order.id,
    metadata: { reason: order.rejection_reason, orderType: order.order_type },
    created_at: now,
  });
  cachedDb = db;
  await saveOrderToFirestore(order);
  emitDbUpdated();
  return { order, db };
}

const ROLE_APPLICATIONS_STORAGE_KEY = "aayojon_role_applications_v1";
const ALLOWED_ROLE_APPLICATION_TARGETS: RoleApplicationTarget[] = [
  "ORGANIZER_OWNER",
  "VENUE_OWNER",
  "VENDOR",
  "SPONSOR",
  "CHECKIN_STAFF",
];

function loadLocalRoleApplications(): RoleApplication[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(ROLE_APPLICATIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RoleApplication[]) : [];
  } catch {
    return [];
  }
}

function saveLocalRoleApplications(apps: RoleApplication[]): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(ROLE_APPLICATIONS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage errors
  }
}

export async function clientGetRoleApplications(): Promise<RoleApplication[]> {
  const db = await fetchDatabaseState();
  const localApps = loadLocalRoleApplications();
  const existing = db.role_applications || [];
  const mergedMap = new Map<string, RoleApplication>();
  for (const app of existing) mergedMap.set(app.id, app);
  for (const app of localApps) mergedMap.set(app.id, app);
  const merged = Array.from(mergedMap.values()).sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  db.role_applications = merged;
  return merged;
}

export async function clientSubmitRoleApplication(input: {
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  requestedRole: RoleApplicationTarget;
  organizationName: string;
  justification: string;
  portfolioOrIdRef?: string;
}): Promise<{ application: RoleApplication; db: DatabaseState }> {
  if (!input.userId) {
    throw new Error("You must be signed in to submit a role application.");
  }
  if (!ALLOWED_ROLE_APPLICATION_TARGETS.includes(input.requestedRole)) {
    throw new Error("Invalid or restricted target role requested.");
  }
  if (!input.organizationName.trim() || !input.justification.trim()) {
    throw new Error("Organization/business name and verification details are required.");
  }

  const db = await fetchDatabaseState();
  const currentApps = await clientGetRoleApplications();

  const alreadyPending = currentApps.find(
    (a) =>
      a.user_id === input.userId &&
      a.requested_role === input.requestedRole &&
      a.status === "PENDING"
  );
  if (alreadyPending) {
    throw new Error(
      `You already have a pending application for ${input.requestedRole}. Please wait for Admin verification.`
    );
  }

  const now = new Date().toISOString();
  const application: RoleApplication = {
    id: `rapp-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    user_id: input.userId,
    applicant_name: input.applicantName.trim() || input.applicantEmail,
    applicant_email: input.applicantEmail.trim(),
    applicant_phone: input.applicantPhone?.trim() || undefined,
    requested_role: input.requestedRole,
    organization_name: input.organizationName.trim(),
    justification: input.justification.trim(),
    portfolio_or_id_ref: input.portfolioOrIdRef?.trim() || undefined,
    status: "PENDING",
    created_at: now,
  };

  const nextApps = [application, ...currentApps];
  db.role_applications = nextApps;
  saveLocalRoleApplications(nextApps);

  // Notify Platform Admins
  const admins = db.profiles.filter(
    (p) => p.platform_role === "ADMIN" || p.platform_role === "SUPER_ADMIN"
  );
  db.notifications = db.notifications || [];
  const createdAppNotifs: NotificationJob[] = [];
  for (const admin of admins) {
    const notif: NotificationJob = {
      id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      user_id: admin.id,
      destination: admin.email,
      channel: "EMAIL",
      template: "ROLE_APPLICATION_SUBMITTED",
      subject: `Verify role application: ${application.applicant_name} applied for ${application.requested_role}`,
      status: "QUEUED",
      retry_count: 0,
      idempotency_key: `notif-rapp-${application.id}-${admin.id}`,
      sent_at: null,
      read_at: null,
      action_url: "/admin",
      created_at: now,
    };
    db.notifications.unshift(notif);
    createdAppNotifs.push(notif);
  }
  saveLocalNotifications(db.notifications);

  db.audit_logs = db.audit_logs || [];
  db.audit_logs.unshift({
    id: `aud-${Date.now().toString(36)}`,
    actor_id: input.userId,
    actor_name: application.applicant_name,
    actor_role: "ATTENDEE",
    action: "ROLE_APPLICATION_SUBMITTED",
    resource_type: "role_applications",
    resource_id: application.id,
    metadata: {
      requestedRole: application.requested_role,
      organizationName: application.organization_name,
    },
    created_at: now,
  });

  cachedDb = db;
  await saveRoleApplicationToFirestore(application);
  await Promise.all(createdAppNotifs.map(saveNotificationToFirestore));
  emitDbUpdated();
  return { application, db };
}

export async function clientReviewRoleApplication(input: {
  applicationId: string;
  actorUserId: string;
  approve: boolean;
  reviewNote?: string;
}): Promise<{ application: RoleApplication; db: DatabaseState }> {
  const db = await fetchDatabaseState();
  const apps = await clientGetRoleApplications();
  const app = apps.find((a) => a.id === input.applicationId);
  if (!app) {
    throw new Error("Role application not found.");
  }

  const actor = db.profiles.find((p) => p.id === input.actorUserId);
  const isAdmin =
    actor?.platform_role === "ADMIN" ||
    actor?.platform_role === "SUPER_ADMIN";

  if (!isAdmin) {
    throw new Error("Only Platform Admins can verify and approve role applications.");
  }

  const now = new Date().toISOString();
  app.status = input.approve ? "APPROVED" : "REJECTED";
  app.reviewed_by_user_id = input.actorUserId;
  app.reviewed_at = now;
  app.review_note = input.reviewNote?.trim() || undefined;

  if (input.approve) {
    let profile = db.profiles.find((p) => p.id === app.user_id);
    if (!profile) {
      profile = {
        id: app.user_id,
        email: app.applicant_email,
        display_name: app.applicant_name,
        phone: app.applicant_phone || "",
        platform_role: app.requested_role,
        organization_label: app.organization_name,
        status: "ACTIVE",
        mfa_enabled: false,
        interests: [],
        preferred_city: "Dhaka",
        created_at: now,
      };
      db.profiles.push(profile);
    } else {
      profile.platform_role = app.requested_role;
      if (app.organization_name) {
        profile.organization_label = app.organization_name;
      }
    }

    await updateUserProfileInFirestore(profile.id, {
      id: profile.id,
      email: profile.email,
      display_name: profile.display_name,
      phone: profile.phone,
      platform_role: app.requested_role,
      organization_label: profile.organization_label,
      status: profile.status || "ACTIVE",
    });

    // Auto-provision Organization & OrganizationMember on Organizer / Staff approval
    // Enforces 1 user -> max 1 organization invariant
    const hasExistingOrgMembership =
      db.organizations.some((o) => o.owner_id === app.user_id) ||
      db.organization_members.some((m) => m.user_id === app.user_id && m.status === "ACTIVE");

    if (app.requested_role === "ORGANIZER_OWNER" && !hasExistingOrgMembership) {
      const slugBase = app.organization_name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const newOrg: Organization = {
        id: `org-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        owner_id: app.user_id,
        name: app.organization_name,
        slug: slugBase || `org-${app.user_id.slice(0, 6)}`,
        description: app.justification || "Verified Organizer on Aayojon",
        verified_badge: true,
        brand_color: "#0D9488",
        custom_domain_status: "NONE",
        custom_domain_dns_target: "cname.ayojon.select",
        status: "ACTIVE",
        created_at: now,
      };
      const ownerMember: OrganizationMember = {
        id: `mem-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
        organization_id: newOrg.id,
        user_id: app.user_id,
        role: "OWNER",
        status: "ACTIVE",
        created_at: now,
      };
      db.organizations.push(newOrg);
      db.organization_members.push(ownerMember);
      await saveOrganizationToFirestore(newOrg);
      await saveOrgMemberToFirestore(ownerMember);
    } else if (app.requested_role === "CHECKIN_STAFF" && !hasExistingOrgMembership) {
      const matchedOrg =
        db.organizations.find(
          (o) => o.name.toLowerCase() === app.organization_name.toLowerCase()
        ) || db.organizations[0];
      if (matchedOrg) {
        const staffMember: OrganizationMember = {
          id: `mem-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
          organization_id: matchedOrg.id,
          user_id: app.user_id,
          role: "CHECKIN_STAFF",
          status: "ACTIVE",
          created_at: now,
        };
        db.organization_members.push(staffMember);
        await saveOrgMemberToFirestore(staffMember);
      }
    }
  }

  db.notifications = db.notifications || [];
  const reviewNotif: NotificationJob = {
    id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    user_id: app.user_id,
    destination: app.applicant_email,
    channel: "EMAIL",
    template: input.approve ? "ROLE_APPLICATION_APPROVED" : "ROLE_APPLICATION_REJECTED",
    subject: input.approve
      ? `Approved! Your ${app.requested_role} position is now active on Aayojon.`
      : `Update on your ${app.requested_role} application on Aayojon.`,
    status: "QUEUED",
    retry_count: 0,
    idempotency_key: `notif-rapp-rev-${app.id}`,
    sent_at: null,
    read_at: null,
    action_url: "/profile",
    created_at: now,
  };
  db.notifications.unshift(reviewNotif);
  saveLocalNotifications(db.notifications);

  db.audit_logs = db.audit_logs || [];
  db.audit_logs.unshift({
    id: `aud-${Date.now().toString(36)}`,
    actor_id: input.actorUserId,
    actor_name: actor?.display_name || "Platform Admin",
    actor_role: actor?.platform_role || "ADMIN",
    action: input.approve ? "ROLE_APPLICATION_APPROVED" : "ROLE_APPLICATION_REJECTED",
    resource_type: "role_applications",
    resource_id: app.id,
    metadata: {
      applicantUserId: app.user_id,
      requestedRole: app.requested_role,
      reviewNote: app.review_note || "",
    },
    created_at: now,
  });

  db.role_applications = apps;
  saveLocalRoleApplications(apps);
  cachedDb = db;
  await saveRoleApplicationToFirestore(app, true);
  await saveNotificationToFirestore(reviewNotif);
  emitDbUpdated();
  return { application: app, db };
}

export async function clientGetUserNotifications(
  userId: string,
  userEmail?: string
): Promise<NotificationJob[]> {
  if (!userId) return [];
  const db = await fetchDatabaseState();
  const local = loadLocalNotifications();
  const map = new Map<string, NotificationJob>();
  for (const n of db.notifications || []) map.set(n.id, n);
  for (const n of local) map.set(n.id, n);

  const normalizedEmail = userEmail?.toLowerCase();
  const list = Array.from(map.values())
    .filter(
      (n) =>
        n.user_id === userId ||
        (normalizedEmail && n.destination?.toLowerCase() === normalizedEmail)
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return list;
}

export async function clientMarkNotificationsRead(
  userId: string,
  notificationId?: string,
  userEmail?: string
): Promise<NotificationJob[]> {
  const db = await fetchDatabaseState();
  const local = loadLocalNotifications();
  const map = new Map<string, NotificationJob>();
  for (const n of db.notifications || []) map.set(n.id, n);
  for (const n of local) map.set(n.id, n);

  const now = new Date().toISOString();
  const normalizedEmail = userEmail?.toLowerCase();
  const updatedIds: string[] = [];

  for (const n of map.values()) {
    const belongsToUser =
      n.user_id === userId ||
      (normalizedEmail && n.destination?.toLowerCase() === normalizedEmail);
    if (!belongsToUser) continue;
    if (notificationId && n.id !== notificationId) continue;
    if (!n.read_at) {
      n.read_at = now;
      updatedIds.push(n.id);
    }
  }

  const allMerged = Array.from(map.values()).sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  db.notifications = allMerged;
  cachedDb = db;
  saveLocalNotifications(allMerged);

  if (updatedIds.length > 0) {
    await markNotificationsReadInFirestore(updatedIds, now);
    emitDbUpdated();
  }

  return allMerged.filter(
    (n) =>
      n.user_id === userId ||
      (normalizedEmail && n.destination?.toLowerCase() === normalizedEmail)
  );
}

export async function clientTransferTicket(input: {
  ticketId: string;
  actorUserId: string;
  actorEmail?: string;
  recipientName: string;
  recipientEmail: string;
  recipientPhone?: string;
}): Promise<{ oldTicket: TicketRecord; newTicket: TicketRecord }> {
  const db = await fetchDatabaseState();
  const ticket = db.tickets.find((t) => t.id === input.ticketId);
  if (!ticket) {
    throw new Error("Ticket not found.");
  }

  const reg = db.registrations.find((r) => r.id === ticket.registration_id);
  const ownsTicket =
    (reg?.user_id && reg.user_id === input.actorUserId) ||
    (input.actorEmail && ticket.attendee_email.toLowerCase() === input.actorEmail.toLowerCase()) ||
    (!reg?.user_id && ticket.attendee_email.toLowerCase() === (input.actorEmail || "").toLowerCase());

  if (!ownsTicket) {
    throw new Error("You do not own this ticket and cannot transfer it.");
  }
  if (ticket.status !== "VALID") {
    throw new Error(`Ticket is ${ticket.status.toLowerCase()} and cannot be transferred.`);
  }

  const cleanName = input.recipientName.trim();
  const cleanEmail = input.recipientEmail.trim().toLowerCase();
  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid recipient name and email address.");
  }

  const now = new Date().toISOString();
  ticket.status = "TRANSFERRED";

  const recipientProfile = db.profiles.find(
    (p) => p.email?.toLowerCase() === cleanEmail
  );

  const newRegId = `reg-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`;
  const newReg: Registration = {
    id: newRegId,
    event_id: ticket.event_id,
    user_id: recipientProfile?.id || null,
    order_id: reg?.order_id || null,
    ticket_type_id: ticket.ticket_type_id,
    attendee_name: cleanName,
    attendee_email: cleanEmail,
    attendee_phone: input.recipientPhone?.trim() || "",
    institute_or_company: "",
    marketing_consent: false,
    status: "CONFIRMED",
    created_at: now,
  };

  const newRawToken = `AAYOJON-TKT-${ticket.event_id.toUpperCase()}-${browserRandomHex(6)}`;
  const newTicket: TicketRecord = {
    id: `tkt-${Date.now().toString(36)}-${browserRandomHex(3).toLowerCase()}`,
    registration_id: newRegId,
    event_id: ticket.event_id,
    ticket_type_id: ticket.ticket_type_id,
    attendee_name: cleanName,
    attendee_email: cleanEmail,
    ticket_type_name: ticket.ticket_type_name,
    qr_token: newRawToken,
    token_hash: await browserSha256(newRawToken),
    status: "VALID",
    issued_at: now,
  };

  db.registrations.unshift(newReg);
  db.tickets.unshift(newTicket);

  const event = db.events.find((e) => e.id === ticket.event_id);
  const transferNotif: NotificationJob = {
    id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    user_id: recipientProfile?.id || null,
    destination: cleanEmail,
    channel: "EMAIL",
    template: "TICKET_ISSUED",
    subject: `${ticket.attendee_name} transferred a pass for ${event?.title || ticket.event_id} to you!`,
    status: "QUEUED",
    retry_count: 0,
    idempotency_key: `notif-xfer-${newTicket.id}`,
    sent_at: null,
    read_at: null,
    action_url: "/wallet",
    created_at: now,
  };
  db.notifications = [transferNotif, ...(db.notifications || [])];
  saveLocalNotifications(db.notifications);

  cachedDb = db;
  await saveTicketToFirestore(ticket);
  await saveRegistrationToFirestore(newReg);
  await saveTicketToFirestore(newTicket);
  await saveNotificationToFirestore(transferNotif);
  emitDbUpdated();

  return { oldTicket: ticket, newTicket };
}

export async function clientJoinEventWaitlist(input: {
  eventId: string;
  ticketTypeId: string;
  userId?: string | null;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
}): Promise<Registration> {
  const db = await fetchDatabaseState();
  const cleanEmail = input.attendeeEmail.trim().toLowerCase();
  const cleanName = input.attendeeName.trim();
  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid name and email address to join the waitlist.");
  }

  const duplicate = db.registrations.find(
    (r) =>
      r.event_id === input.eventId &&
      r.attendee_email.toLowerCase() === cleanEmail &&
      (r.status === "CONFIRMED" || r.status === "WAITLISTED")
  );
  if (duplicate) {
    throw new Error(
      duplicate.status === "CONFIRMED"
        ? "You already have a confirmed registration for this event."
        : "This email is already on the priority waitlist for this event."
    );
  }

  const reg: Registration = {
    id: `reg-wl-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    event_id: input.eventId,
    user_id: input.userId || null,
    order_id: null,
    ticket_type_id: input.ticketTypeId,
    attendee_name: cleanName,
    attendee_email: cleanEmail,
    attendee_phone: input.attendeePhone?.trim() || "",
    institute_or_company: "",
    marketing_consent: true,
    status: "WAITLISTED",
    created_at: new Date().toISOString(),
  };

  db.registrations.unshift(reg);
  cachedDb = db;
  await saveRegistrationToFirestore(reg);
  emitDbUpdated();
  return reg;
}

export async function clientSubmitAbuseReport(input: {
  eventId: string;
  reporterId: string;
  reporterEmail: string;
  reason: string;
  details: string;
}): Promise<AbuseReport> {
  if (!input.reporterId) {
    throw new Error("Please sign in to submit an event safety report.");
  }
  const db = await fetchDatabaseState();
  const now = new Date().toISOString();
  const report: AbuseReport = {
    id: `rep-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    reporter_id: input.reporterId,
    reporter_email: input.reporterEmail,
    event_id: input.eventId,
    reason: input.reason.trim(),
    details: input.details.trim(),
    status: "OPEN",
    created_at: now,
  };

  db.reports = [report, ...(db.reports || [])];

  const ev = db.events.find((e) => e.id === input.eventId);
  const admins = db.profiles.filter(
    (p) => p.platform_role === "ADMIN" || p.platform_role === "SUPER_ADMIN"
  );
  const notifs: NotificationJob[] = [];
  db.notifications = db.notifications || [];
  for (const admin of admins) {
    const notif: NotificationJob = {
      id: `notif-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
      user_id: admin.id,
      destination: admin.email,
      channel: "EMAIL",
      template: "ABUSE_REPORT_SUBMITTED",
      subject: `Trust Report (${report.reason}) on ${ev?.title || input.eventId}`,
      status: "QUEUED",
      retry_count: 0,
      idempotency_key: `notif-rep-${report.id}-${admin.id}`,
      sent_at: null,
      read_at: null,
      action_url: "/admin",
      created_at: now,
    };
    db.notifications.unshift(notif);
    notifs.push(notif);
  }
  saveLocalNotifications(db.notifications);

  cachedDb = db;
  await saveAbuseReportToFirestore(report);
  await Promise.all(notifs.map(saveNotificationToFirestore));
  emitDbUpdated();
  return report;
}

export async function clientUpdateProfilePreferences(input: {
  userId: string;
  preferredCity: string;
  interests: string[];
}): Promise<void> {
  const db = await fetchDatabaseState();
  const profile = db.profiles.find((p) => p.id === input.userId);
  if (profile) {
    profile.preferred_city = input.preferredCity;
    profile.interests = input.interests;
    cachedDb = db;
    await syncUserProfileToFirestore(profile);
    emitDbUpdated();
  }
}

export async function clientUpdatePlatformPaymentAccounts(input: {
  actorUserId: string;
  accounts: PlatformPaymentAccountsMap;
}): Promise<PlatformPaymentAccountsMap> {
  const providers: PaymentProvider[] = [
    "BKASH_SANDBOX",
    "NAGAD_SANDBOX",
    "SSLCOMMERZ_SANDBOX",
  ];
  const now = new Date().toISOString();
  const normalized = getEffectivePlatformPaymentAccounts(input.accounts);

  for (const gw of providers) {
    const cfg = normalized[gw];
    if (!cfg?.accountNumber?.trim()) {
      throw new Error(`Account number / reference for ${cfg?.label || gw} cannot be empty.`);
    }
    normalized[gw] = {
      ...cfg,
      accountLabel: cfg.accountLabel.trim() || cfg.label,
      accountNumber: cfg.accountNumber.trim(),
      instructions: cfg.instructions.trim(),
      updatedAt: now,
    };
  }

  const db = await fetchDatabaseState();
  db.platform_payment_accounts = normalized;

  const actorProfile = db.profiles.find((p) => p.id === input.actorUserId);
  const auditEntry: AuditLog = {
    id: `aud-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    actor_id: input.actorUserId,
    actor_name: actorProfile?.display_name || "Admin",
    actor_role: actorProfile?.platform_role || "ADMIN",
    action: "PLATFORM_PAYMENT_ACCOUNTS_UPDATED",
    resource_type: "platform_payment_accounts",
    resource_id: "__platform_payment_accounts__",
    metadata: {
      bkash: normalized.BKASH_SANDBOX.accountNumber,
      nagad: normalized.NAGAD_SANDBOX.accountNumber,
      sslcommerz: normalized.SSLCOMMERZ_SANDBOX.accountNumber,
    },
    created_at: now,
  };
  db.audit_logs = [auditEntry, ...(db.audit_logs || [])];

  cachedDb = db;
  micrositeCache = null;
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(MICROSITE_CACHE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  await savePlatformPaymentAccountsToFirestore(normalized, input.actorUserId);
  emitDbUpdated();
  return normalized;
}

export async function clientUpdateReceivingAccount(input: {
  userId: string;
  organizationId?: string;
  receivingAccount: ReceivingAccount;
}): Promise<ReceivingAccount> {
  if (!input.userId) {
    throw new Error("Please sign in to update your receiving account.");
  }
  const cleanName = String(input.receivingAccount.account_name || "").trim();
  const cleanNumber = String(input.receivingAccount.account_number || "").trim();
  if (!cleanName || !cleanNumber) {
    throw new Error("Account holder name and account/wallet number are required.");
  }

  const now = new Date().toISOString();
  const savedAccount: ReceivingAccount = {
    method: input.receivingAccount.method,
    account_name: cleanName,
    account_number: cleanNumber,
    account_type: input.receivingAccount.account_type || "PERSONAL",
    bank_name: input.receivingAccount.bank_name?.trim() || undefined,
    branch_name: input.receivingAccount.branch_name?.trim() || undefined,
    routing_number: input.receivingAccount.routing_number?.trim() || undefined,
    instructions: input.receivingAccount.instructions?.trim() || undefined,
    updated_at: now,
    updated_by_user_id: input.userId,
  };

  const db = await fetchDatabaseState();
  const profile = db.profiles.find((p) => p.id === input.userId);
  if (profile) {
    profile.receiving_account = savedAccount;
  }

  if (input.organizationId) {
    const org = db.organizations.find((o) => o.id === input.organizationId);
    if (org) {
      org.payout_settings = savedAccount;
    }
  }

  const ownedVenues = (db.venue_profiles || []).filter(
    (vp) => vp.owner_user_id === input.userId
  );
  for (const vp of ownedVenues) {
    vp.receiving_account = savedAccount;
  }

  const ownedServices = (db.vendor_services || []).filter(
    (vs) => vs.vendor_user_id === input.userId
  );
  for (const vs of ownedServices) {
    vs.receiving_account = savedAccount;
  }

  const auditEntry: AuditLog = {
    id: `aud-${Date.now().toString(36)}-${browserRandomHex(2).toLowerCase()}`,
    actor_id: input.userId,
    actor_name: profile?.display_name || cleanName,
    actor_role: profile?.platform_role || "ATTENDEE",
    action: "RECEIVING_ACCOUNT_UPDATED",
    resource_type: input.organizationId ? "organizations" : "profiles",
    resource_id: input.organizationId || input.userId,
    metadata: {
      method: savedAccount.method,
      account_type: savedAccount.account_type || "PERSONAL",
      account_masked: cleanNumber.slice(-4),
    },
    created_at: now,
  };
  db.audit_logs = [auditEntry, ...(db.audit_logs || [])];

  cachedDb = db;
  await saveReceivingAccountToFirestore({
    userId: input.userId,
    organizationId: input.organizationId,
    receivingAccount: savedAccount,
    profileSnapshot: profile,
  });
  await Promise.all([
    ...ownedVenues.map((vp) => saveVenueProfileToFirestore(vp)),
    ...ownedServices.map((vs) => saveVendorServiceToFirestore(vs)),
  ]);
  emitDbUpdated();
  return savedAccount;
}
