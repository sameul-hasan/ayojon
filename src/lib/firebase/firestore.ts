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
import type {
  DatabaseState,
  EventRecord,
  TicketType,
  Profile,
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
      eventsMap.set(ev.id, ev);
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
        liveProfiles.push(d.data() as Profile);
      });
      seed.profiles = liveProfiles;
    } catch {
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

    // 6. Tickets from Firestore
    try {
      const ticketsSnapshot = await getDocs(collection(fs, "tickets"));
      const liveTickets: TicketRecord[] = [];
      ticketsSnapshot.forEach((d) => {
        liveTickets.push(d.data() as TicketRecord);
      });
      if (liveTickets.length > 0) {
        const ticketMap = new Map<string, TicketRecord>();
        seed.tickets.forEach((t) => ticketMap.set(t.id, t));
        liveTickets.forEach((t) => ticketMap.set(t.id, t));
        seed.tickets = Array.from(ticketMap.values());
      }
    } catch {
      // Use fallback
    }

    // 7. Orders from Firestore
    try {
      const ordersSnapshot = await getDocs(collection(fs, "orders"));
      const liveOrders: Order[] = [];
      ordersSnapshot.forEach((d) => {
        liveOrders.push(d.data() as Order);
      });
      if (liveOrders.length > 0) {
        const orderMap = new Map<string, Order>();
        seed.orders.forEach((o) => orderMap.set(o.id, o));
        liveOrders.forEach((o) => orderMap.set(o.id, o));
        seed.orders = Array.from(orderMap.values());
      }
    } catch {
      // Use fallback
    }

    // 8. Registrations from Firestore
    try {
      const regsSnapshot = await getDocs(collection(fs, "registrations"));
      const liveRegs: Registration[] = [];
      regsSnapshot.forEach((d) => {
        liveRegs.push(d.data() as Registration);
      });
      if (liveRegs.length > 0) {
        const regMap = new Map<string, Registration>();
        seed.registrations.forEach((r) => regMap.set(r.id, r));
        liveRegs.forEach((r) => regMap.set(r.id, r));
        seed.registrations = Array.from(regMap.values());
      }
    } catch {
      // Use fallback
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

    // 10. Venue Requests (RFQs) from Firestore
    try {
      const rfqSnapshot = await getDocs(collection(fs, "venue_requests"));
      const liveRfqs: VenueRequest[] = [];
      rfqSnapshot.forEach((d) => {
        liveRfqs.push(d.data() as VenueRequest);
      });
      if (liveRfqs.length > 0) {
        const rfqMap = new Map<string, VenueRequest>();
        seed.venue_requests.forEach((r) => rfqMap.set(r.id, r));
        liveRfqs.forEach((r) => rfqMap.set(r.id, r));
        seed.venue_requests = Array.from(rfqMap.values());
      }
    } catch {
      // Use fallback
    }

    // 11. Quotations from Firestore
    try {
      const quotesSnapshot = await getDocs(collection(fs, "quotations"));
      const liveQuotes: Quotation[] = [];
      quotesSnapshot.forEach((d) => {
        liveQuotes.push(d.data() as Quotation);
      });
      if (liveQuotes.length > 0) {
        const quoteMap = new Map<string, Quotation>();
        seed.quotations.forEach((q) => quoteMap.set(q.id, q));
        liveQuotes.forEach((q) => quoteMap.set(q.id, q));
        seed.quotations = Array.from(quoteMap.values());
      }
    } catch {
      // Use fallback
    }

    // 12. Venue Bookings from Firestore
    try {
      const bookingsSnapshot = await getDocs(collection(fs, "venue_bookings"));
      const liveBookings: VenueBooking[] = [];
      bookingsSnapshot.forEach((d) => {
        liveBookings.push(d.data() as VenueBooking);
      });
      if (liveBookings.length > 0) {
        const bookingMap = new Map<string, VenueBooking>();
        seed.venue_bookings.forEach((b) => bookingMap.set(b.id, b));
        liveBookings.forEach((b) => bookingMap.set(b.id, b));
        seed.venue_bookings = Array.from(bookingMap.values());
      }
    } catch {
      // Use fallback
    }

    // 13. Role Applications from Firestore (admin gets all; non-admin queries own)
    try {
      const appsSnapshot = await getDocs(collection(fs, "role_applications"));
      const appMap = new Map<string, RoleApplication>();
      (seed.role_applications || []).forEach((a) => appMap.set(a.id, a));
      appsSnapshot.forEach((d) => {
        const a = d.data() as RoleApplication;
        appMap.set(a.id, a);
      });
      seed.role_applications = Array.from(appMap.values()).sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      try {
        const uid = getFirebaseAuth()?.currentUser?.uid;
        if (uid) {
          const ownAppsSnap = await getDocs(
            query(collection(fs, "role_applications"), where("user_id", "==", uid))
          );
          const appMap = new Map<string, RoleApplication>();
          (seed.role_applications || []).forEach((a) => appMap.set(a.id, a));
          ownAppsSnap.forEach((d) => {
            const a = d.data() as RoleApplication;
            appMap.set(a.id, a);
          });
          seed.role_applications = Array.from(appMap.values()).sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        }
      } catch {
        // Fallback to seed/local cache
      }
    }

    // 14. Notifications from Firestore (admin gets all; non-admin queries own)
    try {
      const notifSnapshot = await getDocs(collection(fs, "notifications"));
      const notifMap = new Map<string, NotificationJob>();
      (seed.notifications || []).forEach((n) => notifMap.set(n.id, n));
      notifSnapshot.forEach((d) => {
        const n = d.data() as NotificationJob;
        notifMap.set(n.id, n);
      });
      seed.notifications = Array.from(notifMap.values()).sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      try {
        const uid = getFirebaseAuth()?.currentUser?.uid;
        if (uid) {
          const ownNotifSnap = await getDocs(
            query(collection(fs, "notifications"), where("user_id", "==", uid))
          );
          const notifMap = new Map<string, NotificationJob>();
          (seed.notifications || []).forEach((n) => notifMap.set(n.id, n));
          ownNotifSnap.forEach((d) => {
            const n = d.data() as NotificationJob;
            notifMap.set(n.id, n);
          });
          seed.notifications = Array.from(notifMap.values()).sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          );
        }
      } catch {
        // Fallback to seed/local cache
      }
    }

    // 15. Check-Ins from Firestore
    try {
      const checkInsSnapshot = await getDocs(collection(fs, "check_ins"));
      const checkInMap = new Map<string, CheckInRecord>();
      (seed.check_ins || []).forEach((c) => checkInMap.set(c.id, c));
      checkInsSnapshot.forEach((d) => {
        const c = d.data() as CheckInRecord;
        checkInMap.set(c.id, c);
      });
      seed.check_ins = Array.from(checkInMap.values()).sort((a, b) =>
        b.checked_in_at.localeCompare(a.checked_in_at)
      );
    } catch {
      // Use fallback
    }

    // 16. Organizations from Firestore
    try {
      const orgsSnapshot = await getDocs(collection(fs, "organizations"));
      const orgMap = new Map<string, Organization>();
      (seed.organizations || []).forEach((o) => orgMap.set(o.id, o));
      orgsSnapshot.forEach((d) => {
        const o = d.data() as Organization;
        orgMap.set(o.id, o);
      });
      seed.organizations = Array.from(orgMap.values());
    } catch {
      // Use fallback
    }

    // 17. Organization Members from Firestore
    try {
      const membersSnapshot = await getDocs(collection(fs, "organization_members"));
      const memMap = new Map<string, OrganizationMember>();
      (seed.organization_members || []).forEach((m) => memMap.set(m.id, m));
      membersSnapshot.forEach((d) => {
        const m = d.data() as OrganizationMember;
        memMap.set(m.id, m);
      });
      seed.organization_members = Array.from(memMap.values());
    } catch {
      // Use fallback
    }

    // 18. Sponsor Inquiries from Firestore
    try {
      const sponsorSnapshot = await getDocs(collection(fs, "sponsor_inquiries"));
      const sponsorMap = new Map<string, SponsorInquiry>();
      (seed.sponsor_inquiries || []).forEach((s) => sponsorMap.set(s.id, s));
      sponsorSnapshot.forEach((d) => {
        const s = d.data() as SponsorInquiry;
        sponsorMap.set(s.id, s);
      });
      seed.sponsor_inquiries = Array.from(sponsorMap.values()).sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      // Use fallback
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

    // 20. RFQ Messages from Firestore
    try {
      const msgSnapshot = await getDocs(collection(fs, "rfq_messages"));
      const msgMap = new Map<string, RFQMessage>();
      (seed.rfq_messages || []).forEach((m) => msgMap.set(m.id, m));
      msgSnapshot.forEach((d) => {
        const m = d.data() as RFQMessage;
        msgMap.set(m.id, m);
      });
      seed.rfq_messages = Array.from(msgMap.values()).sort((a, b) =>
        a.created_at.localeCompare(b.created_at)
      );
    } catch {
      // Use fallback
    }

    // 21. Campaign Links from Firestore
    try {
      const linksSnapshot = await getDocs(collection(fs, "campaign_links"));
      const linkMap = new Map<string, CampaignLink>();
      (seed.campaign_links || []).forEach((l) => linkMap.set(l.id, l));
      linksSnapshot.forEach((d) => {
        const l = d.data() as CampaignLink;
        linkMap.set(l.id, l);
      });
      seed.campaign_links = Array.from(linkMap.values());
    } catch {
      // Use fallback
    }

    // 22. Abuse Reports from Firestore (admin-readable only; gracefully ignored for non-admins)
    try {
      const reportsSnapshot = await getDocs(collection(fs, "reports"));
      const repMap = new Map<string, AbuseReport>();
      (seed.reports || []).forEach((r) => repMap.set(r.id, r));
      reportsSnapshot.forEach((d) => {
        const r = d.data() as AbuseReport;
        repMap.set(r.id, r);
      });
      seed.reports = Array.from(repMap.values()).sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    } catch {
      // Non-admin read rejected by rules; fall back cleanly
    }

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
 * Fetches a single user profile from Cloud Firestore.
 */
export async function fetchUserProfileFromFirestore(uid: string): Promise<Profile | null> {
  const fs = getFirestoreDb();
  if (!fs) return null;

  try {
    const snap = await getDoc(doc(fs, "profiles", uid));
    if (snap.exists()) {
      return snap.data() as Profile;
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

    // 6. Seed venue requests
    if (seed.venue_requests && seed.venue_requests.length > 0) {
      for (const rfq of seed.venue_requests) {
        await setDoc(doc(fs, "venue_requests", rfq.id), rfq);
      }
    }

    // 7. Seed quotations
    if (seed.quotations && seed.quotations.length > 0) {
      for (const q of seed.quotations) {
        await setDoc(doc(fs, "quotations", q.id), q);
      }
    }

    console.info("[Firestore] Seed data written to Cloud Firestore successfully.");
  } catch (err: any) {
    console.warn("[Firestore] Error seeding initial data:", err?.message);
  }
}
