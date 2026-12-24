import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldAlert,
  Shield,
  Key,
  Users,
  Database,
  Check,
  AlertTriangle,
  RefreshCw,
  Search,
  Activity,
  Sparkles,
  UserCheck,
  Ban,
  Trash2,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SapphireTrendChart } from "@/components/ui/SapphireTrendChart";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { CornerQuarterMandalas, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuth } from "@/lib/firebase/auth-context";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  fetchDatabaseState,
  dispatchStateAction,
  invalidateDbCache,
  subscribeToDbChanges,
} from "@/lib/client-api";
import { fetchAllProfilesFromFirestore } from "@/lib/firebase/firestore";
import { createInitialSeed, formatBDT } from "@/lib/seed";
import { summarizeTicketCommissionLedger } from "@/lib/commission";
import type { RoleDefinition, DatabaseState, PlatformRole } from "@/lib/types";

const ALL_SYSTEM_PERMISSIONS = [
  { code: "event.create", label: "Create Event Drafts", category: "Events" },
  { code: "event.read.public", label: "Read Public Catalog", category: "Events" },
  { code: "event.read.own", label: "Read Own Events", category: "Events" },
  { code: "event.update.own", label: "Update Own Events", category: "Events" },
  { code: "event.delete.own", label: "Delete Own Events", category: "Events" },
  { code: "event.publish", label: "Publish Events to Public", category: "Events" },
  { code: "event.moderate", label: "Moderate & Suspend Events", category: "Events" },
  { code: "attendee.read.own_event", label: "View Event Attendees", category: "Attendees" },
  { code: "attendee.export.own_event", label: "Export Attendee Roster (CSV)", category: "Attendees" },
  { code: "ticket.purchase", label: "Purchase & Checkout Tickets", category: "Ticketing" },
  { code: "ticket.read.own", label: "Access Own Digital Wallet", category: "Ticketing" },
  { code: "ticket.validate.assigned_event", label: "Gate QR Check-in Scan", category: "Ticketing" },
  { code: "sponsor.opportunity.read", label: "Browse Sponsorship Catalog", category: "Sponsorship" },
  { code: "sponsor.proposal.create", label: "Submit Brand Proposal", category: "Sponsorship" },
  { code: "sponsor.proposal.read.own", label: "Track Own Proposals", category: "Sponsorship" },
  { code: "sponsor.proposal.manage.own_event", label: "Accept/Reject Event Proposals", category: "Sponsorship" },
  { code: "venue.read.public", label: "Browse Venues Catalog", category: "Marketplace" },
  { code: "venue.manage.own", label: "Manage Own Venue Listing", category: "Marketplace" },
  { code: "service.manage.own", label: "Manage Own Vendor Services", category: "Marketplace" },
  { code: "rfq.create", label: "Create Marketplace RFQ", category: "Marketplace" },
  { code: "rfq.read.own", label: "Read Own RFQ Responses", category: "Marketplace" },
  { code: "rfq.read.assigned_provider", label: "Receive Assigned RFQ Bids", category: "Marketplace" },
  { code: "quotation.create.assigned", label: "Submit Quotation Bid", category: "Marketplace" },
  { code: "quotation.read.own", label: "Read Quotations", category: "Marketplace" },
  { code: "quotation.revise.own", label: "Revise Quotation", category: "Marketplace" },
  { code: "booking.create", label: "Book Venue & Lock Dates", category: "Marketplace" },
  { code: "booking.read.own", label: "View Own Bookings", category: "Marketplace" },
  { code: "booking.manage.own", label: "Manage Booking Status", category: "Marketplace" },
  { code: "user.manage", label: "Manage System Users", category: "Administration" },
  { code: "user.suspend", label: "Suspend Abusive Accounts", category: "Administration" },
  { code: "role.assign", label: "Assign User Roles", category: "Administration" },
  { code: "provider.verify", label: "Verify Venue/Vendor Badges", category: "Administration" },
  { code: "dispute.resolve", label: "Escrow Dispute Resolution", category: "Administration" },
  { code: "audit.read", label: "Access Security Audit Trail", category: "Administration" },
  { code: "platform.manage", label: "Platform Global Config", category: "Administration" },
  { code: "role.manage", label: "Dynamic Role & Permission Matrix", category: "Super Admin" },
  { code: "system.config", label: "System Invariants & Database Seeds", category: "Super Admin" },
];

const ASSIGNABLE_USER_ROLES: PlatformRole[] = [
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

type ConsoleTab = "applications" | "users" | "operations" | "roles" | "audit" | "overview";

export function SuperAdminConsolePage() {
  const { currentUser } = useAuth();
  const { isSuperAdmin, refreshRoles } = usePermissions();

  const [activeTab, setActiveTab] = useState<ConsoleTab>("overview");
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [dbState, setDbState] = useState<DatabaseState | null>(null);

  // Role applications & User management interactive state
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewingAppId, setReviewingAppId] = useState<string | null>(null);
  const [pendingRoleDrafts, setPendingRoleDrafts] = useState<Record<string, PlatformRole>>({});
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userActionNotice, setUserActionNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersLoadError, setUsersLoadError] = useState<string | null>(null);

  const loadConsoleState = useCallback(async (forceFresh = false) => {
    if (forceFresh) invalidateDbCache();
    setLoadingUsers(true);
    setUsersLoadError(null);
    try {
      const [data, liveProfilesResult] = await Promise.all([
        fetchDatabaseState(),
        fetchAllProfilesFromFirestore().catch((err: any) => {
          setUsersLoadError(err?.message || "Failed to load user profiles from Cloud Firestore.");
          return null;
        }),
      ]);

      let mergedProfiles = data.profiles || [];
      if (Array.isArray(liveProfilesResult)) {
        const profileMap = new Map(mergedProfiles.map((p) => [p.id, p]));
        for (const lp of liveProfilesResult) {
          profileMap.set(lp.id, lp);
        }
        mergedProfiles = Array.from(profileMap.values());
      }

      setDbState({ ...data, profiles: mergedProfiles });
      const rolesList =
        data.roles && data.roles.length > 0 ? data.roles : createInitialSeed().roles;
      setRoles(rolesList);
      setSelectedRole((prev) => {
        if (prev) return prev;
        if (rolesList.length > 0) {
          setRolePermissions(rolesList[0].permissions || []);
          return rolesList[0];
        }
        return null;
      });
    } catch (err) {
      console.error("Error loading admin state:", err);
      const initial = createInitialSeed();
      setDbState({ ...initial, profiles: [] });
      setRoles(initial.roles);
      if (initial.roles.length > 0) {
        setSelectedRole(initial.roles[0]);
        setRolePermissions(initial.roles[0].permissions || []);
      }
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    document.title = isSuperAdmin
      ? "Super Admin Console | Ayojon"
      : "Admin Governance Console | Ayojon";
    loadConsoleState(true);
    return subscribeToDbChanges(() => {
      loadConsoleState(false);
    });
  }, [isSuperAdmin, currentUser?.uid, loadConsoleState]);

  const handleAdminAction = async (
    action: string,
    payload: Record<string, unknown>,
    overrideActorId?: string
  ) => {
    const actorId = overrideActorId || currentUser?.uid || "";
    const res = await dispatchStateAction(action, payload, actorId);
    await loadConsoleState(false);
    return res;
  };

  const handleReviewApplication = async (applicationId: string, approve: boolean) => {
    setReviewingAppId(applicationId);
    setUserActionNotice(null);
    try {
      const customNote = (reviewNotes[applicationId] || "").trim();
      await handleAdminAction("REVIEW_ROLE_APPLICATION", {
        applicationId,
        approve,
        reviewNote:
          customNote ||
          (approve
            ? "Verified and approved by Platform Admin"
            : "Insufficient verification details; please re-apply with valid credentials."),
      });
      await loadConsoleState(true);
      setUserActionNotice({
        type: "success",
        text: approve
          ? `Application ${applicationId} approved! The user's role is now updated in Cloud Firestore.`
          : `Application ${applicationId} rejected.`,
      });
    } catch (err: any) {
      setUserActionNotice({
        type: "error",
        text: err?.message || `Failed to review application ${applicationId}.`,
      });
    } finally {
      setReviewingAppId(null);
    }
  };

  const handleSaveUserRole = async (targetUserId: string, nextRole: PlatformRole) => {
    setBusyUserId(targetUserId);
    setUserActionNotice(null);
    try {
      await handleAdminAction("UPDATE_USER_ROLE", { targetUserId, newRole: nextRole });
      await loadConsoleState(true);
      setUserActionNotice({
        type: "success",
        text: `Updated user role to ${nextRole} in Cloud Firestore.`,
      });
    } catch (err: any) {
      setUserActionNotice({
        type: "error",
        text: err?.message || "Failed to update user role.",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleSuspendUser = async (targetUserId: string, currentStatus?: string) => {
    setBusyUserId(targetUserId);
    setUserActionNotice(null);
    const nextStatus = currentStatus === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    try {
      await handleAdminAction("SUSPEND_USER", {
        targetUserId,
        status: nextStatus,
        reason: nextStatus === "SUSPENDED" ? "Suspended via Admin Console" : "Reactivated via Admin Console",
      });
      await loadConsoleState(true);
      setUserActionNotice({
        type: "success",
        text: `User account status set to ${nextStatus}.`,
      });
    } catch (err: any) {
      setUserActionNotice({
        type: "error",
        text: err?.message || "Failed to update user status.",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUserProfile = async (targetUserId: string, email: string) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm(`Remove user profile for ${email} from the database?`);
      if (!ok) return;
    }
    setBusyUserId(targetUserId);
    setUserActionNotice(null);
    try {
      await handleAdminAction("DELETE_USER_PROFILE", { targetUserId });
      await loadConsoleState(true);
      setUserActionNotice({
        type: "success",
        text: `Profile ${email} removed from Cloud Firestore.`,
      });
    } catch (err: any) {
      setUserActionNotice({
        type: "error",
        text: err?.message || "Failed to remove user profile.",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleSelectRole = (r: RoleDefinition) => {
    setSelectedRole(r);
    setRolePermissions(r.permissions || []);
    setStatusMessage(null);
  };

  const handleTogglePermission = (permCode: string) => {
    if (!selectedRole) return;
    if (rolePermissions.includes(permCode)) {
      setRolePermissions(rolePermissions.filter((p) => p !== permCode));
    } else {
      setRolePermissions([...rolePermissions, permCode]);
    }
  };

  const handleSaveRole = async () => {
    if (!selectedRole) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/v1/admin/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Actor-User-Id": currentUser?.uid || "",
        },
        body: JSON.stringify({
          roleCode: selectedRole.code,
          permissions: rolePermissions,
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setStatusMessage({ text: `Successfully saved permissions for ${selectedRole.name}!`, type: "success" });
        setRoles((prev) =>
          prev.map((r) => (r.code === selectedRole.code ? { ...r, permissions: rolePermissions } : r))
        );
        refreshRoles();
      } else {
        setStatusMessage({ text: result.error || "Failed to update role permissions", type: "error" });
      }
    } catch (e: any) {
      setStatusMessage({ text: e.message || "Network error updating permissions", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const roleApplications = dbState?.role_applications || [];
  const pendingRoleApplications = roleApplications.filter((a) => a.status === "PENDING");
  const pendingVerificationOrders = (dbState?.orders || []).filter(
    (o) => o.status === "AWAITING_VERIFICATION"
  );
  const superLedger = summarizeTicketCommissionLedger(
    dbState?.orders || [],
    dbState?.events || []
  );

  const visibleProfiles = (dbState?.profiles || []).filter((p) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (p.display_name || "").toLowerCase().includes(q) ||
      (p.email || "").toLowerCase().includes(q) ||
      (p.platform_role || "").toLowerCase().includes(q)
    );
  });

  const filteredPermissions = ALL_SYSTEM_PERMISSIONS.filter(
    (p) =>
      p.label.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const adminNavItems = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "applications", label: "Role Applications", icon: UserCheck, badge: pendingRoleApplications.length },
    { id: "users", label: "Database Users", icon: Users, badge: dbState?.profiles.length || 0 },
    { id: "operations", label: "Moderation & Payments", icon: ClipboardCheck, badge: pendingVerificationOrders.length },
    { id: "roles", label: "Permissions Matrix", icon: Key },
    { id: "audit", label: "Audit Logs", icon: Shield, badge: dbState?.audit_logs.length || 0 },
  ];

  const adminTrendPoints = [
    { label: "Users", value: dbState?.profiles.length || 0 },
    { label: "Events", value: dbState?.events.length || 0 },
    { label: "Orders", value: dbState?.orders.length || 0 },
    { label: "Tickets", value: dbState?.tickets.length || 0 },
    { label: "Audit", value: dbState?.audit_logs.length || 0 },
  ];

  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <DashboardShell
        title={isSuperAdmin ? "Super Admin Console" : "Platform Admin Console"}
        subtitle="Live Cloud Firestore governance, role approvals, payment verification, and audit trail"
        workspaceBadge={isSuperAdmin ? "Super Admin" : "Platform Admin"}
        navItems={adminNavItems}
        activeNavId={activeTab}
        onNavSelect={(id) => setActiveTab(id as ConsoleTab)}
        user={{
          name: currentUser?.displayName || currentUser?.display_name || "Admin",
          email: currentUser?.email || "",
          roleLabel: currentUser?.platform_role || "ADMIN",
        }}
        headerActions={
          <button
            type="button"
            onClick={() => loadConsoleState(true)}
            className="btn-aurora inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
          >
            <RefreshCw className="size-3.5" />
            <span>Sync DB</span>
          </button>
        }
      >
        {userActionNotice && (
          <div
            className={`mb-5 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between gap-3 ${
              userActionNotice.type === "success"
                ? "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                : "border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {userActionNotice.type === "success" ? (
                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="size-4 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span>{userActionNotice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setUserActionNotice(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* OVERVIEW TAB: 4 CLICKABLE KPIs -> GOVERNANCE COMMAND BANNER -> CHART + LIVE PENDING QUEUE */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* 4 Clickable Frosted KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className="text-left rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs transition hover:border-brand-400 dark:hover:border-brand-500/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Registered Users</span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                    <Users className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                  {dbState?.profiles.length || 0}
                </p>
                <p className="mt-1 text-[11px] font-medium text-brand-600 dark:text-brand-400">
                  Manage platform profiles →
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("applications")}
                className="text-left rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs transition hover:border-brand-400 dark:hover:border-brand-500/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Pending Role Apps</span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                    <UserCheck className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                  {pendingRoleApplications.length}
                </p>
                <p className="mt-1 text-[11px] text-brand-600 dark:text-brand-400 font-medium">
                  {pendingRoleApplications.length > 0 ? "Review applications →" : "Queue clear"}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("operations")}
                className="text-left rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs transition hover:border-brand-400 dark:hover:border-brand-500/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Pending Payments</span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                    <ClipboardCheck className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                  {pendingVerificationOrders.length}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {pendingVerificationOrders.length > 0 ? "Verify MFS proofs →" : "All payments verified"}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("operations")}
                className="text-left rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs transition hover:border-brand-400 dark:hover:border-brand-500/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Platform Commission</span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                    <Database className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatBDT(superLedger.platformCommissionMinor)}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted tabular-nums">
                  Gross: {formatBDT(superLedger.grossTicketSalesMinor)}
                </p>
              </button>
            </div>

            {/* Governance Quick Summary Banner (CornerQuarterMandalas A1 + JamdaniBorderStrip, no eyebrow pill) */}
            <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <CornerQuarterMandalas className="text-brand-600/15 dark:text-brand-400/20" />
              <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-ink">Platform Governance Overview</h2>
                  <p className="text-xs text-ink-muted">
                    Approve role upgrades, verify MFS/Card transaction proofs, and inspect live Cloud Firestore audit logs.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(pendingRoleApplications.length > 0 ? "applications" : "operations")
                    }
                    className="btn-aurora inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition"
                  >
                    <ClipboardCheck className="size-3.5" />
                    <span>Review Pending Queue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadConsoleState(true)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-4 text-xs font-semibold text-ink hover:border-brand-400 transition"
                  >
                    <RefreshCw className="size-3.5 text-brand-500" />
                    <span>Sync Live DB</span>
                  </button>
                </div>
              </div>
              <div className="relative z-10 mt-4 -mx-5 -mb-5 text-brand-600/20 dark:text-brand-400/25">
                <JamdaniBorderStrip />
              </div>
            </div>

            {/* 2-Column Sapphire Trend Chart + Live Pending Actions Queue */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-7">
                <SapphireTrendChart
                  title="Platform Activity Snapshot"
                  subtitle="Live entity distribution across Cloud Firestore collections"
                  badgeLabel={`${dbState?.audit_logs.length || 0} audit events`}
                  points={adminTrendPoints}
                />
              </div>

              <div className="xl:col-span-5 relative overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs flex flex-col justify-between space-y-4">
                <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />
                <div className="relative z-10 space-y-3 flex-1">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-ink">Live Pending Actions Queue</h3>
                      <p className="text-[11px] text-ink-muted">Role upgrades &amp; MFS proofs needing review</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("applications")}
                      className="cursor-pointer text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      All apps
                    </button>
                  </div>

                  {pendingRoleApplications.length === 0 && pendingVerificationOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                      <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                        <CheckCircle2 className="size-6" />
                      </div>
                      <p className="text-sm font-bold text-ink">All governance queues clear</p>
                      <p className="text-xs text-ink-muted max-w-xs">
                        No pending role applications or manual payment proofs waiting right now.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingRoleApplications.slice(0, 3).map((app) => (
                        <div
                          key={app.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{app.applicant_name}</p>
                            <p className="truncate text-[11px] text-ink-muted">
                              Role: {app.requested_role} · {app.organization_name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("applications")}
                            className="btn-aurora shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                          >
                            Review
                          </button>
                        </div>
                      ))}

                      {pendingVerificationOrders.slice(0, 2).map((ord) => (
                        <div
                          key={ord.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{ord.attendee_name}</p>
                            <p className="truncate font-mono text-[11px] text-ink-muted">
                              {ord.payment_reference || ord.id} · {formatBDT(ord.total_minor)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("operations")}
                            className="btn-aurora shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                          >
                            Verify
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

          {/* PENDING WORKFLOW ALERTS (shown on sub-tabs) */}
          {pendingRoleApplications.length > 0 && activeTab !== "applications" && activeTab !== "overview" && (
            <div className="mb-5 rounded-2xl border border-brand-200 dark:border-brand-500/30 bg-brand-50/80 dark:bg-brand-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <UserCheck className="size-5 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-ink">
                    {pendingRoleApplications.length} role upgrade application{pendingRoleApplications.length > 1 ? "s" : ""} waiting for Admin approval
                  </p>
                  <p className="text-xs text-ink-muted">
                    Approve or reject pending Organizer, Production / Supply Partner, Sponsor, or Check-in Staff requests.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("applications")}
                className="btn-aurora rounded-full px-4 py-2 text-xs font-bold text-white transition shrink-0 cursor-pointer"
              >
                Review &amp; Approve ({pendingRoleApplications.length})
              </button>
            </div>
          )}

          {pendingVerificationOrders.length > 0 && activeTab !== "operations" && activeTab !== "overview" && (
            <div className="mb-5 rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    {pendingVerificationOrders.length} payment proof{pendingVerificationOrders.length > 1 ? "s" : ""} awaiting verification
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300/80">
                    Open Moderation &amp; Payments to verify bKash/Nagad transaction IDs and issue QR passes.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("operations")}
                className="rounded-full bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 transition shrink-0 cursor-pointer"
              >
                Verify Payments ({pendingVerificationOrders.length})
              </button>
            </div>
          )}

          {/* TAB: ROLE APPLICATIONS APPROVAL QUEUE */}
          {activeTab === "applications" && (
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Role Upgrade &amp; Partner Applications Queue
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Every new account starts as ATTENDEE. Approving here updates the applicant's Firestore profile role and auto-provisions Organizer organizations.
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1 text-xs font-bold">
                  {pendingRoleApplications.length} Pending Review
                </span>
              </div>

              {roleApplications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-canvas-alt p-10 text-center space-y-2">
                  <CheckCircle2 className="size-8 text-emerald-600 mx-auto" />
                  <p className="text-sm font-bold text-ink">No role applications submitted yet</p>
                  <p className="text-xs text-ink-muted">
                    When attendees apply for Organizer, Production / Supply Partner, Sponsor, or Check-in Staff from their Profile page, applications will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                        <th className="py-2.5 pr-3">Applicant &amp; ID</th>
                        <th className="py-2.5 pr-3">Requested Role</th>
                        <th className="py-2.5 pr-3">Organization &amp; Justification</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Admin Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {roleApplications.map((app) => {
                        const isBusy = reviewingAppId === app.id;
                        return (
                          <tr key={app.id} className="hover:bg-canvas-alt/50">
                            <td className="py-3.5 pr-3 align-top">
                              <p className="font-bold text-ink">{app.applicant_name || "Applicant"}</p>
                              <p className="text-[11px] text-ink-muted font-mono">{app.applicant_email}</p>
                              {app.applicant_phone && (
                                <p className="text-[11px] text-ink-muted">{app.applicant_phone}</p>
                              )}
                              <p className="text-[10px] text-ink-muted font-mono mt-1">
                                App: {app.id} · UID: {app.user_id}
                              </p>
                            </td>
                            <td className="py-3.5 pr-3 align-top">
                              <span className="inline-flex rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-0.5 text-[11px] font-bold">
                                {app.requested_role}
                              </span>
                              <p className="text-[10px] text-ink-muted mt-1">
                                {new Date(app.created_at).toLocaleString()}
                              </p>
                            </td>
                            <td className="py-3.5 pr-3 align-top max-w-sm space-y-1">
                              <p className="font-semibold text-ink">{app.organization_name}</p>
                              <p className="text-[11px] text-ink-muted">{app.justification}</p>
                              {app.portfolio_or_id_ref && (
                                <p className="text-[11px] text-brand-700 font-mono">
                                  Ref: {app.portfolio_or_id_ref}
                                </p>
                              )}
                              {app.status === "PENDING" && (
                                <input
                                  type="text"
                                  value={reviewNotes[app.id] || ""}
                                  onChange={(e) =>
                                    setReviewNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                                  }
                                  placeholder="Optional approval/rejection note..."
                                  className="mt-1.5 h-8 w-full rounded-lg border border-line bg-canvas-alt px-2.5 text-[11px] text-ink focus:border-brand-600 focus:outline-none"
                                />
                              )}
                              {app.review_note && (
                                <p className="text-[11px] text-ink-muted italic">Note: {app.review_note}</p>
                              )}
                            </td>
                            <td className="py-3.5 pr-3 align-top">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  app.status === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : app.status === "REJECTED"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {app.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right align-top">
                              {app.status === "PENDING" ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleReviewApplication(app.id, true)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                  >
                                    <Check className="size-3.5" />
                                    <span>Approve Role</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleReviewApplication(app.id, false)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                                  >
                                    <Ban className="size-3.5" />
                                    <span>Reject</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-ink-muted">
                                  {app.reviewed_at ? new Date(app.reviewed_at).toLocaleDateString() : "Reviewed"}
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
            </div>
          )}

          {/* TAB: LIVE DATABASE USERS & ROLE MANAGEMENT */}
          {activeTab === "users" && (
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">Registered Platform Users</h2>
                  <p className="text-xs text-ink-muted">
                    Showing only live Cloud Firestore accounts. Update roles, suspend/activate access, or delete profiles.
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-ink-muted" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Filter by name, email, or role..."
                      className="h-9 w-full rounded-lg border border-line bg-canvas-alt pl-9 pr-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={loadingUsers}
                    onClick={() => loadConsoleState(true)}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-canvas-alt px-3 text-xs font-semibold text-ink hover:border-brand-400 disabled:opacity-50 cursor-pointer transition"
                  >
                    <RefreshCw className={`size-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
                    <span>{loadingUsers ? "Refreshing..." : "Refresh"}</span>
                  </button>
                </div>
              </div>

              {usersLoadError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>{usersLoadError}</span>
                </div>
              )}

              {loadingUsers && visibleProfiles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-canvas-alt p-8 text-center text-xs text-ink-muted">
                  Loading registered user profiles from Cloud Firestore...
                </div>
              ) : visibleProfiles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-canvas-alt p-8 text-center text-xs text-ink-muted">
                  No matching registered user profiles found in Firestore.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-ink-muted">
                        <th className="pb-3 font-semibold">User</th>
                        <th className="pb-3 font-semibold">Email &amp; UID</th>
                        <th className="pb-3 font-semibold">Current Role</th>
                        <th className="pb-3 font-semibold">Change Role</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {visibleProfiles.map((p) => {
                        const currentRole: PlatformRole = (p.platform_role || "ATTENDEE") as PlatformRole;
                        const draftRole = pendingRoleDrafts[p.id] || currentRole;
                        const isSelf = p.id === currentUser?.uid;
                        const isBusy = busyUserId === p.id;
                        const isSuspended = p.status === "SUSPENDED";
                        const assignable = ASSIGNABLE_USER_ROLES.filter(
                          (r) => isSuperAdmin || r !== "SUPER_ADMIN" || currentRole === "SUPER_ADMIN"
                        );
                        return (
                          <tr key={p.id} className="hover:bg-canvas-alt/50">
                            <td className="py-3 pr-3">
                              <div className="font-bold text-ink">{p.display_name || "User"}</div>
                              <div className="text-[11px] text-ink-muted">{p.organization_label || "—"}</div>
                            </td>
                            <td className="py-3 pr-3 font-mono">
                              <div className="text-ink">{p.email}</div>
                              <div className="text-[10px] text-ink-muted">{p.id}</div>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  currentRole === "SUPER_ADMIN"
                                    ? "bg-purple-100 text-purple-800 border border-purple-300 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30"
                                    : currentRole === "ADMIN"
                                    ? "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300"
                                    : String(currentRole).includes("ORGANIZER")
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                                    : "bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-200"
                                }`}
                              >
                                {currentRole}
                              </span>
                            </td>
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={draftRole}
                                  disabled={isBusy}
                                  onChange={(e) =>
                                    setPendingRoleDrafts((prev) => ({
                                      ...prev,
                                      [p.id]: e.target.value as PlatformRole,
                                    }))
                                  }
                                  className="h-8 rounded-lg border border-line bg-canvas-alt px-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
                                >
                                  {assignable.map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>
                                {draftRole !== currentRole && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleSaveUserRole(p.id, draftRole)}
                                    className="h-8 rounded-lg bg-brand-600 px-2.5 text-[11px] font-bold text-white hover:bg-brand-700 disabled:opacity-50 cursor-pointer"
                                  >
                                    Save
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`font-semibold ${
                                  isSuspended ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"
                                }`}
                              >
                                {isSuspended ? "SUSPENDED" : "ACTIVE"}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isSelf || isBusy}
                                  onClick={() => handleToggleSuspendUser(p.id, p.status)}
                                  title={isSelf ? "Cannot suspend signed-in admin" : isSuspended ? "Reactivate" : "Suspend"}
                                  className="rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-ink hover:bg-canvas-alt disabled:opacity-40 cursor-pointer"
                                >
                                  {isSuspended ? "Activate" : "Suspend"}
                                </button>
                                <button
                                  type="button"
                                  disabled={isSelf || isBusy}
                                  onClick={() => handleDeleteUserProfile(p.id, p.email)}
                                  title={isSelf ? "Cannot delete signed-in admin" : "Delete profile document"}
                                  className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: EVENT MODERATION, PAYMENT VERIFICATION & REPORTS */}
          {activeTab === "operations" && dbState && (
            <AdminConsole db={dbState} onAction={handleAdminAction} />
          )}

          {/* TAB: DYNAMIC ROLES & PERMISSIONS */}
          {activeTab === "roles" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                    <Database className="size-5 text-brand-600" />
                    <span>Database Roles</span>
                  </h2>
                  <span className="text-xs bg-purple-100 text-purple-800 font-semibold px-2 py-0.5 rounded-full">
                    {roles.length} roles
                  </span>
                </div>

                <div className="space-y-2">
                  {roles.map((r) => {
                    const isSelected = selectedRole?.code === r.code;
                    return (
                      <button
                        key={r.id || r.code}
                        type="button"
                        onClick={() => handleSelectRole(r)}
                        className={`w-full text-left p-4 rounded-xl border transition flex items-start justify-between gap-3 ${
                          isSelected
                            ? "border-purple-600 bg-purple-50/70 shadow-sm ring-1 ring-purple-600"
                            : "border-line bg-surface hover:bg-canvas-alt"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-ink">{r.name}</span>
                            {r.code === "SUPER_ADMIN" && (
                              <span className="text-xs bg-purple-600 text-white font-bold px-1.5 py-0.2 rounded">
                                Root
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-ink-muted line-clamp-2">{r.description}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <code className="text-[10px] bg-canvas-alt px-1.5 py-0.5 rounded text-ink-muted font-mono">
                              {r.code}
                            </code>
                            <span className="text-[11px] text-brand-600 font-semibold">
                              {r.permissions?.includes("*") ? "All (Root)" : `${r.permissions?.length || 0} permissions`}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-8">
                {selectedRole ? (
                  <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-xl font-bold text-ink">{selectedRole.name}</h2>
                          <span className="rounded-full bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-0.5">
                            {selectedRole.code}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted mt-1">{selectedRole.description}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleSaveRole}
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-btn bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition disabled:opacity-50"
                        >
                          {saving ? (
                            <RefreshCw className="size-4 animate-spin" />
                          ) : (
                            <Check className="size-4" />
                          )}
                          <span>Save Permissions</span>
                        </button>
                      </div>
                    </div>

                    {statusMessage && (
                      <div
                        className={`rounded-xl p-3 text-sm font-medium flex items-center gap-2 ${
                          statusMessage.type === "success"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-red-50 text-red-800 border border-red-200"
                        }`}
                      >
                        {statusMessage.type === "success" ? (
                          <Check className="size-4 shrink-0 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="size-4 shrink-0 text-red-600" />
                        )}
                        <span>{statusMessage.text}</span>
                      </div>
                    )}

                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-ink-muted" />
                      <input
                        type="text"
                        placeholder="Filter permissions by name, code or category..."
                        value={searchFilter}
                        onChange={(e) => setSearchFilter(e.target.value)}
                        className="h-10 w-full rounded-btn border border-line bg-canvas-alt pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                      />
                    </div>

                    <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
                      {["Events", "Attendees", "Ticketing", "Marketplace", "Sponsorship", "Administration", "Super Admin"].map(
                        (category) => {
                          const categoryPerms = filteredPermissions.filter((p) => p.category === category);
                          if (categoryPerms.length === 0) return null;

                          return (
                            <div key={category} className="space-y-3">
                              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted border-b border-line/60 pb-1">
                                {category}
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {categoryPerms.map((perm) => {
                                  const isChecked =
                                    rolePermissions.includes("*") || rolePermissions.includes(perm.code);
                                  const isRootLocked = selectedRole.code === "SUPER_ADMIN" && perm.category === "Super Admin";

                                  return (
                                    <label
                                      key={perm.code}
                                      className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition select-none ${
                                        isChecked
                                          ? "border-brand-300 bg-brand-50/50"
                                          : "border-line bg-surface hover:bg-canvas-alt"
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        disabled={isRootLocked}
                                        onChange={() => handleTogglePermission(perm.code)}
                                        className="mt-0.5 size-4 rounded text-brand-600 focus:ring-brand-600 border-line"
                                      />
                                      <div>
                                        <div className="font-semibold text-ink">{perm.label}</div>
                                        <code className="text-[10px] text-ink-muted font-mono">{perm.code}</code>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-line text-sm text-ink-muted">
                    Select a role on the left to inspect and configure permissions.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-ink">Immutable Security Audit Trail</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="pb-3 font-semibold">Timestamp</th>
                      <th className="pb-3 font-semibold">Actor</th>
                      <th className="pb-3 font-semibold">Action</th>
                      <th className="pb-3 font-semibold">Target</th>
                      <th className="pb-3 font-semibold">Metadata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {dbState?.audit_logs.map((log) => (
                      <tr key={log.id} className="hover:bg-canvas-alt/50 font-mono text-[11px]">
                        <td className="py-2.5 text-ink-muted">{new Date(log.created_at).toLocaleString()}</td>
                        <td className="py-2.5 font-bold text-ink">{log.actor_id || log.actor_name}</td>
                        <td className="py-2.5 text-brand-600 font-bold">{log.action}</td>
                        <td className="py-2.5 text-ink-muted">{log.resource_type} ({log.resource_id})</td>
                        <td className="py-2.5 text-ink-muted truncate max-w-xs">{JSON.stringify(log.metadata || {})}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SYSTEM HEALTH & INVARIANTS */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div className="text-xs font-medium text-ink-muted">Registered Profiles</div>
                  <div className="mt-2 text-2xl font-bold text-ink">{dbState?.profiles.length || 0}</div>
                  <div className="mt-1 text-xs text-emerald-600 font-medium">Live Firestore users only</div>
                </div>
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div className="text-xs font-medium text-ink-muted">Pending Role Applications</div>
                  <div className="mt-2 text-2xl font-bold text-ink">{pendingRoleApplications.length}</div>
                  <div className="mt-1 text-xs text-brand-600 font-medium">{roleApplications.length} total submitted</div>
                </div>
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div className="text-xs font-medium text-ink-muted">Published Events</div>
                  <div className="mt-2 text-2xl font-bold text-ink">{dbState?.events.length || 0}</div>
                  <div className="mt-1 text-xs text-emerald-600 font-medium">Catalog active</div>
                </div>
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div className="text-xs font-medium text-ink-muted">Partner Venues &amp; Vendors</div>
                  <div className="mt-2 text-2xl font-bold text-ink">
                    {(dbState?.venue_profiles.length || 0) + (dbState?.vendor_services.length || 0)}
                  </div>
                  <div className="mt-1 text-xs text-brand-600 font-medium">Marketplace RFQ enabled</div>
                </div>
              </div>

              {/* PLATFORM COMMISSION & ORGANIZER PAYOUT SUMMARY */}
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-ink">Platform Commission Cuts &amp; Organizer Payouts</h3>
                    <p className="text-xs text-ink-muted">
                      Attendees pay ৳0 extra fees; cuts apply exclusively to organizer ticket settlements.
                    </p>
                  </div>
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                    Total Earnings: {formatBDT(superLedger.totalPlatformEarningsMinor)}
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-line bg-canvas-alt/60 p-3.5">
                    <div className="text-[11px] font-medium text-ink-muted">Gross Ticket Sales</div>
                    <div className="mt-1 text-lg font-extrabold text-ink tabular-nums">{formatBDT(superLedger.grossTicketSalesMinor)}</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">৳0 extra fee to attendees</div>
                  </div>
                  <div className="rounded-xl border border-brand-200 dark:border-brand-500/30 bg-brand-50/70 dark:bg-brand-500/10 p-3.5">
                    <div className="text-[11px] font-medium text-brand-700 dark:text-brand-300">Platform Ticket Cuts</div>
                    <div className="mt-1 text-lg font-extrabold text-brand-700 dark:text-brand-300 tabular-nums">{formatBDT(superLedger.platformCommissionMinor)}</div>
                    <div className="text-[11px] text-ink-muted">{superLedger.paidTicketOrderCount} paid ticket orders</div>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-3.5">
                    <div className="text-[11px] font-medium text-ink-muted">Hosting Plan Revenue</div>
                    <div className="mt-1 text-lg font-extrabold text-ink tabular-nums">{formatBDT(superLedger.hostingPackageRevenueMinor)}</div>
                    <div className="text-[11px] text-ink-muted">{superLedger.paidPackageOrderCount} verified plans</div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/80 dark:bg-emerald-950/35 p-3.5">
                    <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">Organizer Net Payouts</div>
                    <div className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">{formatBDT(superLedger.organizerNetPayoutMinor)}</div>
                    <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/75">After platform cuts</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
                <h3 className="text-base font-bold text-ink mb-4 flex items-center gap-2">
                  <Shield className="size-4 text-brand-600" />
                  <span>Latest Administrative Audit Logs</span>
                </h3>
                <div className="space-y-3">
                  {dbState?.audit_logs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-canvas-alt text-xs border border-line/60">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-ink-muted">{log.actor_id || log.actor_name}</span>
                        <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                          {log.action}
                        </span>
                        <span className="text-ink-muted">{log.resource_type}: {log.resource_id}</span>
                      </div>
                      <span className="text-ink-muted font-mono">{new Date(log.created_at).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
