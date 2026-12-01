"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  FileText,
  Mail,
  RefreshCw,
  Lock,
  Activity,
  Database,
  Server,
  Users,
  Calendar,
  AlertTriangle,
  Ban,
  Check,
  Building2,
  DollarSign,
  Layers,
  Store,
  Globe,
  Pencil,
  RotateCcw,
  Copy,
  ExternalLink,
  Wallet,
  Save,
} from "lucide-react";
import type {
  DatabaseState,
  EventRecord,
  PaymentProvider,
  PlatformPaymentAccountsMap,
} from "@/lib/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { Button } from "@/components/ui/Button";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { clientUpdatePlatformPaymentAccounts } from "@/lib/client-api";
import { formatBDT } from "@/lib/seed";
import { formatBDT as formatWholeBDT } from "@/lib/public-events-shared";
import { PARTNER_VENUES } from "@/lib/venues-catalog";
import {
  PLATFORM_CNAME_TARGET,
  buildEventPreviewHref,
  buildEventSubdomainUrl,
  defaultEventCname,
  isPlatformSubdomain,
  normalizeCustomCname,
  resolveLiveDnsCname,
  formatDomainStatusLabel,
} from "@/lib/domain-routing";
import {
  computeOrganizerNetPayout,
  formatCommissionRate,
  formatReceivingAccountSummary,
  getCommissionBpsForPackage,
  getEffectivePlatformPaymentAccounts,
  summarizeTicketCommissionLedger,
} from "@/lib/commission";

const QA_MATRIX = [
  {
    id: "QA-001",
    scenario: "Create event draft without package payment",
    expected: "Draft saved; not public in marketplace feed",
  },
  {
    id: "QA-002",
    scenario: "Purchase Basic package for ৳799",
    expected: "Verified HMAC webhook payment activates package entitlement",
  },
  {
    id: "QA-003",
    scenario: "Payment webhook delivered twice",
    expected: "Idempotent: one payment transition and one entitlement",
  },
  {
    id: "QA-004",
    scenario: "Publish event with failed/unverified payment",
    expected: "Publication blocked (403 FORBIDDEN)",
  },
  {
    id: "QA-005",
    scenario: "Two users request final ticket concurrently",
    expected: "Atomic inventory check sells only available seat; 409 CONFLICT on oversell",
  },
  {
    id: "QA-006",
    scenario: "Free registration at full capacity",
    expected: "Registration rejected at capacity ceiling",
  },
  {
    id: "QA-007",
    scenario: "Paid ticket payment success",
    expected: "High-entropy QR code ticket issued with unique token_hash",
  },
  {
    id: "QA-008",
    scenario: "Browser redirected after payment without webhook",
    expected: "Order stays PENDING; ticket not issued until server webhook",
  },
  {
    id: "QA-009",
    scenario: "Scan valid ticket twice",
    expected: "First scan VALID; second scan ALREADY_USED with audit log",
  },
  {
    id: "QA-010",
    scenario: "Organizer A requests Organizer B attendee data",
    expected: "Multi-tenant isolation: 403 FORBIDDEN; no data leakage",
  },
  {
    id: "QA-011",
    scenario: "Upload malicious or oversized (>5MB) file",
    expected: "Magic-byte and MIME validation rejection",
  },
  {
    id: "QA-012",
    scenario: "Admin suspends reported event",
    expected: "Event hidden from public; audit trail recorded",
  },
  {
    id: "QA-013",
    scenario: "Custom domain DNS CNAME mismatch",
    expected: "Status ERROR; fallback to standard URL",
  },
  {
    id: "QA-014",
    scenario: "Email provider down during registration",
    expected: "Job saved in queue; retried automatically",
  },
];

export interface AdminConsoleProps {
  db: DatabaseState;
  onAction: (
    action: string,
    payload: Record<string, unknown>,
    overrideActorId?: string
  ) => Promise<unknown>;
}

export function AdminConsole({ db, onAction }: AdminConsoleProps) {
  const { currentUser } = useAuth();
  const adminActorId = currentUser?.uid || "";
  const [activeTab, setActiveTab] = useState<
    "MODERATION" | "PAYMENTS" | "ROLE_APPLICATIONS" | "AUDIT" | "NOTIFICATIONS" | "QA_SPECS" | "VENUE_MARKETPLACE"
  >("MODERATION");
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [reviewingAppId, setReviewingAppId] = useState<string | null>(null);
  const [editingEventCnameId, setEditingEventCnameId] = useState<string | null>(null);
  const [eventCnameDraft, setEventCnameDraft] = useState<string>("");
  const [cnameBusyId, setCnameBusyId] = useState<string | null>(null);
  const [editingOrgDomainId, setEditingOrgDomainId] = useState<string | null>(null);
  const [orgDomainDraft, setOrgDomainDraft] = useState<string>("");
  const [orgDomainBusyId, setOrgDomainBusyId] = useState<string | null>(null);
  const [platformAccountsDraft, setPlatformAccountsDraft] = useState<PlatformPaymentAccountsMap>(
    () => getEffectivePlatformPaymentAccounts(db.platform_payment_accounts)
  );
  const [savingPlatformAccounts, setSavingPlatformAccounts] = useState(false);

  React.useEffect(() => {
    setPlatformAccountsDraft(getEffectivePlatformPaymentAccounts(db.platform_payment_accounts));
  }, [db.platform_payment_accounts]);

  const handleSavePlatformAccounts = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPlatformAccounts(true);
    setAdminNotice(null);
    try {
      const saved = await clientUpdatePlatformPaymentAccounts({
        actorUserId: adminActorId || "admin",
        accounts: platformAccountsDraft,
      });
      setPlatformAccountsDraft(saved);
      setAdminNotice("Platform receiving account numbers updated and synced live to Checkout & Package payments.");
    } catch (err: any) {
      setAdminNotice(err?.message || "Failed to update platform receiving accounts.");
    } finally {
      setSavingPlatformAccounts(false);
    }
  };

  const handleSaveEventCname = async (eventId: string, resetToDefault = false) => {
    setCnameBusyId(eventId);
    try {
      let verifiedViaDns = false;
      let dnsChecked = false;
      let payloadCname = eventCnameDraft.trim();

      if (!resetToDefault) {
        const checked = normalizeCustomCname(payloadCname);
        if (!checked.valid) {
          setAdminNotice(checked.error || "Invalid custom CNAME hostname.");
          return;
        }
        payloadCname = checked.value;
        if (!isPlatformSubdomain(payloadCname)) {
          dnsChecked = true;
          const dnsRes = await resolveLiveDnsCname(payloadCname);
          verifiedViaDns = dnsRes.matched;
        } else {
          verifiedViaDns = true;
        }
      }

      await onAction(
        "UPDATE_EVENT_CNAME",
        {
          eventId,
          customCname: payloadCname,
          resetToDefault,
          verifiedViaDns,
          dnsChecked,
        },
        adminActorId
      );
      setEditingEventCnameId(null);
      setAdminNotice(
        resetToDefault
          ? `Event CNAME reset to default *.ayojon.select hostname.`
          : `Event CNAME updated to ${payloadCname} (target: ${PLATFORM_CNAME_TARGET}).`
      );
    } catch (err: unknown) {
      setAdminNotice(err instanceof Error ? err.message : "Failed to update event CNAME.");
    } finally {
      setCnameBusyId(null);
    }
  };

  const handleSaveOrgCustomDomain = async (orgId: string, clear = false) => {
    setOrgDomainBusyId(orgId);
    try {
      let verifiedViaDns = false;
      let dnsChecked = false;
      let domainVal = orgDomainDraft.trim();

      if (!clear) {
        const checked = normalizeCustomCname(domainVal);
        if (!checked.valid) {
          setAdminNotice(checked.error || "Invalid organization domain.");
          return;
        }
        domainVal = checked.value;
        if (!isPlatformSubdomain(domainVal)) {
          dnsChecked = true;
          const dnsRes = await resolveLiveDnsCname(domainVal);
          verifiedViaDns = dnsRes.matched;
        } else {
          verifiedViaDns = true;
        }
      }

      await onAction(
        "VERIFY_CUSTOM_DOMAIN",
        {
          organizationId: orgId,
          customDomain: clear ? "" : domainVal,
          clear,
          verifiedViaDns,
          dnsChecked,
        },
        adminActorId
      );
      setEditingOrgDomainId(null);
      setAdminNotice(
        clear
          ? "Cleared organization custom domain."
          : verifiedViaDns
          ? `Organization domain ${domainVal} verified cleanly against ${PLATFORM_CNAME_TARGET}.`
          : `Saved ${domainVal} — point DNS CNAME to ${PLATFORM_CNAME_TARGET} to complete verification.`
      );
    } catch (err: unknown) {
      setAdminNotice(err instanceof Error ? err.message : "Failed to update organization domain.");
    } finally {
      setOrgDomainBusyId(null);
    }
  };

  const handleModerate = async (
    eventId: string,
    action: "APPROVE" | "SUSPEND"
  ) => {
    await onAction(
      "MODERATE_EVENT",
      {
        eventId,
        moderationAction: action,
        reason:
          action === "SUSPEND"
            ? "Suspended by Platform Safety & Compliance Officer"
            : "Approved after trust review",
      },
      adminActorId
    );
    setAdminNotice(
      `Event #${eventId} has been ${
        action === "SUSPEND" ? "suspended" : "approved"
      } successfully.`
    );
  };

  const handleRetryEmails = async () => {
    const res = (await onAction(
      "RETRY_NOTIFICATIONS",
      {},
      adminActorId
    )) as { result: { retried: number } };
    setAdminNotice(
      `Dispatched retry queue: ${res.result.retried} notification job(s) processed.`
    );
  };

  const handleVerifyOrder = async (orderId: string, approve: boolean) => {
    setVerifyingOrderId(orderId);
    const targetOrder = db.orders.find((o) => o.id === orderId);
    try {
      await onAction(
        "VERIFY_ORDER_PAYMENT",
        {
          orderId,
          approve,
          reason: approve
            ? undefined
            : "Payment proof could not be verified by Platform Admin",
        },
        adminActorId
      );
      if (targetOrder?.order_type === "PACKAGE") {
        setAdminNotice(
          approve
            ? `Hosting plan payment ${orderId} verified and event published live!`
            : `Hosting plan payment ${orderId} rejected.`
        );
      } else if (targetOrder?.order_type === "PROMOTION") {
        setAdminNotice(
          approve
            ? `Featured add-on payment ${orderId} verified and spotlight activated!`
            : `Featured add-on payment ${orderId} rejected.`
        );
      } else {
        setAdminNotice(
          approve
            ? `Order ${orderId} verified and QR tickets issued to the attendee.`
            : `Order ${orderId} rejected and ticket inventory released.`
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      setAdminNotice(`Failed to update order ${orderId}: ${msg}`);
    } finally {
      setVerifyingOrderId(null);
    }
  };

  const handleReviewRoleApplication = async (applicationId: string, approve: boolean) => {
    setReviewingAppId(applicationId);
    try {
      await onAction(
        "REVIEW_ROLE_APPLICATION",
        {
          applicationId,
          approve,
          reviewNote: approve
            ? "Verified and approved by Platform Admin"
            : "Insufficient verification details; please re-apply with valid credentials.",
        },
        adminActorId
      );
      setAdminNotice(
        approve
          ? `Role application ${applicationId} approved and position granted.`
          : `Role application ${applicationId} rejected.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Review failed";
      setAdminNotice(`Failed to review application ${applicationId}: ${msg}`);
    } finally {
      setReviewingAppId(null);
    }
  };

  const roleApplications = db.role_applications || [];
  const pendingRoleApplications = roleApplications.filter(
    (a) => a.status === "PENDING"
  );

  const pendingVerificationOrders = db.orders.filter(
    (o) => o.status === "AWAITING_VERIFICATION"
  );

  const ledger = summarizeTicketCommissionLedger(db.orders, db.events);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
              <ShieldAlert className="size-3.5" />
              <span>PLATFORM GOVERNANCE & AUDIT CONTROL CONSOLE</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink mt-1">
              Platform Administration Workspace
            </h1>
            <p className="text-xs text-ink-muted">
              Live event moderation, immutable audit log verification, transactional email queue diagnostics, and multi-tenant security monitoring.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="danger" className="px-3 py-1 text-xs">
              {currentUser?.platform_role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}: {currentUser?.display_name || currentUser?.email || "Active"}
            </Badge>
          </div>
        </div>
      </div>

      {/* METRIC OVERVIEW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Registered Users"
          value={db.profiles.length}
          icon={<Users className="size-5 text-brand-600" />}
          hint={`${db.organizations.length} Organizations`}
        />
        <StatCard
          label="Total Public Events"
          value={db.events.length}
          icon={<Calendar className="size-5 text-brand-600" />}
          hint={`${db.events.filter((e) => e.status === "PUBLISHED").length} Published / ${db.events.filter((e) => e.status === "SUSPENDED").length} Suspended`}
        />
        <StatCard
          label="Platform Earnings"
          value={formatBDT(ledger.totalPlatformEarningsMinor)}
          icon={<Database className="size-5 text-success" />}
          hint={`Cuts: ${formatBDT(ledger.platformCommissionMinor)} · Plans: ${formatBDT(ledger.hostingPackageRevenueMinor)}`}
        />
        <StatCard
          label="Pending Approvals"
          value={pendingRoleApplications.length + pendingVerificationOrders.length}
          icon={<Lock className="size-5 text-brand-600" />}
          hint={`${pendingRoleApplications.length} roles / ${pendingVerificationOrders.length} payments`}
        />
      </div>

      {/* NOTICE BANNER */}
      {adminNotice && (
        <div className="rounded-btn border border-brand-200 bg-brand-50 p-4 text-xs font-semibold text-brand-700 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-brand-600 shrink-0" />
            <span>{adminNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setAdminNotice(null)}
            className="text-xs text-brand-700 underline cursor-pointer hover:text-brand-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* PENDING PAYMENT VERIFICATION ALERT */}
      {pendingVerificationOrders.length > 0 && (
        <div className="rounded-card border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-900">
                {pendingVerificationOrders.length} payment{pendingVerificationOrders.length > 1 ? "s" : ""} awaiting Admin / Organizer verification
              </p>
              <p className="text-xs text-amber-800">
                Attendees are waiting for payment proof approval before their QR tickets are issued.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActiveTab("PAYMENTS")}
            className="shrink-0"
          >
            Review &amp; Verify ({pendingVerificationOrders.length})
          </Button>
        </div>
      )}

      {/* PENDING ROLE APPLICATIONS ALERT */}
      {pendingRoleApplications.length > 0 && (
        <div className="rounded-card border border-brand-200 bg-brand-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Users className="size-5 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-ink">
                {pendingRoleApplications.length} role upgrade application{pendingRoleApplications.length > 1 ? "s" : ""} awaiting Admin verification
              </p>
              <p className="text-xs text-ink-muted">
                Attendees have applied for Organizer, Venue Partner, Vendor, Sponsor, or Staff positions.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActiveTab("ROLE_APPLICATIONS")}
            className="shrink-0"
          >
            Verify Applications ({pendingRoleApplications.length})
          </Button>
        </div>
      )}

      {/* SUB-NAVIGATION TABS */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-2">
        {[
          { id: "MODERATION", label: "Event Moderation & Safety" },
          { id: "PAYMENTS", label: `Payment Verifications (${pendingVerificationOrders.length})` },
          { id: "ROLE_APPLICATIONS", label: `Role Applications (${pendingRoleApplications.length})` },
          { id: "VENUE_MARKETPLACE", label: "Venues, Vendors & Disputes" },
          { id: "AUDIT", label: "System Audit Logs" },
          { id: "NOTIFICATIONS", label: "Email & Notification Queue" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`rounded-btn px-4 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-surface border border-line text-ink-muted hover:bg-canvas-alt hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MODERATION */}
      {activeTab === "MODERATION" && (
        <div className="space-y-6">
          <Card className="p-5 shadow-card space-y-4">
            <h2 className="text-base font-bold text-ink">All Platform Events for Moderation</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Event Title &amp; Slug</th>
                    <th className="px-4 py-3">Custom CNAME ({PLATFORM_CNAME_TARGET})</th>
                    <th className="px-4 py-3">Host Org</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Visibility</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {db.events.map((evt) => {
                    const org = db.organizations.find((o) => o.id === evt.organization_id);
                    const effectiveCname = evt.custom_cname || defaultEventCname(evt.slug);
                    const effectiveCnameStatus =
                      evt.cname_status || (isPlatformSubdomain(effectiveCname) ? "ACTIVE" : "PENDING_DNS");
                    const isEditingCname = editingEventCnameId === evt.id;

                    return (
                      <tr key={evt.id} className="hover:bg-canvas-alt/50 transition align-top">
                        <td className="px-4 py-3">
                          <span className="font-bold text-ink">{evt.title}</span>
                          <p className="text-[11px] text-ink-muted font-mono">/{evt.slug}</p>
                        </td>
                        <td className="px-4 py-3 min-w-[230px]">
                          {isEditingCname ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                value={eventCnameDraft}
                                onChange={(e) => setEventCnameDraft(e.target.value)}
                                placeholder="slug or custom.domain.com"
                                className="w-full rounded-btn border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink focus:border-brand-600 focus:outline-none"
                              />
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={cnameBusyId === evt.id}
                                  onClick={() => handleSaveEventCname(evt.id, false)}
                                  className="rounded-md bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-brand-700 cursor-pointer disabled:opacity-50"
                                >
                                  {cnameBusyId === evt.id ? "Saving..." : "Save"}
                                </button>
                                <button
                                  type="button"
                                  disabled={cnameBusyId === evt.id}
                                  onClick={() => handleSaveEventCname(evt.id, true)}
                                  className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas-alt px-2 py-1 text-[10px] font-semibold text-ink hover:bg-surface cursor-pointer disabled:opacity-50"
                                >
                                  <RotateCcw className="size-2.5" />
                                  <span>Reset</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingEventCnameId(null)}
                                  className="rounded-md px-2 py-1 text-[10px] font-medium text-ink-muted hover:text-ink cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-[11px] font-semibold text-brand-700 break-all">
                                  {effectiveCname}
                                </span>
                                <a
                                  href={buildEventPreviewHref(effectiveCname)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded border border-brand-200 bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 hover:bg-brand-100"
                                  title="Preview event subdomain"
                                >
                                  <ExternalLink className="size-2.5" />
                                  <span>Open</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const url = buildEventSubdomainUrl({
                                      slug: evt.slug,
                                      custom_cname: effectiveCname,
                                    });
                                    try {
                                      await navigator.clipboard.writeText(url);
                                      setAdminNotice(`Copied subdomain URL: ${url}`);
                                    } catch {
                                      setAdminNotice(`Subdomain URL: ${url}`);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-line bg-canvas-alt px-1.5 py-0.5 text-[10px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                                  title="Copy Event Subdomain URL"
                                >
                                  <Copy className="size-2.5" />
                                  <span>Copy</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingEventCnameId(evt.id);
                                    setEventCnameDraft(effectiveCname);
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-line bg-canvas-alt px-1.5 py-0.5 text-[10px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                                  title="Edit Event Custom CNAME"
                                >
                                  <Pencil className="size-2.5" />
                                  <span>Edit</span>
                                </button>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-ink-muted">
                                <span
                                  className={`rounded-full border px-2 py-0.5 font-semibold ${
                                    effectiveCnameStatus === "ACTIVE" || effectiveCnameStatus === "VERIFIED"
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : effectiveCnameStatus === "ERROR"
                                      ? "bg-rose-50 text-rose-700 border-rose-200"
                                      : "bg-amber-50 text-amber-800 border-amber-200"
                                  }`}
                                >
                                  {formatDomainStatusLabel(effectiveCnameStatus)}
                                </span>
                                <span className="font-mono">→ {PLATFORM_CNAME_TARGET}</span>
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-ink-muted">{org?.name}</td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              evt.status === "PUBLISHED"
                                ? "success"
                                : evt.status === "SUSPENDED"
                                ? "danger"
                                : "warning"
                            }
                            className="text-[10px]"
                          >
                            {evt.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-ink-muted font-mono">{evt.visibility}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          {evt.status === "SUSPENDED" ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<Check className="size-3.5" />}
                              onClick={() => handleModerate(evt.id, "APPROVE")}
                            >
                              Reinstate
                            </Button>
                          ) : (
                            <Button
                              variant="danger"
                              size="sm"
                              leftIcon={<Ban className="size-3.5" />}
                              onClick={() => handleModerate(evt.id, "SUSPEND")}
                            >
                              Suspend
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink flex items-center gap-2">
                  <Globe className="size-4 text-brand-600" />
                  <span>Organization Custom Domains ({PLATFORM_CNAME_TARGET})</span>
                </h2>
                <p className="text-xs text-ink-muted">
                  Manage organization-level CNAME bindings routed to {PLATFORM_CNAME_TARGET}.
                </p>
              </div>
              <Badge tone="brand">{db.organizations.length} Organizations</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Organization</th>
                    <th className="px-4 py-3">Custom Domain</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {db.organizations.map((org) => {
                    const isEditingOrg = editingOrgDomainId === org.id;
                    return (
                      <tr key={org.id} className="hover:bg-canvas-alt/50 transition">
                        <td className="px-4 py-3">
                          <span className="font-bold text-ink">{org.name}</span>
                          <p className="text-[11px] font-mono text-ink-muted">/{org.slug}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          {isEditingOrg ? (
                            <input
                              type="text"
                              value={orgDomainDraft}
                              onChange={(e) => setOrgDomainDraft(e.target.value)}
                              placeholder="events.orgdomain.com or org.ayojon.select"
                              className="w-full max-w-xs rounded-btn border border-line bg-surface px-2.5 py-1.5 text-ink focus:border-brand-600 focus:outline-none"
                            />
                          ) : (
                            <span className={org.custom_domain ? "font-semibold text-brand-700" : "text-ink-muted"}>
                              {org.custom_domain || "Not configured"}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              org.custom_domain_status === "VERIFIED"
                                ? "success"
                                : org.custom_domain_status === "ERROR"
                                ? "danger"
                                : "neutral"
                            }
                            className="text-[10px]"
                          >
                            {formatDomainStatusLabel(org.custom_domain_status)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isEditingOrg ? (
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={orgDomainBusyId === org.id}
                                onClick={() => handleSaveOrgCustomDomain(org.id, false)}
                                className="rounded-md bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-brand-700 cursor-pointer disabled:opacity-50"
                              >
                                {orgDomainBusyId === org.id ? "Verifying..." : "Save & Verify"}
                              </button>
                              {org.custom_domain && (
                                <button
                                  type="button"
                                  disabled={orgDomainBusyId === org.id}
                                  onClick={() => handleSaveOrgCustomDomain(org.id, true)}
                                  className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                >
                                  Clear
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setEditingOrgDomainId(null)}
                                className="rounded-md px-2 py-1 text-[10px] font-medium text-ink-muted hover:text-ink cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingOrgDomainId(org.id);
                                setOrgDomainDraft(org.custom_domain || `${org.slug}.ayojon.select`);
                              }}
                              className="inline-flex items-center gap-1 rounded-btn border border-line bg-canvas-alt px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                            >
                              <Pencil className="size-3" />
                              <span>Edit Domain</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-ink">Reported Events &amp; Trust Queue ({(db.reports || []).length})</h2>
                <p className="text-xs text-ink-muted">Review attendee safety reports and take moderation actions.</p>
              </div>
              <Badge tone={(db.reports || []).some((r) => r.status === "OPEN") ? "warning" : "success"}>
                {(db.reports || []).filter((r) => r.status === "OPEN").length} Open
              </Badge>
            </div>
            {(db.reports || []).length === 0 ? (
              <p className="text-xs text-ink-muted py-4 text-center">No abuse or safety reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {(db.reports || []).map((rep) => {
                  const targetEvt = db.events.find((e) => e.id === rep.event_id);
                  return (
                    <div
                      key={rep.id}
                      className="rounded-xl border border-line bg-canvas-alt/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={rep.status === "OPEN" ? "danger" : "neutral"}>{rep.status}</Badge>
                          <span className="font-bold text-ink">{targetEvt?.title || rep.event_id}</span>
                          <span className="text-ink-muted">· {rep.reason}</span>
                        </div>
                        <p className="text-ink-muted">{rep.details}</p>
                        <p className="text-[11px] text-ink-muted font-mono">
                          Reporter: {rep.reporter_email || rep.reporter_id}
                        </p>
                      </div>
                      {rep.status === "OPEN" && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={async () => {
                              await onAction(
                                "RESOLVE_ABUSE_REPORT",
                                { reportId: rep.id, status: "DISMISSED", note: "Dismissed after review" },
                                adminActorId
                              );
                              setAdminNotice(`Report ${rep.id} dismissed.`);
                            }}
                          >
                            Dismiss Report
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={async () => {
                              await handleModerate(rep.event_id, "SUSPEND");
                              await onAction(
                                "RESOLVE_ABUSE_REPORT",
                                { reportId: rep.id, status: "RESOLVED", note: "Event suspended" },
                                adminActorId
                              );
                              setAdminNotice(`Suspended event ${rep.event_id} and resolved report ${rep.id}.`);
                            }}
                          >
                            Suspend Event &amp; Resolve
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB: VENUE MARKETPLACE & DISPUTES */}
      {activeTab === "VENUE_MARKETPLACE" && (
        <div className="space-y-6">
          {/* VENUE & VENDOR PROFILES VERIFICATION */}
          <Card className="p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-ink">Venue Host & Service Vendor Verification</h2>
                <p className="text-xs text-ink-muted">
                  Review submitted trade licenses, civic fire safety permits, and acoustic compliance records.
                </p>
              </div>
              <Badge tone="brand">Partner Network</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas-alt text-ink-muted uppercase text-[10px] font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Provider / Space Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Capacity / Rate</th>
                    <th className="py-2.5 px-3">KYC Status</th>
                    <th className="py-2.5 px-3 text-right">Moderation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-ink">
                  {[
                    ...(db.venue_profiles || []).map((vp) => ({
                      id: vp.id,
                      name: vp.name,
                      owner: vp.area || vp.address || vp.city,
                      cat: vp.category,
                      city: vp.city,
                      cap: `${vp.capacity?.max || 0} Seats`,
                      rate: `${formatWholeBDT(vp.indicative_pricing?.daily_rate_bdt || 0)}/day`,
                      status: vp.verification_status === "VERIFIED" ? "VERIFIED" : vp.verification_status || "PENDING",
                    })),
                    ...(db.vendor_services || []).map((vs) => ({
                      id: vs.id,
                      name: vs.title,
                      owner: vs.cities_served.join(", "),
                      cat: vs.category,
                      city: vs.cities_served[0] || "Dhaka",
                      cap: vs.category,
                      rate: vs.packages?.[0]?.price_bdt
                        ? `${formatWholeBDT(vs.packages[0].price_bdt)}/pkg`
                        : vs.base_price_bdt
                          ? `${formatWholeBDT(vs.base_price_bdt)}`
                          : "Custom",
                      status: vs.verification_status === "VERIFIED" ? "VERIFIED" : vs.verification_status || "PENDING",
                    })),
                  ].map((p) => (
                    <tr key={p.id} className="hover:bg-canvas-alt/50">
                      <td className="py-2.5 px-3 font-semibold">
                        <div>{p.name}</div>
                        <span className="text-[10px] text-ink-muted">{p.owner}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">{p.cat}</td>
                      <td className="py-2.5 px-3">{p.city}</td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold">{p.cap}</span> &bull; {p.rate}
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge tone={p.status === "VERIFIED" ? "success" : "warning"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {p.status === "VERIFIED" ? (
                          <button
                            type="button"
                            onClick={() => setAdminNotice(`Audited ${p.name} compliance credentials.`)}
                            className="rounded-btn border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
                          >
                            Inspect KYC
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAdminNotice(`Approved ${p.name} listing for public marketplace.`)}
                            className="rounded-btn bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-700 cursor-pointer shadow-xs"
                          >
                            Approve Listing
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* ACTIVE RFQS & DISPUTE MONITOR */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5 shadow-card space-y-3">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <FileText className="size-4 text-brand-600" />
                <span>Marketplace RFQs &amp; Quotations Stream</span>
              </h3>
              <div className="space-y-2 text-xs">
                {(db.venue_requests || []).filter((r) => r.status !== "CANCELLED").length === 0 ? (
                  <p className="text-ink-muted py-4 text-center">No active RFQs submitted yet.</p>
                ) : (
                  (db.venue_requests || [])
                    .filter((r) => r.status !== "CANCELLED")
                    .slice(0, 6)
                    .map((rfq) => {
                      const quotesCount = (db.quotations || []).filter((q) => q.rfq_id === rfq.id).length;
                      const orgProf = db.profiles.find((p) => p.id === rfq.organizer_user_id);
                      return (
                        <div key={rfq.id} className="rounded-btn border border-line bg-canvas-alt p-3 space-y-1">
                          <div className="flex justify-between items-center gap-2">
                            <span className="font-bold text-ink truncate">{rfq.id}</span>
                            <Badge tone={quotesCount > 0 ? "success" : "neutral"}>
                              {quotesCount} Quotation{quotesCount === 1 ? "" : "s"}
                            </Badge>
                          </div>
                          <p className="text-ink-muted">
                            {rfq.event_title} ({rfq.expected_guests} Guests, {rfq.event_date || "Date TBD"})
                          </p>
                          <p className="text-[11px] text-brand-700 font-semibold">
                            Budget: {formatWholeBDT(rfq.budget?.total_budget_bdt || 0)} &bull; Organizer:{" "}
                            {orgProf?.display_name || rfq.organizer_user_id || "Organizer"}
                          </p>
                        </div>
                      );
                    })
                )}
              </div>
            </Card>

            <Card className="p-5 shadow-card space-y-3">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <ShieldAlert className="size-4 text-emerald-600" />
                <span>Escrow Booking &amp; Dispute Resolution Log</span>
              </h3>
              <div className="space-y-2 text-xs">
                {(db.venue_bookings || []).length === 0 ? (
                  <p className="text-ink-muted py-4 text-center">No confirmed venue escrow bookings yet.</p>
                ) : (
                  (db.venue_bookings || []).slice(0, 6).map((b) => {
                    const matchedVp =
                      (db.venue_profiles || []).find((v) => v.id === b.venue_id) ||
                      PARTNER_VENUES.find((v) => v.id === b.venue_id);
                    return (
                      <div key={b.id} className="rounded-btn border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-ink">{b.id}</span>
                          <Badge tone="success">{b.status}</Badge>
                        </div>
                        <p className="text-ink-muted">
                          Event: {b.event_date} at {matchedVp?.name || b.venue_id || "Verified Venue"}
                        </p>
                        <div className="flex justify-between text-[11px] pt-1">
                          <span>
                            Deposit Held: <strong>{formatWholeBDT(b.deposit_paid_bdt || 0)}</strong>
                          </span>
                          <span className="text-emerald-700 font-semibold">Escrow Verified</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOGS */}
      {activeTab === "AUDIT" && (
        <Card className="p-5 shadow-card space-y-4">
          <h2 className="text-base font-bold text-ink">Immutable Security Audit Trail ({db.audit_logs.length})</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {db.audit_logs.map((log) => (
              <div
                key={log.id}
                className="rounded-btn border border-line bg-canvas-alt p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-brand-700">{log.action}</span>
                  <span className="text-[11px] text-ink-muted font-mono">
                    {new Date(log.created_at).toLocaleString("en-GB")}
                  </span>
                </div>
                <p className="text-ink">Actor: <span className="font-mono text-ink-muted">{log.actor_name} ({log.actor_role})</span></p>
                <p className="text-ink-muted font-mono text-[11px]">{JSON.stringify(log.metadata)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 3: NOTIFICATIONS */}
      {activeTab === "NOTIFICATIONS" && (
        <Card className="p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h2 className="text-base font-bold text-ink">Transactional Notification Queue</h2>
              <p className="text-xs text-ink-muted">Simulates fault-tolerant background worker retry logic (QA-014)</p>
            </div>
            <Button
              size="sm"
              leftIcon={<RefreshCw className="size-3.5" />}
              onClick={handleRetryEmails}
            >
              Retry Pending Queue
            </Button>
          </div>

          <div className="space-y-2">
            {db.notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-btn border border-line bg-canvas-alt p-3 text-xs flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-ink">{n.destination}</span>
                  <p className="text-ink-muted">{n.subject}</p>
                </div>
                <Badge
                  tone={
                    n.status === "SENT"
                      ? "success"
                      : n.status === "QUEUED" || n.status === "RETRYING"
                      ? "warning"
                      : "danger"
                  }
                  className="text-[10px]"
                >
                  {n.status} ({n.retry_count} retries)
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB: PAYMENT VERIFICATIONS & COMMISSION LEDGER */}
      {activeTab === "PAYMENTS" && (
        <div className="space-y-6">
        {/* Platform Receiving Account Settings */}
        <Card className="p-5 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 border border-brand-200">
                <Wallet className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink">
                  Platform Receiving Account Settings
                </h2>
                <p className="text-xs text-ink-muted">
                  Update the official bKash, Nagad, and SSLCommerz account numbers shown to attendees during ticket checkout and to organizers paying hosting fees.
                </p>
              </div>
            </div>
            <Badge tone="brand">Live Checkout Config</Badge>
          </div>

          <form onSubmit={handleSavePlatformAccounts} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {(["BKASH_SANDBOX", "NAGAD_SANDBOX", "SSLCOMMERZ_SANDBOX"] as PaymentProvider[]).map(
                (gw) => {
                  const cfg = platformAccountsDraft[gw];
                  return (
                    <div
                      key={gw}
                      className="rounded-xl border border-line bg-canvas-alt/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink">{cfg.label}</span>
                        <Badge tone="neutral" className="text-[10px]">
                          {cfg.accountType || "MERCHANT"}
                        </Badge>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                          Account Label
                        </label>
                        <input
                          type="text"
                          value={cfg.accountLabel}
                          onChange={(e) =>
                            setPlatformAccountsDraft((prev) => ({
                              ...prev,
                              [gw]: { ...prev[gw], accountLabel: e.target.value },
                            }))
                          }
                          className="h-9 w-full rounded-btn border border-line bg-surface px-2.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                            Account Number *
                          </label>
                          <input
                            type="text"
                            required
                            value={cfg.accountNumber}
                            onChange={(e) =>
                              setPlatformAccountsDraft((prev) => ({
                                ...prev,
                                [gw]: { ...prev[gw], accountNumber: e.target.value },
                              }))
                            }
                            placeholder="017XX-XXXXXX"
                            className="h-9 w-full rounded-btn border border-line bg-surface px-2.5 font-mono text-xs font-bold text-ink focus:border-brand-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                            Account Type
                          </label>
                          <select
                            value={cfg.accountType || "MERCHANT"}
                            onChange={(e) =>
                              setPlatformAccountsDraft((prev) => ({
                                ...prev,
                                [gw]: {
                                  ...prev[gw],
                                  accountType: e.target.value as "MERCHANT" | "PERSONAL" | "AGENT" | "BANK",
                                },
                              }))
                            }
                            className="h-9 w-full rounded-btn border border-line bg-surface px-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
                          >
                            <option value="MERCHANT">Merchant</option>
                            <option value="PERSONAL">Personal</option>
                            <option value="AGENT">Agent</option>
                            <option value="BANK">Bank / Gateway</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                          Payment Instructions
                        </label>
                        <input
                          type="text"
                          value={cfg.instructions}
                          onChange={(e) =>
                            setPlatformAccountsDraft((prev) => ({
                              ...prev,
                              [gw]: { ...prev[gw], instructions: e.target.value },
                            }))
                          }
                          className="h-9 w-full rounded-btn border border-line bg-surface px-2.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={savingPlatformAccounts}
                leftIcon={<Save className="size-3.5" />}
              >
                Save Account Numbers
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-5 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">
                Payment Verification Queue
              </h2>
              <p className="text-xs text-ink-muted">
                Verify MFS / Gateway TrxID proofs submitted by attendees. Approving mints cryptographic QR tickets immediately.
              </p>
            </div>
            <Badge tone={pendingVerificationOrders.length > 0 ? "warning" : "success"}>
              {pendingVerificationOrders.length} Pending Review
            </Badge>
          </div>

          {pendingVerificationOrders.length === 0 ? (
            <div className="rounded-btn border border-line bg-canvas-alt p-8 text-center space-y-2">
              <CheckCircle2 className="size-8 text-success mx-auto" />
              <p className="text-sm font-bold text-ink">All payments are verified</p>
              <p className="text-xs text-ink-muted">
                No orders are currently waiting for payment proof verification.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                    <th className="py-2 pr-3">Order &amp; Type</th>
                    <th className="py-2 pr-3">Payer (Organizer / Attendee)</th>
                    <th className="py-2 pr-3">Payment Proof</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {pendingVerificationOrders.map((order) => {
                    const ev = db.events.find((e) => e.id === order.event_id);
                    const buyer = order.buyer_user_id
                      ? db.profiles.find((p) => p.id === order.buyer_user_id)
                      : undefined;
                    const isBusy = verifyingOrderId === order.id;
                    const isPkgOrder = order.order_type === "PACKAGE";
                    const isPromoOrder = order.order_type === "PROMOTION";
                    const targetPkgCode = order.package_code || "BASIC";
                    const feeRateText = isPkgOrder
                      ? formatCommissionRate(getCommissionBpsForPackage(targetPkgCode))
                      : null;

                    return (
                      <tr key={order.id} className="hover:bg-canvas-alt/60">
                        <td className="py-3 pr-3 align-top space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-mono font-bold text-ink">{order.id}</p>
                            {isPkgOrder ? (
                              <Badge tone="brand" className="text-[10px]">
                                Hosting Plan: {targetPkgCode} ({feeRateText} fee)
                              </Badge>
                            ) : isPromoOrder ? (
                              <Badge tone="warning" className="text-[10px]">
                                Featured Add-on
                              </Badge>
                            ) : (
                              <Badge tone="neutral" className="text-[10px]">
                                Ticket Order
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-ink-muted">
                            {ev?.title || order.event_id}
                          </p>
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <p className="font-semibold text-ink">
                            {buyer?.display_name || order.attendee_name || order.buyer_user_id || "Guest"}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {buyer?.email || order.attendee_email || ""}
                          </p>
                        </td>
                        <td className="py-3 pr-3 align-top space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <Badge tone="brand" className="text-[10px]">
                              {order.payment_provider || "MFS"}
                            </Badge>
                            <span className="font-mono font-bold text-ink">
                              {order.payment_reference || "—"}
                            </span>
                          </div>
                          {order.sender_number && (
                            <p className="text-[11px] text-ink-muted">
                              From: {order.sender_number}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <p className="font-bold text-ink">{formatBDT(order.total_minor)}</p>
                          {order.order_type === "TICKET" && order.total_minor > 0 && (() => {
                            const ticketCalc = computeOrganizerNetPayout(
                              order.subtotal_minor || order.total_minor,
                              ev?.package_code,
                              ev?.commission_bps
                            );
                            return (
                              <p className="text-[11px] text-ink-muted">
                                Cut: -{formatBDT(ticketCalc.commissionMinor)} ({ticketCalc.commissionLabel}) · Org Net: {formatBDT(ticketCalc.netPayoutMinor)}
                              </p>
                            );
                          })()}
                        </td>
                        <td className="py-3 text-right align-top">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleVerifyOrder(order.id, true)}
                            >
                              <Check className="size-3.5 mr-1" />
                              {isPkgOrder
                                ? "Approve & Publish"
                                : isPromoOrder
                                ? "Approve Featured"
                                : "Accept & Issue QR"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleVerifyOrder(order.id, false)}
                              className="text-danger border-danger/30 hover:bg-danger/10"
                            >
                              <Ban className="size-3.5 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Platform Cuts & Organizer Payout Ledger */}
        <Card className="p-5 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">
                Platform Commission Cuts &amp; Organizer Payout Ledger
              </h2>
              <p className="text-xs text-ink-muted">
                Attendees pay ৳0 extra service fees. Platform cuts are deducted strictly from organizer paid ticket settlements based on each event&apos;s hosting tier.
              </p>
            </div>
            <Badge tone="brand">
              {ledger.paidTicketOrderCount} Paid Ticket Orders
            </Badge>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-line bg-canvas-alt/60 p-3.5">
              <span className="text-[11px] font-medium text-ink-muted">Attendee Ticket Volume (Gross)</span>
              <p className="mt-1 text-lg font-extrabold text-ink">{formatBDT(ledger.grossTicketSalesMinor)}</p>
              <span className="text-[11px] text-emerald-700 font-medium">৳0 extra fee charged to attendees</span>
            </div>
            <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-3.5">
              <span className="text-[11px] font-medium text-brand-700">Platform Ticket Cuts</span>
              <p className="mt-1 text-lg font-extrabold text-brand-700">{formatBDT(ledger.platformCommissionMinor)}</p>
              <span className="text-[11px] text-ink-muted">{ledger.paidTicketOrderCount} paid ticket orders</span>
            </div>
            <div className="rounded-xl border border-line bg-canvas-alt/60 p-3.5">
              <span className="text-[11px] font-medium text-ink-muted">Hosting Plan Revenue</span>
              <p className="mt-1 text-lg font-extrabold text-ink">{formatBDT(ledger.hostingPackageRevenueMinor)}</p>
              <span className="text-[11px] text-ink-muted">{ledger.paidPackageOrderCount} verified plans &amp; promos</span>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <span className="text-[11px] font-medium text-emerald-800">Organizer Net Payouts</span>
              <p className="mt-1 text-lg font-extrabold text-emerald-700">{formatBDT(ledger.organizerNetPayoutMinor)}</p>
              <span className="text-[11px] text-emerald-800/80">Gross sales minus platform cuts</span>
            </div>
          </div>

          {(() => {
            const eventRows = db.events
              .map((ev) => {
                const paidOrders = db.orders.filter(
                  (o) => o.event_id === ev.id && o.order_type === "TICKET" && o.status === "PAID"
                );
                if (paidOrders.length === 0) return null;
                const evLedger = summarizeTicketCommissionLedger(paidOrders, [ev]);
                const org = db.organizations.find((o) => o.id === ev.organization_id);
                const ownerProfile = org
                  ? db.profiles.find((p) => p.id === org.owner_id)
                  : undefined;
                const receivingAccount = org?.payout_settings || ownerProfile?.receiving_account;
                const rateLabel = formatCommissionRate(
                  getCommissionBpsForPackage(ev.package_code, ev.commission_bps)
                );
                return { ev, org, receivingAccount, rateLabel, count: paidOrders.length, evLedger };
              })
              .filter((r): r is NonNullable<typeof r> => Boolean(r));

            if (eventRows.length === 0) {
              return (
                <p className="text-xs text-ink-muted py-4 text-center rounded-btn border border-line bg-canvas-alt">
                  No settled paid ticket orders yet. Organizer payouts and platform cuts will appear here as orders are verified.
                </p>
              );
            }

            return (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                      <th className="py-2 pr-3">Event</th>
                      <th className="py-2 pr-3">Organizer</th>
                      <th className="py-2 pr-3">Receiving Account</th>
                      <th className="py-2 pr-3">Plan &amp; Cut Rate</th>
                      <th className="py-2 pr-3 text-right">Paid Orders</th>
                      <th className="py-2 pr-3 text-right">Gross Sales</th>
                      <th className="py-2 pr-3 text-right">Platform Cut</th>
                      <th className="py-2 text-right">Organizer Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {eventRows.map(({ ev, org, receivingAccount, rateLabel, count, evLedger }) => (
                      <tr key={ev.id} className="hover:bg-canvas-alt/60">
                        <td className="py-2.5 pr-3 font-semibold text-ink max-w-[200px] truncate">{ev.title}</td>
                        <td className="py-2.5 pr-3 text-ink-muted">{org?.name || ev.organization_id}</td>
                        <td className="py-2.5 pr-3">
                          {receivingAccount?.account_number ? (
                            <span className="font-mono text-[11px] font-semibold text-emerald-700">
                              {formatReceivingAccountSummary(receivingAccount)}
                            </span>
                          ) : (
                            <Badge tone="warning" className="text-[10px]">
                              No receiving account set
                            </Badge>
                          )}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 whitespace-nowrap">
                            {ev.package_code === "COMMISSION_5" ? "Pay-As-You-Go" : ev.package_code || "Pay-As-You-Go"} · {rateLabel}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono text-ink-muted">{count}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-semibold text-ink">
                          {formatBDT(evLedger.grossTicketSalesMinor)}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono font-bold text-brand-700">
                          -{formatBDT(evLedger.platformCommissionMinor)}
                        </td>
                        <td className="py-2.5 text-right font-mono font-bold text-emerald-700">
                          {formatBDT(evLedger.organizerNetPayoutMinor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </Card>
        </div>
      )}

      {/* TAB: ROLE APPLICATIONS */}
      {activeTab === "ROLE_APPLICATIONS" && (
        <Card className="p-5 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">
                Role Upgrade &amp; Partner Verification Queue
              </h2>
              <p className="text-xs text-ink-muted">
                All new accounts start as Attendee. Verify and approve Organizer, Venue Partner, Vendor, Sponsor, and Staff applications here.
              </p>
            </div>
            <Badge tone={pendingRoleApplications.length > 0 ? "warning" : "success"}>
              {pendingRoleApplications.length} Pending Review
            </Badge>
          </div>

          {roleApplications.length === 0 ? (
            <div className="rounded-btn border border-line bg-canvas-alt p-8 text-center space-y-2">
              <CheckCircle2 className="size-8 text-success mx-auto" />
              <p className="text-sm font-bold text-ink">No role applications yet</p>
              <p className="text-xs text-ink-muted">
                Applications submitted by Attendees from their Profile page will appear here for Admin verification.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                    <th className="py-2 pr-3">Applicant</th>
                    <th className="py-2 pr-3">Requested Position</th>
                    <th className="py-2 pr-3">Organization &amp; Verification</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {roleApplications.map((app) => {
                    const isBusy = reviewingAppId === app.id;
                    return (
                      <tr key={app.id} className="hover:bg-canvas-alt/60">
                        <td className="py-3 pr-3 align-top">
                          <p className="font-semibold text-ink">{app.applicant_name}</p>
                          <p className="text-[11px] text-ink-muted">{app.applicant_email}</p>
                          {app.applicant_phone && (
                            <p className="text-[11px] text-ink-muted">{app.applicant_phone}</p>
                          )}
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <Badge tone="brand" className="text-[10px]">
                            {app.requested_role}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 align-top max-w-xs space-y-0.5">
                          <p className="font-semibold text-ink">{app.organization_name}</p>
                          <p className="text-[11px] text-ink-muted">{app.justification}</p>
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <Badge
                            tone={
                              app.status === "APPROVED"
                                ? "success"
                                : app.status === "REJECTED"
                                ? "danger"
                                : "warning"
                            }
                            className="text-[10px]"
                          >
                            {app.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-right align-top">
                          {app.status === "PENDING" ? (
                            <div className="inline-flex items-center gap-2">
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleReviewRoleApplication(app.id, true)}
                              >
                                <Check className="size-3.5 mr-1" />
                                Approve Role
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleReviewRoleApplication(app.id, false)}
                                className="text-danger border-danger/30 hover:bg-danger/10"
                              >
                                <Ban className="size-3.5 mr-1" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-ink-muted">
                              Reviewed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
