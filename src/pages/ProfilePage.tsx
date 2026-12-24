"use client";

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/firebase/auth-context";
import { usePermissions } from "@/hooks/usePermissions";
import { dispatchStateAction, clientGetRoleApplications, fetchDatabaseState } from "@/lib/client-api";
import type { ReceivingAccount, RoleApplication, RoleApplicationTarget } from "@/lib/types";
import { ReceivingAccountCard } from "@/components/payments/ReceivingAccountCard";
import {
  AlponaRosette,
  CornerQuarterMandalas,
  DiagonalCornerBlooms,
  JamdaniBorderStrip,
} from "@/components/ui/AlponaPattern";
import {
  User,
  Mail,
  Building,
  Sparkles,
  Check,
  CheckCircle2,
  AlertCircle,
  Save,
  Ticket,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  Camera,
  RefreshCw,
  ArrowRight,
  Briefcase,
  ChevronDown,
  Wallet,
  ScanLine,
} from "lucide-react";
import { cn } from "@/lib/ui/cn";

const CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Online",
];

const INTEREST_TAGS = [
  "Technology",
  "AI & Workshops",
  "Startups",
  "Music & Concerts",
  "Business & Networking",
  "Conferences & Summits",
  "Art & Culture",
  "University Clubs",
  "Design & Creative",
  "Sports & Gaming",
];

type ProfileTab = "personal" | "payouts" | "roles";

export function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, updateUserProfile, signOutUser } = useAuth();
  const { role, isSuperAdmin } = usePermissions();

  const [activeTab, setActiveTab] = useState<ProfileTab>("personal");
  const [photoEditorOpen, setPhotoEditorOpen] = useState(false);

  // Form state
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [preferredCity, setPreferredCity] = useState("Dhaka");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [interests, setInterests] = useState<string[]>([]);

  // Role application state
  const [roleApps, setRoleApps] = useState<RoleApplication[]>([]);
  const [applyTargetRole, setApplyTargetRole] = useState<RoleApplicationTarget>("ORGANIZER_OWNER");
  const [applyOrgName, setApplyOrgName] = useState("");
  const [applyJustification, setApplyJustification] = useState("");
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [applyMessage, setApplyMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [receivingAccount, setReceivingAccount] = useState<ReceivingAccount | null>(null);
  const [primaryOrgId, setPrimaryOrgId] = useState<string | undefined>(undefined);

  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Profile & Role Settings | Ayojon";
  }, []);

  // Sync state when currentUser is loaded
  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || currentUser.display_name || "");
      setPhone(currentUser.phone || "");
      setOrganization(currentUser.organization_label || "");
      setPreferredCity(currentUser.preferred_city || "Dhaka");
      setAvatarUrl(currentUser.photoURL || currentUser.avatar_url || "");
      setInterests(currentUser.interests || ["Technology", "Startups"]);
      setApplyOrgName(currentUser.organization_label || "");
      clientGetRoleApplications()
        .then((apps) => {
          setRoleApps(apps.filter((a) => a.user_id === currentUser.uid));
        })
        .catch(() => {});
      fetchDatabaseState()
        .then((db) => {
          const ownOrg = db.organizations.find((o) => o.owner_id === currentUser.uid);
          const prof = db.profiles.find((p) => p.id === currentUser.uid);
          setPrimaryOrgId(ownOrg?.id);
          setReceivingAccount(ownOrg?.payout_settings || prof?.receiving_account || null);
        })
        .catch(() => {});
    }
  }, [currentUser]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSaving(true);
    setErrorMessage(null);
    setSaveSuccess(false);

    try {
      await updateUserProfile({
        display_name: displayName.trim() || currentUser.email?.split("@")[0] || "User",
        phone: phone.trim(),
        organization_label: organization.trim(),
        preferred_city: preferredCity,
        avatar_url: avatarUrl.trim() || undefined,
        interests,
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyForRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setApplySubmitting(true);
    setApplyMessage(null);
    try {
      const res = (await dispatchStateAction(
        "SUBMIT_ROLE_APPLICATION",
        {
          userId: currentUser.uid,
          applicantName: displayName || currentUser.displayName || currentUser.email,
          applicantEmail: currentUser.email,
          applicantPhone: phone,
          requestedRole: applyTargetRole,
          organizationName: applyOrgName,
          justification: applyJustification,
        },
        currentUser.uid
      )) as { result?: RoleApplication };
      if (res?.result) {
        setRoleApps((prev) => [res.result!, ...prev]);
      }
      setApplyJustification("");
      setApplyMessage({
        type: "success",
        text: "Application submitted! Platform Admins have been notified to verify and approve your requested position.",
      });
    } catch (err: any) {
      setApplyMessage({
        type: "error",
        text: err?.message || "Could not submit role application.",
      });
    } finally {
      setApplySubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    navigate("/");
  };

  const roleLabelMap: Record<string, { label: string; badge: string }> = {
    super_admin: { label: "Super Administrator", badge: "Platform SuperAdmin" },
    admin: { label: "Administrator", badge: "Administrator" },
    organizer: { label: "Event Organizer", badge: "Organizer" },
    staff: { label: "Check-in Staff", badge: "Gate Staff" },
    venue_owner: { label: "Supply Partner", badge: "Supply Partner" },
    vendor: { label: "Production Partner", badge: "Production Partner" },
    sponsor: { label: "Corporate Sponsor", badge: "Sponsor Partner" },
    attendee: { label: "Event Attendee", badge: "Attendee" },
  };

  const currentRoleInfo = roleLabelMap[role] || roleLabelMap.attendee;

  const navTabs: Array<{
    id: ProfileTab;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    { id: "personal", label: "Personal Info", mobileLabel: "Profile", icon: <User className="size-3.5" /> },
    { id: "payouts", label: "Payouts", mobileLabel: "Payouts", icon: <Wallet className="size-3.5" /> },
    {
      id: "roles",
      label: "Role Upgrades",
      mobileLabel: "Roles",
      icon: <ShieldCheck className="size-3.5" />,
      count: roleApps.length > 0 ? roleApps.length : undefined,
    },
  ];

  return (
    <ProtectedRoute
      allowedRoles={[
        "attendee",
        "organizer",
        "staff",
        "sponsor",
        "venue_owner",
        "vendor",
        "admin",
        "super_admin",
      ]}
    >
      <div className="min-h-screen flex flex-col bg-transparent text-ink">
        <Navbar activeHref="/profile" />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* 1. UNIFIED PROFILE HERO (CornerQuarterMandalas A1 + JamdaniBorderStrip, no eyebrow pill) */}
          <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-6 sm:p-7 shadow-card">
            <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Avatar with Sapphire Gradient Fallback */}
              <div className="relative shrink-0 self-center sm:self-auto">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName || "User"}
                    referrerPolicy="no-referrer"
                    crossOrigin="anonymous"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="size-20 sm:size-22 rounded-2xl object-cover border border-line shadow-sm"
                  />
                ) : null}
                <div
                  className={cn(
                    "size-20 sm:size-22 items-center justify-center rounded-2xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] text-2xl font-extrabold text-white shadow-sm",
                    avatarUrl ? "hidden" : "flex"
                  )}
                >
                  {displayName ? displayName.slice(0, 2).toUpperCase() : "US"}
                </div>
                <div className="absolute -bottom-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-brand-600 text-white shadow-xs ring-2 ring-surface dark:ring-[#111318]">
                  <ShieldCheck className="size-3.5" />
                </div>
              </div>

              {/* Identity & Quick Links */}
              <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                    {displayName || "User Profile"}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 px-3 py-0.5 text-xs font-bold text-brand-700 dark:text-brand-300">
                    {currentRoleInfo.badge}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs sm:text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-brand-500 shrink-0" />
                    <span className="truncate">{currentUser?.email}</span>
                  </span>
                  {organization && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building className="size-3.5 text-brand-500 shrink-0" />
                      <span>{organization}</span>
                    </span>
                  )}
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Link
                    to="/wallet"
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-alt/70 dark:bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
                  >
                    <Ticket className="size-3.5 text-brand-500" />
                    <span>My Ticket Wallet</span>
                  </Link>

                  {(role === "organizer" || role === "admin" || isSuperAdmin) && (
                    <Link
                      to="/organizer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-alt/70 dark:bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
                    >
                      <Calendar className="size-3.5 text-brand-500" />
                      <span>Organizer Studio</span>
                    </Link>
                  )}

                  {(role === "staff" || role === "organizer" || role === "admin" || isSuperAdmin) && (
                    <Link
                      to="/scanner"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-alt/70 dark:bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-brand-400 transition"
                    >
                      <ScanLine className="size-3.5 text-brand-500" />
                      <span>Gate Scanner</span>
                    </Link>
                  )}

                  {isSuperAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:text-brand-300 hover:border-brand-400 transition"
                    >
                      <ShieldAlert className="size-3.5" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition"
                  >
                    <LogOut className="size-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-5 -mx-6 -mb-6 sm:-mx-7 sm:-mb-7 text-brand-600/25 dark:text-brand-400/30">
              <JamdaniBorderStrip />
            </div>
          </div>

          {/* 2. 3-TAB ALPONA PILL SWITCHER (Zero-overflow grid on 390px) */}
          <nav
            aria-label="Profile sections"
            className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto items-center gap-1 rounded-2xl sm:rounded-full border border-line bg-surface/90 dark:bg-[#18181B]/90 p-1 shadow-xs backdrop-blur-md"
          >
            {navTabs.map((it) => {
              const active = activeTab === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setActiveTab(it.id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-w-0 justify-center shrink-0 cursor-pointer items-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-full px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold transition-all ${
                    active
                      ? "btn-aurora text-white shadow-sm"
                      : "text-ink-muted hover:bg-canvas-alt hover:text-ink"
                  }`}
                >
                  {active ? <AlponaRosette className="size-3.5 shrink-0 opacity-90" /> : it.icon}
                  <span className="sm:hidden truncate">{it.mobileLabel}</span>
                  <span className="hidden sm:inline">{it.label}</span>
                  {typeof it.count === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0 ${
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

          {/* SUCCESS & ERROR NOTIFICATIONS */}
          {saveSuccess && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300 shadow-xs">
              <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Profile updated successfully! Changes are synchronized with Cloud Firestore.</span>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 shadow-xs">
              <AlertCircle className="size-5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ========================================================
              TAB 1: PERSONAL INFO
             ======================================================== */}
          {activeTab === "personal" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-6 sm:p-7 shadow-card">
                <div className="border-b border-line pb-4 mb-5">
                  <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                    <User className="size-5 text-brand-500" />
                    <span>Personal Information</span>
                  </h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Update your display name, city, and discovery interests.
                  </p>
                </div>

                <form onSubmit={handleSave} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                        Full Name / Display Name
                      </label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Sameul Hasan"
                        required
                        className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                        Account Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={currentUser?.email || ""}
                          disabled
                          className="h-11 w-full rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-3.5 pr-24 text-sm text-ink-muted cursor-not-allowed"
                        />
                        <span className="absolute right-2.5 top-2.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/30">
                          Verified
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+880 1700 000000"
                        className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                        Preferred City
                      </label>
                      <select
                        value={preferredCity}
                        onChange={(e) => setPreferredCity(e.target.value)}
                        className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none transition"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                      Organization, University, or Company
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g. DIU, BUET, NSU, Dhaka Tech Club"
                      className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none transition"
                    />
                  </div>

                  {/* Collapsible Photo URL & Presets */}
                  <div className="rounded-2xl border border-line bg-canvas-alt/50 dark:bg-white/[0.02] p-3.5">
                    <button
                      type="button"
                      onClick={() => setPhotoEditorOpen((v) => !v)}
                      aria-expanded={photoEditorOpen}
                      className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Camera className="size-3.5" />
                        <span>Change photo URL / presets</span>
                      </span>
                      <ChevronDown className={`size-3.5 transition-transform ${photoEditorOpen ? "rotate-180" : ""}`} />
                    </button>

                    {photoEditorOpen && (
                      <div className="mt-3 space-y-3 border-t border-line pt-3">
                        <input
                          type="url"
                          value={avatarUrl}
                          onChange={(e) => setAvatarUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/... or Google photo URL"
                          className="h-10 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-ink-muted">Quick presets:</span>
                          {[
                            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80",
                            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80",
                            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80",
                            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80",
                          ].map((preset, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setAvatarUrl(preset)}
                              className={cn(
                                "size-8 rounded-full overflow-hidden border-2 transition hover:scale-110 cursor-pointer",
                                avatarUrl === preset ? "border-brand-500 ring-2 ring-brand-500/30" : "border-line"
                              )}
                              title={`Select avatar preset ${idx + 1}`}
                            >
                              <img src={preset} alt={`Preset ${idx + 1}`} className="size-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Event Interests */}
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                      Event Interests & Topics
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_TAGS.map((tag) => {
                        const selected = interests.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleInterest(tag)}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                              selected
                                ? "bg-brand-600 text-white shadow-xs"
                                : "border border-line bg-canvas-alt/60 dark:bg-white/[0.03] text-ink-muted hover:border-brand-300 hover:text-ink"
                            )}
                          >
                            {selected ? (
                              <>
                                <Check className="size-3" />
                                <span>{tag}</span>
                              </>
                            ) : (
                              <span>+ {tag}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-line flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="btn-aurora inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-7 text-sm font-semibold text-white disabled:opacity-50 transition"
                    >
                      {isSaving ? (
                        <>
                          <RefreshCw className="size-4 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="size-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Sidebar: Account & Role Security (DiagonalCornerBlooms A3) */}
              <div className="space-y-5">
                <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-6 shadow-card space-y-4">
                  <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />
                  <div className="relative z-10 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                      <ShieldCheck className="size-4 text-emerald-500" />
                      <span>Account &amp; Role Security</span>
                    </h3>

                    <div className="rounded-2xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-4 space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Status:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">Active &amp; Verified</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Role:</span>
                        <span className="font-bold text-ink">{currentRoleInfo.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-muted">User ID:</span>
                        <span className="font-mono text-[10px] text-ink-muted truncate max-w-[140px]">
                          {currentUser?.uid}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-ink-muted leading-relaxed">
                      Want to host events, join as a Production Partner, or scan gates? Apply under{" "}
                      <button
                        type="button"
                        onClick={() => setActiveTab("roles")}
                        className="cursor-pointer font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Role Upgrades →
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 2: PAYOUTS
             ======================================================== */}
          {activeTab === "payouts" && currentUser?.uid && (
            <div className="max-w-3xl">
              <ReceivingAccountCard
                userId={currentUser.uid}
                organizationId={primaryOrgId}
                initialAccount={receivingAccount}
                onSaved={(acc) => setReceivingAccount(acc)}
                title="Receiving & Payout Account"
                description="Attendees, Organizers, Production Partners, Sponsors & Staff can configure their receiving bKash, Nagad, Rocket, or Bank account here."
              />
            </div>
          )}

          {/* ========================================================
              TAB 3: ROLE UPGRADES (Managed Event Firm Aligned)
             ======================================================== */}
          {activeTab === "roles" && (
            <div className="rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-6 sm:p-8 shadow-card space-y-6">
              <div className="border-b border-line pb-4">
                <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                  <ShieldCheck className="size-5 text-brand-500" />
                  <span>Apply for Organizer or Partner Position</span>
                </h2>
                <p className="text-xs text-ink-muted mt-1">
                  Submit an application below and a Platform Admin will verify your organization or production credentials.
                </p>
              </div>

              {applyMessage && (
                <div
                  className={cn(
                    "rounded-2xl border p-3.5 text-xs font-medium flex items-center gap-2",
                    applyMessage.type === "success"
                      ? "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                      : "border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                  )}
                >
                  {applyMessage.type === "success" ? (
                    <CheckCircle2 className="size-4 shrink-0" />
                  ) : (
                    <AlertCircle className="size-4 shrink-0" />
                  )}
                  <span>{applyMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleApplyForRole} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                    Select Position to Apply For
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {[
                      {
                        id: "ORGANIZER_OWNER" as RoleApplicationTarget,
                        label: "Organizer",
                        icon: Calendar,
                        desc: "Host events & sell tickets",
                      },
                      {
                        id: "VENDOR" as RoleApplicationTarget,
                        label: "Production / Supply Partner",
                        icon: Briefcase,
                        desc: "AV, decor, stage & venue ops",
                      },
                      {
                        id: "CHECKIN_STAFF" as RoleApplicationTarget,
                        label: "Gate Staff",
                        icon: ScanLine,
                        desc: "QR gate check-in",
                      },
                      {
                        id: "SPONSOR" as RoleApplicationTarget,
                        label: "Sponsor",
                        icon: Sparkles,
                        desc: "Brand placement",
                      },
                    ].map((r) => {
                      const Icon = r.icon;
                      const isSelected = applyTargetRole === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setApplyTargetRole(r.id)}
                          className={cn(
                            "text-left p-3.5 rounded-2xl border transition flex items-center gap-3 cursor-pointer",
                            isSelected
                              ? "border-brand-500 bg-brand-50/70 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/30"
                              : "border-line bg-canvas-alt/60 dark:bg-white/[0.03] text-ink hover:border-brand-300"
                          )}
                        >
                          <div
                            className={cn(
                              "size-9 rounded-xl flex items-center justify-center border shrink-0",
                              isSelected
                                ? "bg-brand-600 text-white border-brand-600"
                                : "bg-surface dark:bg-white/[0.05] text-ink-muted border-line"
                            )}
                          >
                            <Icon className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight">{r.label}</div>
                            <div className="text-[11px] text-ink-muted truncate">{r.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                    Organization / Brand / Team Name
                  </label>
                  <input
                    type="text"
                    required
                    value={applyOrgName}
                    onChange={(e) => setApplyOrgName(e.target.value)}
                    placeholder="e.g. Dhaka Tech Events"
                    className="h-11 w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] px-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                    Verification Details &amp; Justification
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={applyJustification}
                    onChange={(e) => setApplyJustification(e.target.value)}
                    placeholder="Describe your organization, past events, or production/AV credentials for Admin verification..."
                    className="w-full rounded-xl border border-line bg-surface dark:bg-[#09090B] p-3.5 text-sm text-ink focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={applySubmitting}
                    className="btn-aurora inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 text-xs sm:text-sm font-semibold text-white disabled:opacity-50 transition"
                  >
                    <span>
                      {applySubmitting ? "Submitting..." : "Submit Application for Verification"}
                    </span>
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </form>

              {roleApps.length > 0 && (
                <div className="pt-5 border-t border-line space-y-2.5">
                  <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
                    Your Role Applications
                  </h3>
                  {roleApps.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-ink">
                          {app.requested_role} — {app.organization_name}
                        </p>
                        <p className="text-[11px] text-ink-muted line-clamp-1">{app.justification}</p>
                        {app.review_note && (
                          <p className="text-[11px] text-ink mt-0.5">Admin Note: {app.review_note}</p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 self-start sm:self-center",
                          app.status === "APPROVED"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : app.status === "REJECTED"
                            ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        )}
                      >
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <PublicFooter />
      </div>
    </ProtectedRoute>
  );
}

export default ProfilePage;
