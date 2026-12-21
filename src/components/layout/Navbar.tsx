"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  Search,
  X,
  Sparkles,
  Ticket,
  Calendar,
  Building2,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  ChevronDown,
  LogOut,
  User,
  Users,
  Briefcase,
  Layers,
  ArrowRight,
  Compass,
  CheckCircle2,
  Radio,
  ExternalLink,
  Crown,
  QrCode,
  Wrench,
  Bell,
  Check,
  Sun,
  Moon,
  Home,
  Info,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/ui/cn";
import { useTheme } from "@/lib/theme";
import { useAuth, type UserRole } from "@/lib/firebase/auth-context";
import { usePermissions } from "@/hooks/usePermissions";
import { isSuperAdmin as checkIsSuperAdmin, normalizeUserRole } from "@/lib/permissions/rbac";
import {
  clientGetUserNotifications,
  clientMarkNotificationsRead,
  subscribeToDbChanges,
} from "@/lib/client-api";
import type { NotificationJob } from "@/lib/types";

export interface NavbarProps {
  activeHref?: string;
  signInHref?: string;
  hostHref?: string;
}

interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlight?: boolean;
}

export function Navbar({
  activeHref,
  signInHref = "/login",
  hostHref = "/organizer",
}: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = activeHref || location.pathname;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationJob[]>([]);
  const [isScrolled, setIsScrolled] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  const { currentUser, activeRole, signOutUser } = useAuth();
  const { role, isSuperAdmin, dbRoles } = usePermissions();
  const { theme, toggleTheme } = useTheme();

  const isUserSuperAdmin = useMemo(() => {
    return isSuperAdmin || role === "super_admin" || checkIsSuperAdmin(currentUser);
  }, [isSuperAdmin, role, currentUser]);

  // Track scroll position for header elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load & subscribe to in-app notifications for signed-in user
  useEffect(() => {
    if (!currentUser?.uid) {
      setNotifications([]);
      return;
    }
    let active = true;
    const refresh = () => {
      clientGetUserNotifications(currentUser.uid, currentUser.email)
        .then((list) => {
          if (active) setNotifications(list);
        })
        .catch(() => {});
    };
    refresh();
    const unsub = subscribeToDbChanges(refresh);
    const intervalId = window.setInterval(refresh, 15000);
    return () => {
      active = false;
      unsub();
      window.clearInterval(intervalId);
    };
  }, [currentUser?.uid, currentUser?.email]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read_at).length,
    [notifications]
  );

  const resolveNotifHref = (n: NotificationJob): string => {
    if (n.action_url) return n.action_url;
    switch (n.template) {
      case "TICKET_ISSUED":
        return "/wallet";
      case "PAYMENT_VERIFICATION_REQUIRED":
        return isUserSuperAdmin || role === "admin"
          ? "/admin"
          : role === "staff"
          ? "/scanner"
          : "/organizer";
      case "ROLE_APPLICATION_SUBMITTED":
        return "/admin";
      case "ROLE_APPLICATION_APPROVED":
      case "ROLE_APPLICATION_REJECTED":
        return "/profile";
      case "NEW_RFQ_RECEIVED":
      case "VENUE_BOOKING_CONFIRMED":
        return "/provider";
      case "QUOTATION_RECEIVED":
      case "SPONSOR_INQUIRY_RECEIVED":
        return "/organizer";
      case "SPONSOR_INQUIRY_REVIEWED":
        return "/sponsor";
      case "ABUSE_REPORT_SUBMITTED":
        return "/admin";
      case "RFQ_MESSAGE_RECEIVED":
        return role === "venue_owner" || role === "vendor" ? "/provider" : "/organizer";
      default:
        return "/profile";
    }
  };

  // Keyboard shortcut 'Escape' to close open menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccountMenuOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Generate dynamic navigation items based on active role
  const navItems = useMemo<NavItem[]>(() => {
    const baseItems: NavItem[] = [
      { label: "Home", href: "/", icon: Home },
      { label: "Explore Events", href: "/events", icon: Compass },
      { label: "Event Management", href: "/services", icon: Layers },
    ];

    if (!currentUser || role === "guest") {
      return [
        ...baseItems,
        { label: "AI Event Planner", href: "/ai-event-assistant", icon: Sparkles, badge: "AI" },
        { label: "About", href: "/about", icon: Info },
      ];
    }

    if (isUserSuperAdmin || role === "admin") {
      return [
        {
          label: isUserSuperAdmin ? "Super Admin Console" : "Admin Console",
          href: "/admin",
          icon: ShieldAlert,
          badge: isUserSuperAdmin ? "Root" : "Admin",
          highlight: true,
        },
        { label: "Organizer Studio", href: "/organizer", icon: Calendar },
        { label: "Ticket Scanner", href: "/scanner", icon: ScanLine },
        ...baseItems,
        { label: "AI Assistant", href: "/ai-event-assistant", icon: Sparkles },
      ];
    }

    if (role === "organizer") {
      return [
        {
          label: "Organizer Studio",
          href: "/organizer",
          icon: Calendar,
          badge: "Manage",
        },
        ...baseItems,
        { label: "AI Event Planner", href: "/ai-event-assistant", icon: Sparkles },
      ];
    }

    if (role === "staff") {
      return [
        {
          label: "Gate Check-In",
          href: "/scanner",
          icon: ScanLine,
          badge: "Active Gate",
          highlight: true,
        },
        ...baseItems,
      ];
    }

    if (role === "venue_owner" || role === "vendor") {
      return [
        {
          label: "Provider Studio",
          href: "/provider",
          icon: Building2,
          badge: "RFQs",
        },
        ...baseItems,
        { label: "Marketplace", href: "/venues" },
      ];
    }

    if (role === "sponsor") {
      return [
        {
          label: "Sponsor Hub",
          href: "/sponsor",
          icon: Briefcase,
          badge: "Bids",
        },
        ...baseItems,
      ];
    }

    // Default: Attendee
    return [
      {
        label: "My Ticket Wallet",
        href: "/wallet",
        icon: Ticket,
        badge: "Tickets",
      },
      ...baseItems,
      { label: "AI Assistant", href: "/ai-event-assistant", icon: Sparkles },
    ];
  }, [role, currentUser, isUserSuperAdmin]);

  const roleBadgeConfig = useMemo(() => {
    if (isUserSuperAdmin) {
      return {
        label: "Super Admin",
        className: "bg-purple-100 text-purple-800 border-purple-300 ring-1 ring-purple-400/40",
        icon: Crown,
      };
    }
    switch (role) {
      case "organizer":
        return { label: "Organizer", className: "bg-blue-100 text-blue-800 border-blue-200", icon: Calendar };
      case "staff":
        return { label: "Gate Staff", className: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: QrCode };
      case "venue_owner":
        return { label: "Venue Partner", className: "bg-amber-100 text-amber-800 border-amber-200", icon: Building2 };
      case "vendor":
        return { label: "Vendor", className: "bg-orange-100 text-orange-800 border-orange-200", icon: Wrench };
      case "sponsor":
        return { label: "Sponsor", className: "bg-indigo-100 text-indigo-800 border-indigo-200", icon: Briefcase };
      case "admin":
        return { label: "Admin", className: "bg-purple-100 text-purple-800 border-purple-200", icon: ShieldCheck };
      default:
        return { label: "Attendee", className: "bg-teal-100 text-teal-800 border-teal-200", icon: Ticket };
    }
  }, [role, isUserSuperAdmin]);

  const RoleBadgeIcon = roleBadgeConfig.icon;

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-200",
          isScrolled
            ? "border-b border-line/80 bg-canvas/85 backdrop-blur-xl shadow-xs"
            : "border-b border-line/50 bg-canvas/75 backdrop-blur-xl"
        )}
      >
        <div aria-hidden className="h-[2px] w-full bg-festive-ribbon" />
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* 1. BRAND LOGO (IMAGE ONLY, NO TEXT) */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Desktop / Tablet: Big Logo image only */}
            <div className="hidden sm:block">
              <Logo size="xl" variant="full" showText={false} href="/" />
            </div>
            {/* Mobile: Extra Big Logo image only */}
            <div className="block sm:hidden">
              <Logo size="lg" variant="full" showText={false} imageClassName="h-14 sm:h-16 w-auto max-h-[64px]" href="/" />
            </div>
          </div>

          {/* 2. DYNAMIC RBAC DESKTOP NAVIGATION DOCK (Ticket-Stub Active + Minimal Icon Buttons) */}
          <nav aria-label="Main dynamic navigation" className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? currentPath === "/"
                  : currentPath === item.href || currentPath.startsWith(item.href);
              const Icon = item.icon || Compass;

              if (item.highlight) {
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="relative inline-flex h-10 items-center gap-1.5 rounded-xl bg-festive-cta px-3.5 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-[1.06]"
                  >
                    <Icon className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              if (isActive) {
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    aria-current="page"
                    className="relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full border border-[#60A5FA]/35 bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] px-4 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(30,64,175,0.28)] transition-all dark:border-white/25 dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                  >
                    {/* Bangla Alpona Festive Lotus/Mandala Motif */}
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 top-1/2 size-12 -translate-y-1/2 opacity-25"
                      viewBox="0 0 48 48"
                      fill="none"
                    >
                      <circle cx="24" cy="24" r="18" stroke="#93C5FD" strokeWidth="1" strokeDasharray="2.5 3" />
                      <circle cx="24" cy="24" r="10" stroke="#FFFFFF" strokeWidth="1" />
                      <path
                        d="M24 6 C27 13, 27 17, 24 24 C21 17, 21 13, 24 6 Z M24 42 C27 35, 27 31, 24 24 C21 31, 21 35, 24 42 Z M6 24 C13 21, 17 21, 24 24 C17 27, 13 27, 6 24 Z M42 24 C35 21, 31 21, 24 24 C31 27, 35 27, 42 24 Z"
                        stroke="#FFFFFF"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M11.3 11.3 C17.5 14.5, 20.5 17.5, 24 24 C17.5 20.5, 14.5 17.5, 11.3 11.3 Z M36.7 36.7 C30.5 33.5, 27.5 30.5, 24 24 C30.5 27.5, 33.5 30.5, 36.7 36.7 Z M36.7 11.3 C33.5 17.5, 30.5 20.5, 24 24 C27.5 17.5, 30.5 14.5, 36.7 11.3 Z M11.3 36.7 C14.5 30.5, 17.5 27.5, 24 24 C20.5 30.5, 17.5 33.5, 11.3 36.7 Z"
                        stroke="#93C5FD"
                        strokeWidth="0.8"
                      />
                    </svg>
                    <Icon className="relative z-10 size-4 shrink-0" aria-hidden />
                    <span className="relative z-10">{item.label}</span>
                    <span aria-hidden="true" className="relative z-10 text-[10px] leading-none text-[#93C5FD] dark:text-white/90">
                      ✦
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-label={item.label}
                  title={item.label}
                  className="group relative flex size-10 items-center justify-center rounded-xl text-ink-muted transition-all hover:bg-surface/80 hover:text-brand-600 hover:shadow-xs"
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute top-full mt-2 whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink opacity-0 shadow-pop transition-opacity group-hover:opacity-100"
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* 3. RIGHT SECTION: FROSTED UTILITY PILL & AURORA CTA */}
          <div className="flex items-center gap-2.5">
            {/* Frosted Utility Pill: Theme Toggle + My Tickets + Notifications */}
            <div className="flex items-center gap-0.5 rounded-full border border-line/80 bg-surface/80 p-1 shadow-xs backdrop-blur-md">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                className="flex size-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-canvas-alt hover:text-ink cursor-pointer"
              >
                {theme === "dark" ? <Sun className="size-4 text-volt-400" /> : <Moon className="size-4" />}
              </button>

              <Link
                to="/wallet"
                aria-label="My Tickets"
                title="My Tickets"
                className="flex size-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-canvas-alt hover:text-brand-600"
              >
                <Ticket className="size-4" aria-hidden />
              </Link>

              {/* IN-APP NOTIFICATION BELL */}
              {currentUser && role !== "guest" && (
                <div className="relative" ref={notifMenuRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((prev) => !prev);
                      setAccountMenuOpen(false);
                    }}
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    className="relative flex size-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-canvas-alt hover:text-ink cursor-pointer"
                  >
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute right-0.5 top-0.5 flex min-w-3.5 h-3.5 items-center justify-center rounded-full bg-brand-600 px-1 text-[9px] font-extrabold text-white shadow-xs">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>

                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border border-line bg-surface shadow-pop z-50 overflow-hidden animate-in fade-in-50 zoom-in-95">
                    <div className="flex items-center justify-between border-b border-line bg-canvas-alt px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-ink">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await clientMarkNotificationsRead(
                              currentUser.uid,
                              undefined,
                              currentUser.email
                            );
                            setNotifications(updated);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline cursor-pointer"
                        >
                          <Check className="size-3" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-line/60">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center space-y-1">
                          <Bell className="size-6 text-ink-muted/60 mx-auto" />
                          <p className="text-xs font-semibold text-ink">You&apos;re all caught up</p>
                          <p className="text-[11px] text-ink-muted">
                            Alerts for tickets, payments, RFQs, and role approvals appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.slice(0, 20).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={async () => {
                              const updated = await clientMarkNotificationsRead(
                                currentUser.uid,
                                n.id,
                                currentUser.email
                              );
                              setNotifications(updated);
                              setNotifOpen(false);
                              navigate(resolveNotifHref(n));
                            }}
                            className={cn(
                              "w-full text-left px-4 py-3 transition hover:bg-canvas-alt flex items-start gap-2.5 cursor-pointer",
                              !n.read_at && "bg-brand-50/40"
                            )}
                          >
                            <span
                              className={cn(
                                "mt-1.5 size-2 rounded-full shrink-0",
                                n.read_at ? "bg-line-strong" : "bg-brand-600"
                              )}
                            />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="text-xs font-semibold text-ink leading-snug">
                                {n.subject}
                              </p>
                              <p className="text-[10px] text-ink-muted">
                                {new Date(n.created_at).toLocaleString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
                </div>
              )}
            </div>

            {/* AUTH & RBAC USER ACCOUNT MENU */}
            {currentUser && role !== "guest" ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-btn border border-line bg-surface p-1.5 pr-2.5 hover:bg-canvas-alt transition shadow-xs"
                  aria-expanded={accountMenuOpen}
                  aria-label="User navigation and role switcher"
                >
                  {currentUser.photoURL || currentUser.avatar_url ? (
                    <img
                      src={(currentUser.photoURL || currentUser.avatar_url)!}
                      alt={currentUser.displayName || "User"}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="size-7 rounded-full object-cover shadow-xs border border-line"
                    />
                  ) : null}
                  <div
                    className={cn(
                      "size-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-xs",
                      currentUser.photoURL || currentUser.avatar_url ? "hidden" : "flex"
                    )}
                  >
                    {currentUser.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : "US"}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-ink leading-tight line-clamp-1">
                      {currentUser.displayName || currentUser.display_name || "User"}
                    </span>
                    <span className="text-[10px] text-ink-muted leading-none inline-flex items-center gap-1">
                      <RoleBadgeIcon className="size-3 shrink-0" /> {roleBadgeConfig.label}
                    </span>
                  </div>
                  <ChevronDown className="size-3.5 text-ink-muted" />
                </button>

                {/* ACCOUNT & PERSONA POPUP DROPDOWN */}
                {accountMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-pop z-50 animate-in fade-in-50 zoom-in-95">
                    {/* User Profile Header */}
                    <div className="p-3 border-b border-line/60 bg-canvas-alt/50 rounded-xl mb-2">
                      <div className="flex items-center gap-2.5">
                        {currentUser.photoURL || currentUser.avatar_url ? (
                          <img
                            src={(currentUser.photoURL || currentUser.avatar_url)!}
                            alt={currentUser.displayName || "User"}
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="size-9 rounded-full object-cover shrink-0 border border-line shadow-2xs"
                          />
                        ) : (
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-xs">
                            {currentUser.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : "US"}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-ink truncate">{currentUser.displayName}</span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold shrink-0",
                                roleBadgeConfig.className
                              )}
                            >
                              <RoleBadgeIcon className="size-2.5 shrink-0" /> {roleBadgeConfig.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted truncate mt-0.5">{currentUser.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Role Quick Links */}
                    <div className="space-y-0.5 mb-2">
                      <Link
                        to="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                      >
                        <User className="size-3.5 text-brand-600" />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        to="/wallet"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                      >
                        <Ticket className="size-3.5 text-teal-600" />
                        <span>My Ticket Wallet</span>
                      </Link>

                      {(isUserSuperAdmin || role === "admin") && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition"
                        >
                          <ShieldAlert className="size-3.5 text-purple-600" />
                          <span>{isUserSuperAdmin ? "Super Admin Console" : "Admin Console"}</span>
                        </Link>
                      )}

                      {(role === "organizer" || isUserSuperAdmin) && (
                        <Link
                          to="/organizer"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                        >
                          <Calendar className="size-3.5 text-blue-600" />
                          <span>Organizer Studio</span>
                        </Link>
                      )}

                      {(role === "staff" || isUserSuperAdmin) && (
                        <Link
                          to="/scanner"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                        >
                          <ScanLine className="size-3.5 text-emerald-600" />
                          <span>Gate Check-in Scanner</span>
                        </Link>
                      )}

                      {(role === "venue_owner" || role === "vendor" || isUserSuperAdmin) && (
                        <Link
                          to="/provider"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                        >
                          <Building2 className="size-3.5 text-amber-600" />
                          <span>Provider Studio</span>
                        </Link>
                      )}

                      {(role === "sponsor" || isUserSuperAdmin) && (
                        <Link
                          to="/sponsor"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition"
                        >
                          <Briefcase className="size-3.5 text-violet-600" />
                          <span>Sponsor Hub</span>
                        </Link>
                      )}
                    </div>

                    {/* Sign Out */}
                    <div className="border-t border-line/60 pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await signOutUser();
                          setAccountMenuOpen(false);
                          navigate("/");
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 transition"
                      >
                        <LogOut className="size-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={signInHref}
                  className="rounded-full px-3 py-2 text-xs font-semibold text-ink-muted transition hover:text-ink"
                >
                  Sign in
                </Link>
                <Link
                  to="/events"
                  className="relative inline-flex h-9 items-center justify-center overflow-hidden rounded-full bg-[#09090B] px-4 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(30,64,175,0.28)] transition hover:brightness-110 dark:bg-festive-cta"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(96,165,250,0.7)_0%,rgba(59,130,246,0.25)_50%,transparent_75%)]"
                  />
                  <span className="relative z-10">Get tickets</span>
                </Link>
              </div>
            )}

            {/* MOBILE HAMBURGER TOGGLE */}
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-btn hover:bg-canvas-alt lg:hidden text-ink"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* 4. FULLSCREEN MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-canvas/98 backdrop-blur-xl lg:hidden animate-in slide-in-from-right duration-300 ease-out">
          {/* Mobile Drawer Header */}
          <div className="flex h-20 items-center justify-between border-b border-line px-4 sm:px-6">
            <Logo size="lg" variant="full" showText={false} imageClassName="h-14 w-auto max-h-[58px]" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="flex size-10 items-center justify-center rounded-btn hover:bg-canvas-alt text-ink transition-transform duration-200 active:scale-90"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Mobile Drawer Body */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 sm:px-6">
            {/* User Profile Card (if signed in) */}
            {currentUser && role !== "guest" && (
              <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {currentUser.photoURL || currentUser.avatar_url ? (
                      <img
                        src={(currentUser.photoURL || currentUser.avatar_url)!}
                        alt={currentUser.displayName || "User"}
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="size-9 rounded-full object-cover shrink-0 border border-line shadow-2xs"
                      />
                    ) : null}
                    <div
                      className={cn(
                        "size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-xs",
                        currentUser.photoURL || currentUser.avatar_url ? "hidden" : "flex"
                      )}
                    >
                      {currentUser.displayName ? currentUser.displayName.slice(0, 2).toUpperCase() : "US"}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-ink truncate">{currentUser.displayName || currentUser.display_name || "User"}</h4>
                      <p className="text-xs text-ink-muted truncate">{currentUser.email}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
                      roleBadgeConfig.className
                    )}
                  >
                    <RoleBadgeIcon className="size-3 shrink-0" /> {roleBadgeConfig.label}
                  </span>
                </div>
                <div className="border-t border-line/60 pt-2 flex items-center gap-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas-alt py-2 text-xs font-semibold text-ink hover:bg-surface transition"
                  >
                    <User className="size-3.5 text-brand-600" />
                    <span>My Profile & Settings</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Dynamic Navigation Links */}
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider px-2">Navigation</span>
              {navItems.map((item) => {
                const isActive = currentPath === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition",
                      item.highlight
                        ? "bg-purple-600 text-white font-bold"
                        : isActive
                        ? "bg-brand-50 text-brand-700 font-bold border border-brand-200"
                        : "text-ink hover:bg-canvas-alt"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {Icon && <Icon className="size-4 shrink-0 opacity-80" />}
                      <span>{item.label}</span>
                    </div>
                    {item.badge && !item.highlight && (
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Auth Actions */}
            <div className="pt-2">
              {currentUser && role !== "guest" ? (
                <button
                  type="button"
                  onClick={async () => {
                    await signOutUser();
                    setMobileMenuOpen(false);
                    navigate("/");
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-btn border border-line bg-surface py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="size-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to={signInHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-btn border border-line bg-surface py-3 text-sm font-semibold text-ink hover:bg-canvas-alt"
                  >
                    Sign In
                  </Link>
                  <Link
                    to={hostHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-btn bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 shadow-sm"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;

