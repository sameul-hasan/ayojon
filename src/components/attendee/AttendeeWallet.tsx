"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "@/components/ui/Link";
import {
  Bell,
  CalendarDays,
  Check,
  Heart,
  Lock,
  MapPin,
  Receipt,
  Search,
  ShieldCheck,
  Ticket,
  Trash2,
  User,
  X,
} from "lucide-react";
import type { DatabaseState, Profile, TicketRecord } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/States";
import { TicketCard, TicketQrModal } from "./TicketCard";
import { BookingHistory } from "./BookingHistory";
import { AlponaRosette, CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { clientTransferTicket, clientUpdateProfilePreferences } from "@/lib/client-api";

export type WalletSection =
  | "overview"
  | "tickets"
  | "upcoming"
  | "past"
  | "saved"
  | "orders"
  | "profile"
  | "settings";

type WalletTab = "passes" | "saved" | "orders" | "profile" | "security";
type PassFilter = "ALL" | "UPCOMING" | "VALID" | "USED" | "PAST";

interface AttendeeWalletProps {
  db: DatabaseState;
  currentUser: Profile;
  onSendToScanner?: (qrToken: string, eventId: string) => void;
  onVerifyPendingOrder?: (orderId: string) => Promise<void>;
  initialSection?: WalletSection;
}

const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"] as const;
const INTEREST_OPTIONS = ["Music", "Technology", "Business", "Art & Culture", "Education", "Sports", "Startups"];

function mapInitialTab(initialSection: WalletSection): { tab: WalletTab; filter: PassFilter } {
  switch (initialSection) {
    case "saved":
      return { tab: "saved", filter: "ALL" };
    case "orders":
      return { tab: "orders", filter: "ALL" };
    case "profile":
      return { tab: "profile", filter: "ALL" };
    case "settings":
      return { tab: "security", filter: "ALL" };
    case "upcoming":
      return { tab: "passes", filter: "UPCOMING" };
    case "past":
      return { tab: "passes", filter: "PAST" };
    default:
      return { tab: "passes", filter: "ALL" };
  }
}

export function AttendeeWallet({
  db,
  currentUser,
  onSendToScanner,
  onVerifyPendingOrder,
  initialSection = "overview",
}: AttendeeWalletProps) {
  const initial = useMemo(() => mapInitialTab(initialSection), [initialSection]);
  const [activeTab, setActiveTab] = useState<WalletTab>(initial.tab);
  const [passFilter, setPassFilter] = useState<PassFilter>(initial.filter);
  const [selectedTicket, setSelectedTicket] = useState<TicketRecord | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [ticketSearch, setTicketSearch] = useState("");

  // Profile edit state
  const [preferredCity, setPreferredCity] = useState(currentUser.preferred_city || "Dhaka");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    currentUser.interests.length ? currentUser.interests : ["Technology", "Startups"]
  );
  const [profileSaved, setProfileSaved] = useState(false);

  // Ticket transfer modal state
  const [transferTicketTarget, setTransferTicketTarget] = useState<TicketRecord | null>(null);
  const [transferName, setTransferName] = useState("");
  const [transferEmail, setTransferEmail] = useState("");
  const [transferPhone, setTransferPhone] = useState("");
  const [transferError, setTransferError] = useState<string | null>(null);
  const [transferSuccess, setTransferSuccess] = useState<string | null>(null);
  const [transferring, setTransferring] = useState(false);

  // Saved events state from localStorage
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);

  useEffect(() => {
    const syncFavs = () => {
      try {
        const raw = window.localStorage.getItem("aayojon:favorites");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedEventIds(parsed);
        }
      } catch {
        /* ignore */
      }
    };
    syncFavs();
    window.addEventListener("aayojon-favorites-updated", syncFavs);
    window.addEventListener("storage", syncFavs);
    return () => {
      window.removeEventListener("aayojon-favorites-updated", syncFavs);
      window.removeEventListener("storage", syncFavs);
    };
  }, []);

  const handleRemoveFavorite = (eventId: string) => {
    const updated = savedEventIds.filter((id) => id !== eventId);
    setSavedEventIds(updated);
    try {
      window.localStorage.setItem("aayojon:favorites", JSON.stringify(updated));
      window.dispatchEvent(new Event("aayojon-favorites-updated"));
    } catch {
      /* ignore */
    }
  };

  const handleSavePreferences = async () => {
    await clientUpdateProfilePreferences({
      userId: currentUser.id,
      preferredCity,
      interests: selectedInterests,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleOpenTransfer = (t: TicketRecord) => {
    setTransferTicketTarget(t);
    setTransferName("");
    setTransferEmail("");
    setTransferPhone("");
    setTransferError(null);
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTicketTarget) return;
    setTransferring(true);
    setTransferError(null);
    try {
      const res = await clientTransferTicket({
        ticketId: transferTicketTarget.id,
        actorUserId: currentUser.id,
        actorEmail: currentUser.email,
        recipientName: transferName,
        recipientEmail: transferEmail,
        recipientPhone: transferPhone,
      });
      setTransferSuccess(
        `Ticket transferred to ${transferEmail}. New pass #${res.newTicket.id.slice(0, 12)} issued and previous QR revoked.`
      );
      setTransferTicketTarget(null);
      setTimeout(() => setTransferSuccess(null), 6000);
    } catch (err: any) {
      setTransferError(err?.message || "Transfer failed.");
    } finally {
      setTransferring(false);
    }
  };

  // Tickets belonging to current user
  const myTickets = db.tickets.filter(
    (t) =>
      t.attendee_email.toLowerCase() === currentUser.email.toLowerCase() ||
      db.registrations.some((r) => r.id === t.registration_id && r.user_id === currentUser.id)
  );

  // Orders placed by current user
  const myOrders = db.orders.filter(
    (o) =>
      o.buyer_user_id === currentUser.id ||
      o.attendee_email.toLowerCase() === currentUser.email.toLowerCase()
  );

  const now = Date.now();
  const validCount = myTickets.filter((t) => t.status === "VALID").length;
  const usedCount = myTickets.filter((t) => t.status === "USED").length;
  const savedEvents = db.events.filter((e) => savedEventIds.includes(e.id));

  const filteredTickets = myTickets.filter((t) => {
    const event = db.events.find((e) => e.id === t.event_id);
    const matchesSearch =
      !ticketSearch.trim() ||
      (event && event.title.toLowerCase().includes(ticketSearch.toLowerCase())) ||
      t.ticket_type_name.toLowerCase().includes(ticketSearch.toLowerCase()) ||
      t.id.toLowerCase().includes(ticketSearch.toLowerCase());

    if (!matchesSearch) return false;

    const endsAt = event ? new Date(event.ends_at).getTime() : now + 1;
    switch (passFilter) {
      case "UPCOMING":
        return endsAt >= now;
      case "PAST":
        return endsAt < now;
      case "VALID":
        return t.status === "VALID";
      case "USED":
        return t.status === "USED";
      default:
        return true;
    }
  });

  const handleOpenQr = (t: TicketRecord) => {
    setSelectedTicket(t);
    setModalOpen(true);
  };

  const navItems: Array<{ id: WalletTab; label: string; icon: React.ReactNode; count?: number }> = [
    { id: "passes", label: "Passes", icon: <Ticket className="size-3.5" />, count: myTickets.length },
    { id: "saved", label: "Saved", icon: <Heart className="size-3.5" />, count: savedEvents.length },
    { id: "orders", label: "Orders", icon: <Receipt className="size-3.5" />, count: myOrders.length },
    { id: "profile", label: "Profile", icon: <User className="size-3.5" /> },
    { id: "security", label: "Security", icon: <Lock className="size-3.5" /> },
  ];

  const filterChips: Array<{ id: PassFilter; label: string }> = [
    { id: "ALL", label: "All" },
    { id: "UPCOMING", label: "Upcoming" },
    { id: "VALID", label: "Valid" },
    { id: "USED", label: "Checked In" },
    { id: "PAST", label: "Past" },
  ];

  return (
    <div className="space-y-6">
      {/* Unified Wallet Hero Card (A1 CornerQuarterMandalas + JamdaniBorderStrip, no eyebrow pill) */}
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-6 sm:p-7 shadow-card">
        <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-13 sm:size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] text-xl font-extrabold text-white shadow-sm">
              {currentUser.display_name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 space-y-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Ticket Wallet
              </h1>
              <p className="truncate text-xs sm:text-sm text-ink-muted">
                <strong className="font-semibold text-ink">{currentUser.display_name}</strong> · {currentUser.email} ·{" "}
                <span className="text-ink font-medium">{preferredCity}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2.5 text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {validCount}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Active</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2.5 text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">
                {usedCount}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Checked In</p>
            </div>
            <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2.5 text-center">
              <p className="text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                {savedEvents.length}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Saved</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 -mx-6 -mb-6 sm:-mx-7 sm:-mb-7 text-brand-600/25 dark:text-brand-400/30">
          <JamdaniBorderStrip />
        </div>
      </div>

      {/* Single-Line 5-Tab Alpona Pill Rail */}
      <div className="flex items-center justify-between gap-3">
        <nav
          aria-label="Wallet sections"
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-surface/90 dark:bg-[#18181B]/90 p-1 shadow-xs backdrop-blur-md no-scrollbar"
        >
          {navItems.map((it) => {
            const active = activeTab === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => setActiveTab(it.id)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "btn-aurora text-white shadow-sm"
                    : "text-ink-muted hover:bg-canvas-alt hover:text-ink"
                }`}
              >
                {active ? <AlponaRosette className="size-3.5 opacity-90" /> : it.icon}
                <span>{it.label}</span>
                {typeof it.count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-canvas-alt dark:bg-white/[0.06] text-ink-muted"
                    }`}
                  >
                    {it.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {transferSuccess && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-xs">
          {transferSuccess}
        </div>
      )}

      {/* ========================================================
          1. PASSES (Unified Active, Upcoming, Valid, Checked In, Past)
         ======================================================== */}
      {activeTab === "passes" && (
        <div className="space-y-5">
          {/* Compact Filter + Search Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {filterChips.map((chip) => {
                const selected = passFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setPassFilter(chip.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "bg-brand-600 text-white shadow-xs"
                        : "border border-line bg-surface/80 dark:bg-white/[0.03] text-ink-muted hover:text-ink"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-2.5 size-4 text-ink-muted" />
              <input
                type="text"
                placeholder="Search event, tier, or ticket #..."
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                className="h-9 w-full rounded-full border border-line bg-surface/90 dark:bg-[#111318]/90 pl-9 pr-4 text-xs font-medium text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <EmptyState
              title="No matching passes"
              description="Register or purchase tickets to store your encrypted QR passes here."
              action={
                <Link
                  href="/events"
                  className="btn-aurora inline-flex h-10 items-center rounded-full px-6 text-xs font-semibold text-white transition"
                >
                  Explore Events
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredTickets.map((t) => (
                <TicketCard
                  key={t.id}
                  ticket={t}
                  db={db}
                  onOpenQr={handleOpenQr}
                  onSendToScanner={onSendToScanner}
                  onTransferTicket={passFilter !== "PAST" ? handleOpenTransfer : undefined}
                />
              ))}
            </div>
          )}

          {myOrders.length > 0 && (
            <div className="flex items-center justify-between rounded-2xl border border-line bg-surface/80 dark:bg-[#111318]/80 px-5 py-3.5">
              <div className="flex items-center gap-2.5 text-xs text-ink-muted">
                <Receipt className="size-4 text-brand-500 shrink-0" />
                <span>
                  You have <strong className="text-ink tabular-nums">{myOrders.length}</strong> recorded booking{" "}
                  {myOrders.length === 1 ? "order" : "orders"} & payment receipts.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className="cursor-pointer text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                View Orders →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          2. SAVED EVENTS
         ======================================================== */}
      {activeTab === "saved" && (
        <div className="space-y-5">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Heart className="size-4 text-brand-500" /> Saved Events ({savedEvents.length})
            </h2>
            <p className="text-xs text-ink-muted">Events you bookmarked on this device</p>
          </div>

          {savedEvents.length === 0 ? (
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-8 text-center space-y-3 shadow-xs">
              <div className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
                <Heart className="size-6" />
              </div>
              <h3 className="text-base font-bold text-ink">No Saved Events Yet</h3>
              <p className="mx-auto max-w-md text-xs text-ink-muted leading-relaxed">
                When browsing events on Ayojon, tap the heart icon on any card to bookmark it here for quick booking later.
              </p>
              <div className="pt-2">
                <Link
                  href="/events"
                  className="btn-aurora inline-flex h-10 items-center rounded-full px-6 text-xs font-semibold text-white transition"
                >
                  Explore Events
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedEvents.map((e) => {
                const venue = e.venue_id ? db.venues.find((v) => v.id === e.venue_id) : undefined;
                return (
                  <div
                    key={e.id}
                    className="flex flex-col justify-between space-y-3 overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-4 shadow-xs"
                  >
                    <div>
                      <div className="relative h-36 w-full overflow-hidden rounded-xl bg-canvas-alt">
                        <img
                          src={demoEventImage(e.category_id)}
                          alt={e.title}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFavorite(e.id)}
                          aria-label={`Remove ${e.title} from favorites`}
                          className="absolute right-2.5 top-2.5 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-rose-600 shadow-sm hover:bg-white"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <h3 className="mt-3 font-bold text-base text-ink line-clamp-1">{e.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                        <CalendarDays className="size-3.5 text-brand-500" />
                        {new Date(e.starts_at).toLocaleString("en-GB", {
                          dateStyle: "medium",
                          timeZone: "Asia/Dhaka",
                        })}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                        <MapPin className="size-3.5 text-brand-500" />
                        {e.is_online ? "Online Event" : `${venue?.name ?? "Dhaka"}, ${venue?.city ?? ""}`}
                      </p>
                    </div>

                    <div className="border-t border-line pt-3 flex items-center justify-between">
                      <Link
                        href={`/events/${e.slug}`}
                        className="btn-aurora inline-flex h-8 items-center justify-center rounded-full px-4 text-xs font-semibold text-white transition"
                      >
                        Book Tickets
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(e.id)}
                        className="cursor-pointer text-xs font-medium text-ink-muted hover:text-rose-500 transition"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          3. ORDERS (Booking History & Receipts)
         ======================================================== */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink">Booking History & Receipts ({myOrders.length})</h2>
            <p className="text-xs text-ink-muted">
              Complete log of ticket orders, package purchases, and payment statuses
            </p>
          </div>
          {myOrders.length === 0 ? (
            <EmptyState
              title="No order history"
              description="Your order invoices and bKash/Nagad/Card receipts will appear here once you book a ticket."
              action={
                <Link
                  href="/events"
                  className="btn-aurora inline-flex h-10 items-center rounded-full px-6 text-xs font-semibold text-white transition"
                >
                  Browse Events
                </Link>
              }
            />
          ) : (
            <BookingHistory
              orders={myOrders}
              db={db}
              onVerifyPendingOrder={onVerifyPendingOrder}
            />
          )}
        </div>
      )}

      {/* ========================================================
          4. PROFILE
         ======================================================== */}
      {activeTab === "profile" && (
        <div className="space-y-5">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink">Attendee Profile & Preferences</h2>
            <p className="text-xs text-ink-muted">Manage your personal details and discovery preferences</p>
          </div>

          <div className="grid gap-6 md:grid-cols-[1fr_340px]">
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-6 space-y-6 shadow-xs">
              <div className="flex items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] text-xl font-bold text-white shadow-sm">
                  {currentUser.display_name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-ink">{currentUser.display_name}</h3>
                  <p className="text-xs text-ink-muted">{currentUser.email}</p>
                  <Badge tone="brand" className="mt-1.5">
                    {currentUser.platform_role}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4 border-t border-line pt-4">
                <div>
                  <label htmlFor="pref-city" className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                    Preferred Event City
                  </label>
                  <select
                    id="pref-city"
                    value={preferredCity}
                    onChange={(e) => setPreferredCity(e.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm font-semibold text-ink focus:border-brand-500 focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                    Event Interests & Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((cat) => {
                      const selected = selectedInterests.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            if (selected) {
                              setSelectedInterests(selectedInterests.filter((x) => x !== cat));
                            } else {
                              setSelectedInterests([...selectedInterests, cat]);
                            }
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? "bg-brand-600 text-white shadow-xs"
                              : "border border-line bg-canvas-alt/60 dark:bg-white/[0.03] text-ink-muted hover:text-ink"
                          }`}
                        >
                          <span>{cat}</span>
                          {selected && <Check className="size-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSavePreferences}
                    className="btn-aurora inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-semibold text-white transition"
                  >
                    <Check className="size-4" />
                    <span>Save Preferences</span>
                  </button>
                  {profileSaved && (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Preferences saved successfully!
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-6 space-y-4 h-fit shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Account Information</h3>
              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="text-ink-muted">Phone Number</dt>
                  <dd className="font-semibold text-ink text-sm">{currentUser.phone || "Not set"}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Affiliation</dt>
                  <dd className="font-semibold text-ink text-sm">{currentUser.organization_label || "Independent"}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">User ID</dt>
                  <dd className="font-mono text-ink-muted break-all">{currentUser.id}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Member Since</dt>
                  <dd className="font-medium text-ink">
                    {new Date(currentUser.created_at).toLocaleDateString("en-GB", {
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          5. SECURITY & NOTIFICATIONS
         ======================================================== */}
      {activeTab === "security" && (
        <div className="space-y-5">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink">Security & Notifications</h2>
            <p className="text-xs text-ink-muted">Pass protection, cryptographic standard, and delivery channels</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-6 space-y-4 shadow-xs">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand-500" /> Security & Protection
              </h3>
              <div className="flex items-center justify-between text-xs border-b border-line pb-3">
                <div>
                  <p className="font-semibold text-ink">Multi-Factor Authentication (MFA)</p>
                  <p className="text-ink-muted">Protect your account and ticket transfers</p>
                </div>
                <Badge tone={currentUser.mfa_enabled ? "success" : "neutral"}>
                  {currentUser.mfa_enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-ink">Ticket Hash Standard</p>
                  <p className="text-ink-muted">Tamper-evident gate verification</p>
                </div>
                <span className="font-mono text-[11px] font-bold text-brand-600 dark:text-brand-400">SHA-256</span>
              </div>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 p-6 space-y-4 shadow-xs">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <Bell className="size-4 text-brand-500" /> Notifications & Communications
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Tickets, gate entry passes, and organizer schedule alerts are automatically dispatched to{" "}
                <strong className="text-ink">{currentUser.email}</strong>.
              </p>
              <div className="rounded-xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] p-3.5 text-xs text-ink-muted">
                SMS gate notifications are sent for events with live schedule or venue changes.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Modal */}
      <TicketQrModal
        ticket={selectedTicket}
        db={db}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedTicket(null);
        }}
      />

      {/* Transfer Modal */}
      {transferTicketTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-md rounded-[24px] border border-line bg-surface dark:bg-[#111318] p-6 shadow-pop space-y-4">
            <button
              type="button"
              onClick={() => setTransferTicketTarget(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
              aria-label="Close transfer modal"
            >
              <X className="size-4" />
            </button>
            <div>
              <h3 className="text-lg font-bold text-ink">Transfer Admission Pass</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Revokes your current QR credential and mints a fresh pass for the recipient.
              </p>
            </div>
            <form onSubmit={handleTransferSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-ink mb-1">Recipient Full Name *</label>
                <input
                  type="text"
                  required
                  value={transferName}
                  onChange={(e) => setTransferName(e.target.value)}
                  placeholder="e.g., Nafisa Rahman"
                  className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 py-2.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={transferEmail}
                  onChange={(e) => setTransferEmail(e.target.value)}
                  placeholder="recipient@example.com"
                  className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 py-2.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">Recipient Phone (Optional)</label>
                <input
                  type="tel"
                  value={transferPhone}
                  onChange={(e) => setTransferPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3 py-2.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
                />
              </div>
              {transferError && (
                <p className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {transferError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTransferTicketTarget(null)}
                  className="cursor-pointer rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-canvas-alt hover:text-ink transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferring}
                  className="btn-aurora cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 transition"
                >
                  {transferring ? "Transferring..." : "Confirm Transfer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
