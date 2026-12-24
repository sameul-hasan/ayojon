/**
 * Firebase Firestore Client Adapter
 * Provides real-time synchronization between Cloud Firestore and Aayojon database state.
 * Location: src/lib/firebase/firestore.ts
 */

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseApp, getFirebaseAuth } from "./client";
import { isFirebaseConfigured } from "./config";
import {
  PLATFORM_CNAME_TARGET,
  defaultEventCname,
  isPlatformSubdomain,
} from "../domain-routing";
import {
  PLATFORM_PAYMENT_ACCOUNTS_DOC_ID,
  getEffectivePlatformPaymentAccounts,
} from "../commission";
import type {
  DatabaseState,
  EventRecord,
  TicketType,
  Profile,
  PlatformRole,
  Venue,
  VenueProfile,
  Category,
  TicketRecord,
  Order,
  Registration,
  VenueRequest,
  Quotation,
  VenueBooking,
  RoleApplication,
  NotificationJob,
  CheckInRecord,
  Organization,
  OrganizationMember,
  SponsorInquiry,
  VendorServiceListing,
  RFQMessage,
  AbuseReport,
  CampaignLink,
  PlatformPaymentAccountsMap,
  ReceivingAccount,
} from "../types";
import { createInitialSeed } from "../seed";

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

let cachedFirestore: Firestore | null = null;

export function getFirestoreDb(): Firestore | null {
  if (cachedFirestore) return cachedFirestore;
  if (!isFirebaseConfigured()) return null;

  try {
    const app = getFirebaseApp();
    cachedFirestore = getFirestore(app);
    return cachedFirestore;
  } catch (err) {
    console.warn("[Firestore] Initialization notice:", err);
    return null;
  }
}

export interface PublicMicrositeSnapshot {
  events: EventRecord[];
  ticket_types: TicketType[];
  organizations: Organization[];
  venues: Venue[];
  categories: Category[];
  sponsor_inquiries: SponsorInquiry[];
  platform_payment_accounts?: PlatformPaymentAccountsMap;
}

/**
 * Fast parallel public catalog loader for event/organization subdomains and public pages.
 * Runs 1 parallel batch (5 public collections) instead of 22 sequential reads.
 */
export async function loadPublicMicrositeStateFromFirestore(): Promise<PublicMicrositeSnapshot | null> {
  const fs = getFirestoreDb();
  if (!fs) return null;

  try {
    const [eventsSnapshot, ticketsSnapshot, orgsSnapshot, venuesSnapshot, catsSnapshot] =
      await Promise.all([
        getDocs(collection(fs, "events")),
        getDocs(collection(fs, "ticket_types")).catch(() => null),
        getDocs(collection(fs, "organizations")).catch(() => null),
        getDocs(collection(fs, "venues")).catch(() => null),
        getDocs(collection(fs, "categories")).catch(() => null),
      ]);

    const seed = createInitialSeed();

    const eventsMap = new Map<string, EventRecord>();
    seed.events.forEach((e) => eventsMap.set(e.id, e));
    eventsSnapshot.forEach((d) => {
      const ev = d.data() as EventRecord;
      const hydratedCname = ev.custom_cname || defaultEventCname(ev.slug);
      eventsMap.set(ev.id, {
        ...ev,
        custom_cname: hydratedCname,
        cname_target: ev.cname_target || PLATFORM_CNAME_TARGET,
        cname_status:
          ev.cname_status || (isPlatformSubdomain(hydratedCname) ? "ACTIVE" : "PENDING_DNS"),
      });
    });

    if (ticketsSnapshot) {
      const ticketMap = new Map<string, TicketType>();
      seed.ticket_types.forEach((t) => ticketMap.set(t.id, t));
      ticketsSnapshot.forEach((d) => {
        const tt = d.data() as TicketType;
        ticketMap.set(tt.id, tt);
      });
      seed.ticket_types = Array.from(ticketMap.values());
    }

    let platformPaymentAccounts = getEffectivePlatformPaymentAccounts();
    if (orgsSnapshot) {
      const orgMap = new Map<string, Organization>();
      seed.organizations.forEach((o) => orgMap.set(o.id, o));
      orgsSnapshot.forEach((d) => {
        if (d.id === PLATFORM_PAYMENT_ACCOUNTS_DOC_ID) {
          const data = d.data() as { accounts?: Partial<PlatformPaymentAccountsMap> };
          platformPaymentAccounts = getEffectivePlatformPaymentAccounts(data?.accounts);
          return;
        }
        const o = d.data() as Organization;
        orgMap.set(o.id, o);
      });
      seed.organizations = Array.from(orgMap.values());
    }

    if (venuesSnapshot && !venuesSnapshot.empty) {
      const venues: Venue[] = [];
      venuesSnapshot.forEach((d) => venues.push(d.data() as Venue));
      if (venues.length > 0) seed.venues = venues;
    }

    if (catsSnapshot && !catsSnapshot.empty) {
      const categories: Category[] = [];
      catsSnapshot.forEach((d) => categories.push(d.data() as Category));
      if (categories.length > 0) seed.categories = categories;
    }

    return {
      events: Array.from(eventsMap.values()),
      ticket_types: seed.ticket_types,
      organizations: seed.organizations,
      venues: seed.venues,
      categories: seed.categories,
      sponsor_inquiries: [],
      platform_payment_accounts: platformPaymentAccounts,
    };
  } catch (err) {
    console.warn("[Firestore] Fast public microsite load fallback:", err);
    return null;
  }
}

/**
 * Loads dynamic database state from Cloud Firestore.
 * Automatically seeds the database if collections are currently empty.
 */
export async function loadFirestoreState(): Promise<DatabaseState | null> {
  const fs = getFirestoreDb();
  if (!fs) return null;

  try {
    const eventsSnapshot = await getDocs(collection(fs, "events"));

    // If Firestore has no events yet, seed initial events into Firestore
    if (eventsSnapshot.empty) {
      console.info("[Firestore] Initializing Firestore with seed catalog...");
      const initialSeed = createInitialSeed();
      await seedFirestore(fs, initialSeed);
      return initialSeed;
    }

    const seed = createInitialSeed();

    // 1. Events from Firestore (overlay onto seed catalog)
    const eventsMap = new Map<string, EventRecord>();
    seed.events.forEach((e) => eventsMap.set(e.id, e));
    eventsSnapshot.forEach((d) => {
      const ev = d.data() as EventRecord;
      const hydratedCname = ev.custom_cname || defaultEventCname(ev.slug);
      eventsMap.set(ev.id, {
        ...ev,
        custom_cname: hydratedCname,
        cname_target: ev.cname_target || PLATFORM_CNAME_TARGET,
        cname_status:
          ev.cname_status || (isPlatformSubdomain(hydratedCname) ? "ACTIVE" : "PENDING_DNS"),
      });
    });
    const events = Array.from(eventsMap.values());

    // 2. Ticket types from Firestore (overlay onto seed ticket types)
    try {
      const ticketsSnapshot = await getDocs(collection(fs, "ticket_types"));
      const ticketMap = new Map<string, TicketType>();
      seed.ticket_types.forEach((t) => ticketMap.set(t.id, t));
      ticketsSnapshot.forEach((d) => {
        const tt = d.data() as TicketType;
        ticketMap.set(tt.id, tt);
      });
      seed.ticket_types = Array.from(ticketMap.values());
    } catch {
      // Use fallback
    }

    // 3. Profiles from Firestore (strictly live registered accounts; no hardcoded demo users)
    try {
      const profilesSnapshot = await getDocs(collection(fs, "profiles"));
      const liveProfiles: Profile[] = [];
      profilesSnapshot.forEach((d) => {
        liveProfiles.push(normalizeFirestoreProfile(d.id, d.data() as Record<string, any>));
      });
      seed.profiles = liveProfiles;
    } catch (err) {
      console.warn("[Firestore] Failed to load profiles:", err);
      seed.profiles = [];
    }

    // 4. Venues from Firestore
    try {
      const venuesSnapshot = await getDocs(collection(fs, "venues"));
      const venues: Venue[] = [];
      venuesSnapshot.forEach((d) => {
        venues.push(d.data() as Venue);
      });
      if (venues.length > 0) {
        seed.venues = venues;
      }
    } catch {
      // Use fallback
    }

    // 5. Categories from Firestore
    try {
      const catsSnapshot = await getDocs(collection(fs, "categories"));
      const categories: Category[] = [];
      catsSnapshot.forEach((d) => {
        categories.push(d.data() as Category);
      });
      if (categories.length > 0) {
        seed.categories = categories;
      }
    } catch {
      // Use fallback
    }

    // 6. Tickets from Firestore (strictly live user/event tickets; no demo overlay)
    try {
      const ticketsSnapshot = await getDocs(collection(fs, "tickets"));
      const liveTickets: TicketRecord[] = [];
      ticketsSnapshot.forEach((d) => {
        liveTickets.push(d.data() as TicketRecord);
      });
      seed.tickets = liveTickets;
    } catch {
      seed.tickets = [];
    }

    // 7. Orders from Firestore (strictly live orders; no demo overlay)
    try {
      const ordersSnapshot = await getDocs(collection(fs, "orders"));
      const liveOrders: Order[] = [];
      ordersSnapshot.forEach((d) => {
        liveOrders.push(d.data() as Order);
      });
      seed.orders = liveOrders;
    } catch {
      seed.orders = [];
    }

    // 8. Registrations from Firestore (strictly live registrations; no demo overlay)
    try {
      const regsSnapshot = await getDocs(collection(fs, "registrations"));
      const liveRegs: Registration[] = [];
      regsSnapshot.forEach((d) => {
        liveRegs.push(d.data() as Registration);
      });
      seed.registrations = liveRegs;
    } catch {
      seed.registrations = [];
    }

    // 9. Venue Profiles from Firestore
    try {
      const vpSnapshot = await getDocs(collection(fs, "venue_profiles"));
      const liveVps: VenueProfile[] = [];
      vpSnapshot.forEach((d) => {
        liveVps.push(d.data() as VenueProfile);
      });
      if (liveVps.length > 0) {
        const vpMap = new Map<string, VenueProfile>();
        seed.venue_profiles.forEach((v) => vpMap.set(v.id, v));
        liveVps.forEach((v) => vpMap.set(v.id, v));
        seed.venue_profiles = Array.from(vpMap.values());
      }
    } catch {
      // Use fallback
    }

    // 10. Venue Requests (RFQs) from Firestore (strictly live RFQs; no demo overlay)
    try {
      const rfqSnapshot = await getDocs(collection(fs, "venue_requests"));
      const liveRfqs: VenueRequest[] = [];
      rfqSnapshot.forEach((d) => {
        liveRfqs.push(d.data() as VenueRequest);
      });
      seed.venue_requests = liveRfqs.sort((a, b) =>
        String(b.created_at || "").localeCompare(String(a.created_at || ""))
      );
    } catch {
      seed.venue_requests = [];
    }

    // 11. Quotations from Firestore (strictly live quotations; no demo overlay)
    try {
      const quotesSnapshot = await getDocs(collection(fs, "quotations"));
      const liveQuotes: Quotation[] = [];
      quotesSnapshot.forEach((d) => {
        liveQuotes.push(d.data() as Quotation);
      });
      seed.quotations = liveQuotes.sort((a, b) =>
        String(b.created_at || "").localeCompare(String(a.created_at || ""))
      );
    } catch {
      seed.quotations = [];
    }

    // 12. Venue Bookings from Firestore (strictly live bookings; no demo overlay)
    try {
      const bookingsSnapshot = await getDocs(collection(fs, "venue_bookings"));
      const liveBookings: VenueBooking[] = [];
      bookingsSnapshot.forEach((d) => {
        liveBookings.push(d.data() as VenueBooking);
      });
      seed.venue_bookings = liveBookings.sort((a, b) =>
        String(b.created_at || "").localeCompare(String(a.created_at || ""))
      );
    } catch {
      seed.venue_bookings = [];
    }

    // 13. Role Applications from Firestore (admin gets all; non-admin queries own)
    try {
      const appsSnapshot = await getDocs(collection(fs, "role_applications"));
      const liveApps: RoleApplication[] = [];
      appsSnapshot.forEach((d) => {
        liveApps.push(d.data() as RoleApplication);
      });
      seed.role_applications = liveApps.sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      try {
        const uid = getFirebaseAuth()?.currentUser?.uid;
        if (uid) {
          const ownAppsSnap = await getDocs(
            query(collection(fs, "role_applications"), where("user_id", "==", uid))
          );
          const ownApps: RoleApplication[] = [];
          ownAppsSnap.forEach((d) => {
            ownApps.push(d.data() as RoleApplication);
          });
          seed.role_applications = ownApps.sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        } else {
          seed.role_applications = [];
        }
      } catch {
        seed.role_applications = [];
      }
    }

    // 14. Notifications from Firestore (admin gets all; non-admin queries own)
    try {
      const notifSnapshot = await getDocs(collection(fs, "notifications"));
      const liveNotifs: NotificationJob[] = [];
      notifSnapshot.forEach((d) => {
        liveNotifs.push(d.data() as NotificationJob);
      });
      seed.notifications = liveNotifs.sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      try {
        const uid = getFirebaseAuth()?.currentUser?.uid;
        if (uid) {
          const ownNotifSnap = await getDocs(
            query(collection(fs, "notifications"), where("user_id", "==", uid))
          );
          const ownNotifs: NotificationJob[] = [];
          ownNotifSnap.forEach((d) => {
            ownNotifs.push(d.data() as NotificationJob);
          });
          seed.notifications = ownNotifs.sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        } else {
          seed.notifications = [];
        }
      } catch {
        seed.notifications = [];
      }
    }

    // 15. Check-Ins from Firestore (strictly live check-ins; no demo overlay)
    try {
      const checkInsSnapshot = await getDocs(collection(fs, "check_ins"));
      const liveCheckIns: CheckInRecord[] = [];
      checkInsSnapshot.forEach((d) => {
        liveCheckIns.push(d.data() as CheckInRecord);
      });
      seed.check_ins = liveCheckIns.sort((a, b) =>
        b.checked_in_at.localeCompare(a.checked_in_at)
      );
    } catch {
      seed.check_ins = [];
    }

    // 16. Organizations from Firestore (and platform payment account overrides)
    seed.platform_payment_accounts = getEffectivePlatformPaymentAccounts();
    try {
      const orgsSnapshot = await getDocs(collection(fs, "organizations"));
      const orgMap = new Map<string, Organization>();
      (seed.organizations || []).forEach((o) => orgMap.set(o.id, o));
      orgsSnapshot.forEach((d) => {
        if (d.id === PLATFORM_PAYMENT_ACCOUNTS_DOC_ID) {
          const data = d.data() as { accounts?: Partial<PlatformPaymentAccountsMap> };
          seed.platform_payment_accounts = getEffectivePlatformPaymentAccounts(data?.accounts);
          return;
        }
        const o = d.data() as Organization;
        orgMap.set(o.id, o);
      });
      seed.organizations = Array.from(orgMap.values());
    } catch {
      // Use fallback
    }

    // 17. Organization Members from Firestore (strictly live org members)
    try {
      const membersSnapshot = await getDocs(collection(fs, "organization_members"));
      const liveMembers: OrganizationMember[] = [];
      membersSnapshot.forEach((d) => {
        liveMembers.push(d.data() as OrganizationMember);
      });
      seed.organization_members = liveMembers;
    } catch {
      seed.organization_members = [];
    }

    // 18. Sponsor Inquiries from Firestore (strictly live sponsor bids)
    try {
      const sponsorSnapshot = await getDocs(collection(fs, "sponsor_inquiries"));
      const liveSponsors: SponsorInquiry[] = [];
      sponsorSnapshot.forEach((d) => {
        liveSponsors.push(d.data() as SponsorInquiry);
      });
      seed.sponsor_inquiries = liveSponsors.sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      seed.sponsor_inquiries = [];
    }

    // 19. Vendor Services from Firestore
    try {
      const vsSnapshot = await getDocs(collection(fs, "vendor_services"));
      const vsMap = new Map<string, VendorServiceListing>();
      (seed.vendor_services || []).forEach((v) => vsMap.set(v.id, v));
      vsSnapshot.forEach((d) => {
        const v = d.data() as VendorServiceListing;
        vsMap.set(v.id, v);
      });
      seed.vendor_services = Array.from(vsMap.values());
    } catch {
      // Use fallback
    }

    // 20. RFQ Messages from Firestore (strictly live messages)
    try {
      const msgSnapshot = await getDocs(collection(fs, "rfq_messages"));
      const liveMsgs: RFQMessage[] = [];
      msgSnapshot.forEach((d) => {
        liveMsgs.push(d.data() as RFQMessage);
      });
      seed.rfq_messages = liveMsgs.sort((a, b) =>
        a.created_at.localeCompare(b.created_at)
      );
    } catch {
      seed.rfq_messages = [];
    }

    // 21. Campaign Links from Firestore (strictly live UTM links)
    try {
      const linksSnapshot = await getDocs(collection(fs, "campaign_links"));
      const liveLinks: CampaignLink[] = [];
      linksSnapshot.forEach((d) => {
        liveLinks.push(d.data() as CampaignLink);
      });
      seed.campaign_links = liveLinks;
    } catch {
      seed.campaign_links = [];
    }

    // 22. Abuse Reports from Firestore (admin-readable only; strictly live)
    try {
      const reportsSnapshot = await getDocs(collection(fs, "reports"));
      const liveReports: AbuseReport[] = [];
      reportsSnapshot.forEach((d) => {
        liveReports.push(d.data() as AbuseReport);
      });
      seed.reports = liveReports.sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      seed.reports = [];
    }

    seed.audit_logs = [];

    return {
      ...seed,
      events,
    };
  } catch (err: any) {
    console.warn("[Firestore] Could not load state from Firestore, falling back:", err?.message);
    return null;
  }
}

/**
 * Saves or updates an event directly in Cloud Firestore.
 */
export async function saveEventToFirestore(
  event: EventRecord,
  ticketTypes?: TicketType[]
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    const eventRef = doc(fs, "events", event.id);
    await setDoc(eventRef, event, { merge: true });

    if (ticketTypes && ticketTypes.length > 0) {
      const batch = writeBatch(fs);
      for (const t of ticketTypes) {
        const ticketRef = doc(fs, "ticket_types", t.id);
        batch.set(ticketRef, t, { merge: true });
      }
      await batch.commit();
    }
    console.info(`[Firestore] Event "${event.title}" saved to Firestore successfully.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save event to Firestore:", err?.message);
  }
}

/**
 * Updates an event's publication or status in Cloud Firestore.
 */
export async function updateEventStatusInFirestore(
  eventId: string,
  updates: Partial<EventRecord>
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    const eventRef = doc(fs, "events", eventId);
    await updateDoc(eventRef, {
      ...updates,
      updated_at: new Date().toISOString(),
    });
    console.info(`[Firestore] Event ${eventId} updated in Firestore successfully.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to update event in Firestore:", err?.message);
  }
}

/**
 * Synchronizes a user's profile document in Cloud Firestore (/profiles/{uid}).
 * Pass `omitRoleOnUpdate: true` for normal user login merges so non-admin logins
 * never attempt to overwrite server/admin-managed `platform_role`.
 */
export async function syncUserProfileToFirestore(
  profile: Partial<Profile> & { id: string },
  options?: { omitRoleOnUpdate?: boolean }
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    const profRef = doc(fs, "profiles", profile.id);
    const payload: Record<string, any> = {
      id: profile.id,
      email: profile.email || "",
      display_name: profile.display_name || profile.email?.split("@")[0] || "User",
      avatar_url: profile.avatar_url || null,
      phone: profile.phone || null,
      organization_label: profile.organization_label || null,
      preferred_city: profile.preferred_city || "Dhaka",
      interests: profile.interests || [],
      mfa_enabled: !!profile.mfa_enabled,
      updated_at: new Date().toISOString(),
    };
    if (!options?.omitRoleOnUpdate) {
      payload.platform_role = profile.platform_role || "ATTENDEE";
      payload.created_at = profile.created_at || new Date().toISOString();
    }
    await setDoc(profRef, payload, { merge: true });
    console.info(`[Firestore] Profile for ${profile.display_name || profile.id} synced to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to sync user profile to Firestore:", err?.message);
  }
}

/**
 * Updates a user profile document in Cloud Firestore (admin role, suspension, or metadata update).
 * Throws on Firestore error so callers can surface permission/validation errors cleanly.
 */
export async function updateUserProfileInFirestore(
  uid: string,
  updates: Partial<Profile> & { is_suspended?: boolean }
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  const profRef = doc(fs, "profiles", uid);
  await setDoc(
    profRef,
    stripUndefined({
      ...updates,
      id: uid,
      updated_at: new Date().toISOString(),
    }),
    { merge: true }
  );
}

/**
 * Deletes a user profile document from Cloud Firestore (/profiles/{uid}).
 */
export async function deleteUserProfileFromFirestore(uid: string): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  await deleteDoc(doc(fs, "profiles", uid));
}

/**
 * Normalizes any legacy/lowercase role string into a valid PlatformRole.
 */
export function normalizePlatformRole(raw?: unknown): PlatformRole {
  const norm = String(raw || "")
    .trim()
    .toUpperCase();
  switch (norm) {
    case "SUPER_ADMIN":
      return "SUPER_ADMIN";
    case "ADMIN":
      return "ADMIN";
    case "ORGANIZER":
    case "ORGANIZER_OWNER":
      return "ORGANIZER_OWNER";
    case "EVENT_MANAGER":
      return "EVENT_MANAGER";
    case "STAFF":
    case "CHECKIN_STAFF":
      return "CHECKIN_STAFF";
    case "SPONSOR":
      return "SPONSOR";
    case "VENUE_OWNER":
      return "VENUE_OWNER";
    case "VENDOR":
      return "VENDOR";
    default:
      return "ATTENDEE";
  }
}

/**
 * Normalizes a raw Firestore /profiles/{uid} document into a safe Profile object.
 */
export function normalizeFirestoreProfile(
  docId: string,
  raw: Record<string, any>
): Profile {
  const email = typeof raw?.email === "string" ? raw.email : "";
  const displayName =
    raw?.display_name ||
    raw?.displayName ||
    (email ? email.split("@")[0] : "User");
  const isSuspended =
    raw?.status === "SUSPENDED" || raw?.is_suspended === true;

  return {
    ...(raw as Profile),
    id: typeof raw?.id === "string" && raw.id.trim() ? raw.id : docId,
    email,
    display_name: displayName,
    platform_role: normalizePlatformRole(raw?.platform_role || raw?.role),
    status: isSuspended ? "SUSPENDED" : "ACTIVE",
    created_at: raw?.created_at || raw?.createdAt || new Date().toISOString(),
  };
}

/**
 * Directly fetches all user profiles from Cloud Firestore (/profiles).
 * Throws on Firestore error so callers can surface permission/network issues.
 */
export async function fetchAllProfilesFromFirestore(): Promise<Profile[]> {
  const fs = getFirestoreDb();
  if (!fs) return [];

  const snap = await getDocs(collection(fs, "profiles"));
  const list: Profile[] = [];
  snap.forEach((d) => {
    list.push(normalizeFirestoreProfile(d.id, d.data() as Record<string, any>));
  });
  return list;
}

/**
 * Fetches a single user profile from Cloud Firestore.
 */
export async function fetchUserProfileFromFirestore(uid: string): Promise<Profile | null> {
  const fs = getFirestoreDb();
  if (!fs) return null;

  try {
    const snap = await getDoc(doc(fs, "profiles", uid));
    if (snap.exists()) {
      return normalizeFirestoreProfile(snap.id, snap.data() as Record<string, any>);
    }
    return null;
  } catch (err: any) {
    console.warn("[Firestore] Could not fetch profile from Firestore:", err?.message);
    return null;
  }
}

/**
 * Saves a ticket record directly to Cloud Firestore.
 */
export async function saveTicketToFirestore(ticket: TicketRecord): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "tickets", ticket.id), ticket, { merge: true });
    console.info(`[Firestore] Ticket ${ticket.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save ticket to Firestore:", err?.message);
  }
}

/**
 * Saves an order directly to Cloud Firestore.
 */
export async function saveOrderToFirestore(order: Order): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "orders", order.id), order, { merge: true });
    console.info(`[Firestore] Order ${order.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save order to Firestore:", err?.message);
  }
}

/**
 * Saves a registration directly to Cloud Firestore.
 */
export async function saveRegistrationToFirestore(reg: Registration): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "registrations", reg.id), reg, { merge: true });
    console.info(`[Firestore] Registration ${reg.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save registration to Firestore:", err?.message);
  }
}

/**
 * Saves a venue profile directly to Cloud Firestore.
 */
export async function saveVenueProfileToFirestore(vp: VenueProfile): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "venue_profiles", vp.id), vp, { merge: true });
    console.info(`[Firestore] VenueProfile ${vp.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save venue profile to Firestore:", err?.message);
  }
}

/**
 * Saves a venue request (RFQ) directly to Cloud Firestore.
 */
export async function saveVenueRequestToFirestore(rfq: VenueRequest): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "venue_requests", rfq.id), rfq, { merge: true });
    console.info(`[Firestore] VenueRequest ${rfq.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save venue request to Firestore:", err?.message);
  }
}

/**
 * Saves a quotation directly to Cloud Firestore.
 */
export async function saveQuotationToFirestore(quote: Quotation): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "quotations", quote.id), quote, { merge: true });
    console.info(`[Firestore] Quotation ${quote.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save quotation to Firestore:", err?.message);
  }
}

/**
 * Saves a venue booking directly to Cloud Firestore.
 */
export async function saveVenueBookingToFirestore(booking: VenueBooking): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "venue_bookings", booking.id), booking, { merge: true });
    console.info(`[Firestore] VenueBooking ${booking.id} saved to Firestore.`);
  } catch (err: any) {
    console.warn("[Firestore] Failed to save venue booking to Firestore:", err?.message);
  }
}

/**
 * Saves or updates a role application in Cloud Firestore.
 */
export async function saveRoleApplicationToFirestore(
  app: RoleApplication,
  throwOnError = false
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "role_applications", app.id), stripUndefined(app), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save role application to Firestore:", err?.message);
    if (throwOnError) throw err;
  }
}

/**
 * Saves or updates a notification job in Cloud Firestore.
 */
export async function saveNotificationToFirestore(notif: NotificationJob): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "notifications", notif.id), stripUndefined(notif), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save notification to Firestore:", err?.message);
  }
}

/**
 * Batch-marks notifications as read in Cloud Firestore.
 */
export async function markNotificationsReadInFirestore(
  notifIds: string[],
  readAt: string
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs || notifIds.length === 0) return;

  try {
    const batch = writeBatch(fs);
    for (const id of notifIds.slice(0, 50)) {
      batch.set(doc(fs, "notifications", id), { read_at: readAt }, { merge: true });
    }
    await batch.commit();
  } catch (err: any) {
    console.warn("[Firestore] Failed to mark notifications read in Firestore:", err?.message);
  }
}

/**
 * Saves a check-in scan record in Cloud Firestore.
 */
export async function saveCheckInToFirestore(checkIn: CheckInRecord): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "check_ins", checkIn.id), stripUndefined(checkIn), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save check-in to Firestore:", err?.message);
  }
}

/**
 * Saves or updates an organization in Cloud Firestore.
 */
export async function saveOrganizationToFirestore(org: Organization): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "organizations", org.id), stripUndefined(org), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save organization to Firestore:", err?.message);
  }
}

/**
 * Saves or updates an organization membership in Cloud Firestore.
 */
export async function saveOrgMemberToFirestore(
  member: OrganizationMember,
  throwOnError = false
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "organization_members", member.id), stripUndefined(member), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save organization member to Firestore:", err?.message);
    if (throwOnError) throw err;
  }
}

/**
 * Deletes an organization membership document from Cloud Firestore.
 */
export async function deleteOrgMemberFromFirestore(memberId: string): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  await deleteDoc(doc(fs, "organization_members", memberId));
}

/**
 * Saves or updates a sponsor inquiry in Cloud Firestore.
 */
export async function saveSponsorInquiryToFirestore(inquiry: SponsorInquiry): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "sponsor_inquiries", inquiry.id), stripUndefined(inquiry), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save sponsor inquiry to Firestore:", err?.message);
  }
}

/**
 * Saves or updates a vendor service listing in Cloud Firestore.
 */
export async function saveVendorServiceToFirestore(service: VendorServiceListing): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "vendor_services", service.id), stripUndefined(service), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save vendor service to Firestore:", err?.message);
  }
}

/**
 * Saves an RFQ negotiation message in Cloud Firestore.
 */
export async function saveRfqMessageToFirestore(msg: RFQMessage): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "rfq_messages", msg.id), stripUndefined(msg), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save RFQ message to Firestore:", err?.message);
  }
}

/**
 * Saves or updates an abuse/trust report in Cloud Firestore.
 */
export async function saveAbuseReportToFirestore(report: AbuseReport): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "reports", report.id), stripUndefined(report), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save abuse report to Firestore:", err?.message);
  }
}

/**
 * Saves or updates a campaign attribution link in Cloud Firestore.
 */
export async function saveCampaignLinkToFirestore(link: CampaignLink): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  try {
    await setDoc(doc(fs, "campaign_links", link.id), stripUndefined(link), { merge: true });
  } catch (err: any) {
    console.warn("[Firestore] Failed to save campaign link to Firestore:", err?.message);
  }
}

/**
 * Persists Admin-configured platform receiving accounts (bKash, Nagad, SSLCommerz)
 * in a dedicated settings document inside `organizations`.
 */
export async function savePlatformPaymentAccountsToFirestore(
  accounts: PlatformPaymentAccountsMap,
  updatedByUserId?: string
): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  const now = new Date().toISOString();
  await setDoc(
    doc(fs, "organizations", PLATFORM_PAYMENT_ACCOUNTS_DOC_ID),
    {
      id: PLATFORM_PAYMENT_ACCOUNTS_DOC_ID,
      name: "Platform Payment Accounts Config",
      slug: "__platform-payment-accounts",
      accounts,
      updated_at: now,
      updated_by_user_id: updatedByUserId || null,
    },
    { merge: true }
  );
}

/**
 * Persists a stakeholder's receiving/payout account on their profile and optional organization.
 */
export async function saveReceivingAccountToFirestore(input: {
  userId: string;
  organizationId?: string;
  receivingAccount: ReceivingAccount;
  profileSnapshot?: Partial<Profile>;
}): Promise<void> {
  const fs = getFirestoreDb();
  if (!fs) return;

  const now = new Date().toISOString();
  const payload = stripUndefined({
    id: input.userId,
    email: input.profileSnapshot?.email || "",
    receiving_account: stripUndefined(input.receivingAccount),
    updated_at: now,
  });
  await setDoc(doc(fs, "profiles", input.userId), payload, { merge: true });

  if (input.organizationId) {
    await setDoc(
      doc(fs, "organizations", input.organizationId),
      {
        payout_settings: stripUndefined(input.receivingAccount),
        updated_at: now,
      },
      { merge: true }
    );
  }
}

/**
 * Seeds initial demo data into Firestore collections so that fresh databases
 * immediately have all partner venues, categories, and published events.
 */
export async function seedFirestore(fs: Firestore, seed: DatabaseState): Promise<void> {
  try {
    // 1. Seed events
    for (const event of seed.events) {
      await setDoc(doc(fs, "events", event.id), event);
    }

    // 2. Seed ticket types
    for (const tt of seed.ticket_types) {
      await setDoc(doc(fs, "ticket_types", tt.id), tt);
    }

    // 3. Seed venues
    for (const venue of seed.venues) {
      await setDoc(doc(fs, "venues", venue.id), venue);
    }

    // 4. Seed categories
    for (const cat of seed.categories) {
      await setDoc(doc(fs, "categories", cat.id), cat);
    }

    // 5. Seed venue profiles
    if (seed.venue_profiles && seed.venue_profiles.length > 0) {
      for (const vp of seed.venue_profiles) {
        await setDoc(doc(fs, "venue_profiles", vp.id), vp);
      }
    }

    console.info("[Firestore] Public catalog seed data written to Cloud Firestore successfully.");
  } catch (err: any) {
    console.warn("[Firestore] Error seeding initial data:", err?.message);
  }
}
