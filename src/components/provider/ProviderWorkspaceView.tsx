"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "@/components/ui/Link";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Filter,
  Layers,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
  AlertCircle,
  Briefcase,
  Store,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { formatBDT } from "@/lib/public-events-shared";
import { fetchDatabaseState, dispatchStateAction, subscribeToDbChanges } from "@/lib/client-api";
import { useAuth } from "@/lib/firebase/auth-context";
import type {
  Quotation,
  QuotationLineItem,
  ReceivingAccount,
  VenueRequest,
  VenueBooking,
  VenueProfile,
  VendorServiceListing,
} from "@/lib/types";
import { PARTNER_VENUES } from "@/lib/venues-catalog";
import { RfqMessageThread } from "@/components/venue/RfqMessageThread";
import { ReceivingAccountCard } from "@/components/payments/ReceivingAccountCard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

type ProviderSubTab =
  | "OVERVIEW"
  | "INCOMING_RFQS"
  | "QUOTATION_BUILDER"
  | "MY_QUOTATIONS"
  | "BOOKINGS"
  | "LISTINGS"
  | "MESSAGES";

export function ProviderWorkspaceView() {
  const { toast } = useToast();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<ProviderSubTab>("OVERVIEW");

  // Strict live provider state (zero hardcoded demo records)
  const [rfqs, setRfqs] = useState<VenueRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [bookings, setBookings] = useState<VenueBooking[]>([]);
  const [myVenues, setMyVenues] = useState<VenueProfile[]>([]);
  const [myServices, setMyServices] = useState<VendorServiceListing[]>([]);
  const [myReceivingAccount, setMyReceivingAccount] = useState<ReceivingAccount | null>(null);
  const [selectedRfqForQuote, setSelectedRfqForQuote] = useState<VenueRequest | null>(null);

  useEffect(() => {
    let active = true;
    const uid = currentUser?.uid || "";
    const isAdmin =
      currentUser?.platform_role === "ADMIN" || currentUser?.platform_role === "SUPER_ADMIN";

    const loadProviderData = () => {
      fetchDatabaseState().then((db) => {
        if (!active) return;

        const scopedRfqs = (db.venue_requests || []).filter(
          (r) =>
            r.status !== "CANCELLED" &&
            (isAdmin ||
              !r.target_provider_ids?.length ||
              (uid && r.target_provider_ids.includes(uid)))
        );
        setRfqs(scopedRfqs);
        setSelectedRfqForQuote((prev) => {
          if (prev && scopedRfqs.some((r) => r.id === prev.id)) return prev;
          return scopedRfqs[0] || null;
        });

        const scopedQuotes = (db.quotations || []).filter(
          (q) => isAdmin || (uid && q.provider_user_id === uid)
        );
        setQuotations(scopedQuotes);

        const scopedBookings = (db.venue_bookings || []).filter(
          (b) => isAdmin || (uid && b.provider_user_id === uid)
        );
        setBookings(scopedBookings);

        const filteredVenues = (db.venue_profiles || []).filter(
          (vp) => isAdmin || (uid && vp.owner_user_id === uid)
        );
        const filteredServices = (db.vendor_services || []).filter(
          (vs) => isAdmin || (uid && vs.vendor_user_id === uid)
        );
        setMyVenues(filteredVenues);
        setMyServices(filteredServices);

        const ownProfile = uid ? db.profiles.find((p) => p.id === uid) : undefined;
        setMyReceivingAccount(
          ownProfile?.receiving_account ||
            filteredVenues.find((v) => v.receiving_account)?.receiving_account ||
            filteredServices.find((s) => s.receiving_account)?.receiving_account ||
            null
        );
      });
    };
    loadProviderData();
    const unsub = subscribeToDbChanges(loadProviderData);
    return () => {
      active = false;
      unsub();
    };
  }, [currentUser?.uid, currentUser?.platform_role]);

  // Quotation Builder Form State
  const [quoteItems, setQuoteItems] = useState<QuotationLineItem[]>([
    {
      id: "li-1",
      description: "Full Day Auditorium Rental",
      quantity: 1,
      unit_price_bdt: 85000,
      total_bdt: 85000,
      category: "VENUE_RENTAL",
    },
    {
      id: "li-2",
      description: "Standby 200kVA Generator Fuel Coverage",
      quantity: 1,
      unit_price_bdt: 5000,
      total_bdt: 5000,
      category: "LOGISTICS",
    },
  ]);
  const [discountBDT, setDiscountBDT] = useState("5000");
  const [taxBDT, setTaxBDT] = useState("0");
  const [depositPct, setDepositPct] = useState("50");
  const [inclusionsText, setInclusionsText] = useState(
    "1,200 Tiered Seating Access\nCentral HVAC Air Conditioning\nDual Greenroom Access\n250 Vehicle Parking"
  );
  const [exclusionsText, setExclusionsText] = useState(
    "Outside stage fabrication cleaning\nOvertime past 23:00 (৳4,000/hr)"
  );
  const [cancellationPolicy, setCancellationPolicy] = useState(
    "100% refund up to 14 days prior; 50% refund up to 7 days."
  );
  const [termsText, setTermsText] = useState(
    "Hall must be vacated by 23:00 sharp in accordance with civic zoning."
  );

  // Compute live quote math
  const subtotalBDT = quoteItems.reduce((acc, curr) => acc + curr.total_bdt, 0);
  const parsedDiscount = parseInt(discountBDT) || 0;
  const parsedTax = parseInt(taxBDT) || 0;
  const grandTotalBDT = Math.max(0, subtotalBDT - parsedDiscount + parsedTax);

  const grossBookedBdt = bookings.reduce((sum, b) => sum + Number(b.total_agreed_bdt || 0), 0);
  const escrowHeldBdt = bookings.reduce((sum, b) => sum + Number(b.deposit_paid_bdt || 0), 0);
  const acceptedQuotesCount = quotations.filter((q) => q.status === "ACCEPTED").length;
  const featuredRfq = rfqs[0] || null;

  // Handle line item change
  const handleItemChange = (index: number, field: keyof QuotationLineItem, val: any) => {
    setQuoteItems((prev) => {
      const copy = [...prev];
      const target = { ...copy[index], [field]: val };
      if (field === "quantity" || field === "unit_price_bdt") {
        target.total_bdt = (target.quantity || 1) * (target.unit_price_bdt || 0);
      }
      copy[index] = target;
      return copy;
    });
  };

  const handleAddItem = () => {
    setQuoteItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}`,
        description: "Additional Audio / Tech Support",
        quantity: 1,
        unit_price_bdt: 10000,
        total_bdt: 10000,
        category: "SERVICE",
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setQuoteItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit quote
  const handleSubmitQuotation = () => {
    if (!selectedRfqForQuote) return;

    const actorId = currentUser?.uid || "";
    const providerType = currentUser?.role === "vendor" ? "SERVICE_VENDOR" : "VENUE_OWNER";
    const providerDisplayName =
      currentUser?.organization_label ||
      currentUser?.displayName ||
      "Verified Venue / Service Partner";

    const newQuote: Quotation = {
      id: `qt-${Date.now().toString(36)}`,
      rfq_id: selectedRfqForQuote.id,
      provider_user_id: actorId,
      provider_type: providerType,
      provider_name: providerDisplayName,
      venue_id: myVenues[0]?.id,
      service_id: myServices[0]?.id,
      status: "SUBMITTED",
      revision_number: 1,
      valid_until: new Date(Date.now() + 14 * 86400000).toISOString(),
      line_items: quoteItems,
      subtotal_bdt: subtotalBDT,
      discount_bdt: parsedDiscount,
      tax_bdt: parsedTax,
      grand_total_bdt: grandTotalBDT,
      inclusions: inclusionsText.split("\n").filter((l) => l.trim().length > 0),
      exclusions: exclusionsText.split("\n").filter((l) => l.trim().length > 0),
      setup_charges_bdt: 0,
      transport_charges_bdt: 0,
      payment_terms: {
        deposit_percentage: parseInt(depositPct) || 50,
        deposit_due_days_before: 14,
        final_payment_due: "BEFORE_EVENT",
      },
      cancellation_policy: cancellationPolicy,
      terms_conditions: termsText,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setQuotations((prev) => [newQuote, ...prev]);
    dispatchStateAction(
      "SUBMIT_PROVIDER_QUOTATION",
      newQuote as unknown as Record<string, unknown>,
      actorId
    );
    toast({
      title: "Itemized Quotation Transmitted!",
      description: `Quotation ${newQuote.id} sent to organizer for ${formatBDT(grandTotalBDT)}.`,
      tone: "success",
    });
    setActiveTab("MY_QUOTATIONS");
  };

  const providerNavItems = [
    { id: "OVERVIEW", label: "Overview", icon: TrendingUp },
    { id: "INCOMING_RFQS", label: "Incoming RFQs", icon: FileText, badge: rfqs.length },
    { id: "QUOTATION_BUILDER", label: "Quotation Builder", icon: Layers },
    { id: "MY_QUOTATIONS", label: "Sent Quotes", icon: DollarSign, badge: quotations.length },
    { id: "BOOKINGS", label: "Bookings", icon: Calendar, badge: bookings.length },
    { id: "LISTINGS", label: "Space & Services", icon: Building2, badge: myVenues.length + myServices.length },
    { id: "MESSAGES", label: "Inquiries & Chat", icon: MessageSquare },
  ];

  return (
    <DashboardShell
      title="Production & Supply Studio"
      subtitle="Respond to Ayojon Managed Event Firm RFQs, submit itemized quotes, and track bookings"
      workspaceBadge="Supply Partner"
      navItems={providerNavItems}
      activeNavId={activeTab}
      onNavSelect={(id) => setActiveTab(id as ProviderSubTab)}
      user={{
        name: currentUser?.organization_label || currentUser?.displayName || "Partner",
        email: currentUser?.email || "",
        roleLabel: currentUser?.platform_role || "VENDOR",
      }}
      headerActions={
        <div className="flex items-center gap-2">
          <Link
            href="/services"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-400 transition"
          >
            <Store className="size-3.5 text-brand-500" />
            <span>Managed Firm Hub</span>
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab("QUOTATION_BUILDER")}
            className="btn-aurora inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition"
          >
            <Plus className="size-3.5" />
            <span>Prepare Quotation</span>
          </button>
        </div>
      }
    >

      {/* 1. OVERVIEW */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* METRIC CARDS */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <span className="text-xs font-medium text-ink-muted">Incoming RFQ Leads</span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-ink tabular-nums">{rfqs.length}</span>
                <Badge tone="brand">Active Leads</Badge>
              </div>
              <span className="mt-2 block text-[11px] text-ink-muted">Awaiting your formal quotation</span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <span className="text-xs font-medium text-ink-muted">Sent Proposals</span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">{quotations.length}</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {acceptedQuotesCount} Accepted
                </span>
              </div>
              <span className="mt-2 block text-[11px] text-ink-muted">
                {quotations.length > 0 ? "Active partner quotations" : "Submit bids from Incoming RFQs"}
              </span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <span className="text-xs font-medium text-ink-muted">Confirmed Bookings</span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{bookings.length}</span>
                <Badge tone={bookings.length > 0 ? "success" : "neutral"}>
                  {bookings.length > 0 ? "Deposit Verified" : "No Locks"}
                </Badge>
              </div>
              <span className="mt-2 block text-[11px] text-ink-muted">
                {bookings[0]?.event_date ? `Next event: ${bookings[0].event_date}` : "No confirmed dates yet"}
              </span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <span className="text-xs font-medium text-ink-muted">Gross Booked Pipeline</span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">{formatBDT(grossBookedBdt)}</span>
                <span className="text-xs font-semibold text-ink-muted">BDT</span>
              </div>
              <span className="mt-2 block text-[11px] text-ink-muted tabular-nums">
                {formatBDT(escrowHeldBdt)} held in escrow
              </span>
            </div>
          </div>

          {/* RECENT INCOMING RFQ CALLOUT */}
          {featuredRfq ? (
            <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-card space-y-4">
              <CornerQuarterMandalas className="text-brand-600/15 dark:text-brand-400/20" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    Latest Organizer RFQ Request
                  </span>
                  <h3 className="text-lg font-bold text-ink mt-0.5">
                    {featuredRfq.event_title} ({featuredRfq.expected_guests || 200} Attendees)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRfqForQuote(featuredRfq);
                    setActiveTab("QUOTATION_BUILDER");
                  }}
                  className="btn-aurora inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition"
                >
                  <span>Draft Quotation</span>
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
              <p className="relative z-10 text-xs text-ink-muted">
                {featuredRfq.description} Target budget: {formatBDT(featuredRfq.budget?.total_budget_bdt || 0)} ·{" "}
                {featuredRfq.location_requirements?.city || "Dhaka"} ({featuredRfq.event_date || "Date TBD"}).
              </p>
              <div className="relative z-10 mt-4 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 text-brand-600/20 dark:text-brand-400/25">
                <JamdaniBorderStrip />
              </div>
            </div>
          ) : (
            <div className="rounded-[20px] border border-dashed border-line bg-surface/90 dark:bg-[#111318]/80 p-8 text-center text-xs text-ink-muted">
              No incoming organizer RFQs match your account yet. As organizers submit inquiries, they will appear here automatically.
            </div>
          )}
        </div>
      )}

      {/* 2. INCOMING RFQS */}
      {activeTab === "INCOMING_RFQS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Organizer Event Requirements (RFQs)</h2>
              <p className="text-xs text-ink-muted">
                Review client parameters and issue itemized quotations to secure bookings.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {rfqs.map((rfq) => (
              <Card key={rfq.id} className="p-5 border-line bg-surface shadow-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge tone="brand">{rfq.location_requirements.venue_category || "VENUE"}</Badge>
                      <Badge tone="neutral">{rfq.event_type}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-ink">{rfq.event_title}</h3>
                    <p className="text-xs text-ink-muted mt-1">{rfq.description}</p>
                  </div>

                  <div className="text-right">
                    <span className="block text-[11px] text-ink-muted">Target Budget</span>
                    <span className="text-lg font-bold text-brand-700">
                      {formatBDT(rfq.budget.total_budget_bdt)}
                    </span>
                    <span className="block text-[10px] text-emerald-600">
                      {rfq.budget.flexible ? "Flexible Budget" : "Fixed Cap"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-canvas-alt p-3 rounded-btn border border-line">
                  <div>
                    <span className="block text-[10px] text-ink-muted">Event Date:</span>
                    <span className="font-semibold text-ink">{rfq.event_date}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-ink-muted">Operating Hours:</span>
                    <span className="font-semibold text-ink">{rfq.start_time} - {rfq.end_time}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-ink-muted">Guest Count:</span>
                    <span className="font-semibold text-ink">{rfq.expected_guests} Seats</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-ink-muted">City / Area:</span>
                    <span className="font-semibold text-ink">{rfq.location_requirements.city}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                  <div className="flex flex-wrap gap-1">
                    {rfq.location_requirements.required_facilities.map((fac) => (
                      <span
                        key={fac}
                        className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] text-ink-muted border border-line"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("MESSAGES")}
                      className="text-xs"
                    >
                      <MessageSquare className="size-3.5 mr-1" /> Clarify
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedRfqForQuote(rfq);
                        setActiveTab("QUOTATION_BUILDER");
                      }}
                      className="text-xs"
                    >
                      Build Quotation &rarr;
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. QUOTATION WORKBENCH */}
      {activeTab === "QUOTATION_BUILDER" && (
        <div className="space-y-6">
          <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="text-xs font-semibold text-brand-700 uppercase tracking-wider">
                  Itemized Quotation Workbench
                </span>
                <h2 className="text-xl font-bold text-ink">
                  Quotation for: {selectedRfqForQuote?.event_title || "Direct Proposal"}
                </h2>
              </div>
              <Badge tone="brand">Target Budget: {formatBDT(selectedRfqForQuote?.budget.total_budget_bdt || 150000)}</Badge>
            </div>

            {/* DYNAMIC LINE ITEMS TABLE */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                  <Layers className="size-3.5 text-brand-600" /> Line Items Breakdown
                </span>
                <Button variant="outline" size="sm" onClick={handleAddItem} className="gap-1 text-xs">
                  <Plus className="size-3" /> Add Line Item
                </Button>
              </div>

              <div className="rounded-card border border-line overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-canvas-alt border-b border-line text-[10px] font-bold text-ink-muted uppercase">
                    <tr>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Item Description</th>
                      <th className="px-3 py-2 w-20 text-center">Qty</th>
                      <th className="px-3 py-2 w-32 text-right">Unit Rate (BDT)</th>
                      <th className="px-3 py-2 w-32 text-right">Total (BDT)</th>
                      <th className="px-2 py-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {quoteItems.map((item, idx) => (
                      <tr key={item.id} className="bg-surface hover:bg-canvas/50">
                        <td className="px-3 py-2">
                          <select
                            value={item.category}
                            onChange={(e) => handleItemChange(idx, "category", e.target.value)}
                            className="w-full rounded border border-line bg-canvas-alt p-1 text-[11px]"
                          >
                            <option value="VENUE_RENTAL">Venue Rental</option>
                            <option value="SERVICE">Service</option>
                            <option value="EQUIPMENT">Equipment</option>
                            <option value="LOGISTICS">Logistics / Power</option>
                            <option value="DISCOUNT">Discount</option>
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                            className="w-full rounded border border-line bg-canvas-alt px-2 py-1 text-xs text-ink"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, "quantity", parseInt(e.target.value) || 1)}
                            className="w-16 rounded border border-line bg-canvas-alt px-1 py-1 text-xs text-center"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            value={item.unit_price_bdt}
                            onChange={(e) =>
                              handleItemChange(idx, "unit_price_bdt", parseInt(e.target.value) || 0)
                            }
                            className="w-28 rounded border border-line bg-canvas-alt px-2 py-1 text-xs text-right"
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-ink">
                          {formatBDT(item.total_bdt)}
                        </td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* CALCULATION TOTALS */}
              <div className="flex justify-end pt-2">
                <div className="w-72 space-y-2 rounded-card border border-line bg-canvas-alt p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Gross Subtotal:</span>
                    <span className="font-semibold text-ink">{formatBDT(subtotalBDT)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-ink-muted">Academic / Partner Discount:</span>
                    <input
                      type="number"
                      value={discountBDT}
                      onChange={(e) => setDiscountBDT(e.target.value)}
                      className="w-24 rounded border border-line bg-surface px-1.5 py-0.5 text-right font-semibold text-emerald-600"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-ink-muted">VAT / Taxes (BDT):</span>
                    <input
                      type="number"
                      value={taxBDT}
                      onChange={(e) => setTaxBDT(e.target.value)}
                      className="w-24 rounded border border-line bg-surface px-1.5 py-0.5 text-right"
                    />
                  </div>
                  <div className="border-t border-line pt-2 flex justify-between items-center text-sm font-bold text-brand-700">
                    <span>Grand Total:</span>
                    <span>{formatBDT(grandTotalBDT)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* INCLUSIONS, POLICIES & TERMS */}
            <div className="grid gap-4 sm:grid-cols-2 border-t border-line pt-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Inclusions (One per line)
                </label>
                <textarea
                  rows={4}
                  value={inclusionsText}
                  onChange={(e) => setInclusionsText(e.target.value)}
                  className="w-full rounded-btn border border-line bg-canvas-alt p-2.5 text-xs text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Exclusions & Additional Charges (One per line)
                </label>
                <textarea
                  rows={4}
                  value={exclusionsText}
                  onChange={(e) => setExclusionsText(e.target.value)}
                  className="w-full rounded-btn border border-line bg-canvas-alt p-2.5 text-xs text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Required Deposit Percentage (%)
                </label>
                <Select value={depositPct} onChange={(e) => setDepositPct(e.target.value)}>
                  <option value="30">30% Advance Deposit</option>
                  <option value="50">50% Standard Advance Deposit</option>
                  <option value="100">100% Full Payment Upfront</option>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Cancellation & Refund Policy
                </label>
                <input
                  type="text"
                  value={cancellationPolicy}
                  onChange={(e) => setCancellationPolicy(e.target.value)}
                  className="w-full rounded-btn border border-line bg-canvas-alt px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="flex justify-end gap-3 pt-4 border-t border-line">
              <Button variant="outline" size="sm" onClick={() => setActiveTab("INCOMING_RFQS")}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSubmitQuotation} className="gap-1.5">
                <CheckCircle2 className="size-4" />
                <span>Submit Quotation ({formatBDT(grandTotalBDT)})</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SENT QUOTATIONS */}
      {activeTab === "MY_QUOTATIONS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Submitted Quotations ({quotations.length})</h2>
          </div>

          <div className="space-y-3">
            {quotations.length === 0 ? (
              <Card className="p-6 text-center text-xs text-ink-muted border-dashed">
                You have not submitted any formal quotations yet. Select an incoming RFQ to prepare a quote.
              </Card>
            ) : (
              quotations.map((q) => (
                <Card key={q.id} className="p-5 border-line bg-surface shadow-card space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge tone="success">Rev #{q.revision_number}</Badge>
                        <Badge tone="brand">{q.status}</Badge>
                      </div>
                      <h3 className="text-base font-bold text-ink">{q.provider_name}</h3>
                      <span className="text-xs text-ink-muted">RFQ Ref: {q.rfq_id}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-bold text-brand-700">
                        {formatBDT(q.grand_total_bdt)}
                      </span>
                      <span className="block text-[11px] text-ink-muted">
                        Deposit: {q.payment_terms.deposit_percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="rounded-btn border border-line bg-canvas-alt p-3 text-xs">
                    <span className="font-semibold text-ink">Included: </span>
                    <span className="text-ink-muted">{q.inclusions.join(" • ")}</span>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-line">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedRfqForQuote(rfqs.find((r) => r.id === q.rfq_id) || rfqs[0] || null);
                        setActiveTab("QUOTATION_BUILDER");
                      }}
                      className="text-xs"
                    >
                      Revise Quotation (Rev #{q.revision_number + 1})
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. CONFIRMED BOOKINGS */}
      {activeTab === "BOOKINGS" && (
        <div className="space-y-4">
          {currentUser?.uid && (
            <ReceivingAccountCard
              userId={currentUser.uid}
              initialAccount={myReceivingAccount}
              onSaved={(acc) => setMyReceivingAccount(acc)}
              title="Venue & Service Receiving Account"
              description="Configure the bKash, Nagad, or Bank account shown to organizers when paying reservation deposits for your venue or vendor bookings."
            />
          )}

          <h2 className="text-base font-bold text-ink">Confirmed Bookings & Calendar Locks</h2>

          <div className="space-y-3">
            {bookings.length === 0 ? (
              <Card className="p-6 text-center text-xs text-ink-muted border-dashed">
                No confirmed calendar bookings yet. When an organizer accepts your quotation and verifies escrow deposit, it will appear here.
              </Card>
            ) : (
              bookings.map((b) => (
                <Card key={b.id} className="p-5 border-line bg-surface shadow-card space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge tone="success">Date Locked</Badge>
                      <h3 className="text-base font-bold text-ink mt-1">
                        Reserved for: {b.event_date}
                      </h3>
                      <span className="text-xs text-ink-muted font-mono">Voucher: {b.id}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-bold text-brand-700">
                        {formatBDT(b.total_agreed_bdt)}
                      </span>
                      <span className="block text-xs font-semibold text-emerald-600">
                        Deposit Received: {formatBDT(b.deposit_paid_bdt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-line text-ink-muted">
                    <span>Escrow Ref: {b.payment_reference_id}</span>
                    <span>Balance Due: Event Morning</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. LISTINGS */}
      {activeTab === "LISTINGS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Your Registered Space & Service Catalog</h2>
              <p className="text-xs text-ink-muted">
                Showing live Cloud Firestore venue and service profiles linked to your provider account.
              </p>
            </div>
            <Link href="/venues">
              <Button variant="outline" size="sm" className="text-xs">
                View Public Listing
              </Button>
            </Link>
          </div>

          {myVenues.length === 0 && myServices.length === 0 ? (
            <Card className="p-6 text-center text-xs text-ink-muted border-dashed">
              No venue or service listings assigned to your account yet. Contact Platform Admin or submit listing details via Profile.
            </Card>
          ) : (
            <div className="space-y-3">
              {myVenues.map((vp) => (
                <Card key={vp.id} className="p-5 border-line bg-surface shadow-card space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 items-center justify-center rounded-lg bg-brand-100 text-brand-700 font-bold text-xs">
                      {vp.city.slice(0, 3).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-ink">{vp.name}</h3>
                      <span className="text-xs text-ink-muted">{vp.area}, {vp.city}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-canvas-alt p-3 rounded-btn border border-line text-center">
                    <div>
                      <span className="block text-[10px] text-ink-muted">Capacity</span>
                      <span className="font-bold text-ink">{vp.capacity?.max || 0} Seats</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-ink-muted">Daily Rate</span>
                      <span className="font-bold text-brand-700">{formatBDT(vp.indicative_pricing?.daily_rate_bdt || 0)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-ink-muted">Status</span>
                      <span className="font-bold text-emerald-600">{vp.verification_status === "VERIFIED" ? "Ayojon Verified" : vp.verification_status || "Active"}</span>
                    </div>
                  </div>
                </Card>
              ))}
              {myServices.map((vs) => (
                <Card key={vs.id} className="p-5 border-line bg-surface shadow-card space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-ink">{vs.title}</h3>
                      <span className="text-xs text-ink-muted">
                        {vs.category} · {vs.cities_served.join(", ")}
                      </span>
                    </div>
                    <Badge tone={vs.verification_status === "VERIFIED" ? "success" : "neutral"}>
                      {vs.verification_status === "VERIFIED" ? "Verified Vendor" : vs.verification_status || "Active"}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. MESSAGES */}
      {activeTab === "MESSAGES" && (
        <div className="max-w-2xl">
          {(selectedRfqForQuote || rfqs[0]) ? (
            <RfqMessageThread
              rfqId={(selectedRfqForQuote || rfqs[0]).id}
              providerName={
                currentUser?.organization_label ||
                currentUser?.displayName ||
                "Provider Partner"
              }
              currentRole="PROVIDER"
            />
          ) : (
            <Card className="p-6 text-center text-xs text-ink-muted border-dashed">
              No active RFQ threads to message on yet.
            </Card>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

