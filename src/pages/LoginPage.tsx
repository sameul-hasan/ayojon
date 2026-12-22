import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Ticket,
  Eye,
  EyeOff,
  QrCode,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/lib/firebase/auth-context";
import { syncSsoCookieFromUser } from "@/lib/firebase/sso-client";
import {
  buildCanonicalPlatformUrl,
  extractTenantHostname,
  isLocalDevHost,
  isPreviewTunnelHost,
  isTrustedReturnUrl,
} from "@/lib/domain-routing";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Logo } from "@/components/layout/Logo";
import { AlponaRosette, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawReturnUrl = searchParams.get("returnUrl");
  const returnUrl = rawReturnUrl && isTrustedReturnUrl(rawReturnUrl) ? rawReturnUrl : null;
  const isGoogleSsoBounce = searchParams.get("ssoGoogle") === "1";

  const isOnTenantSubdomain =
    typeof window !== "undefined" &&
    extractTenantHostname(window.location.hostname, window.location.search) !== null;
  const isProdTenantSubdomain =
    typeof window !== "undefined" &&
    extractTenantHostname(window.location.hostname) !== null &&
    !isLocalDevHost(window.location.hostname);

  const getRoleDestination = (roleStr?: string) => {
    if (isOnTenantSubdomain) return "/";
    switch (roleStr?.toLowerCase()) {
      case "organizer":
        return "/organizer";
      case "staff":
        return "/scanner";
      case "venue_owner":
      case "vendor":
        return "/provider";
      case "sponsor":
        return "/sponsor";
      case "admin":
      case "super_admin":
        return "/admin";
      default:
        return "/wallet";
    }
  };

  const {
    signInWithEmail,
    signInWithGoogle,
    signUpWithEmail,
    signInLocalDev,
    currentUser,
    firebaseUser,
    loading: authLoading,
  } = useAuth();

  const canUseTestLogin =
    typeof window !== "undefined" &&
    (isLocalDevHost(window.location.hostname) || isPreviewTunnelHost(window.location.hostname));

  const LOCAL_DEV_ACCOUNTS: Array<{
    label: string;
    hint: string;
    uid: string;
    email: string;
    displayName: string;
    role: "attendee" | "organizer" | "staff" | "super_admin";
  }> = [
    {
      label: "Attendee",
      hint: "Wallet & QR Passes",
      uid: "usr-attendee-rafiq",
      email: "rafiq@aayojon.local",
      displayName: "Rafiqul Islam",
      role: "attendee",
    },
    {
      label: "Organizer",
      hint: "Event Studio",
      uid: "usr-org-dhaka",
      email: "organizer@aayojon.local",
      displayName: "Dhaka Tech Collective",
      role: "organizer",
    },
    {
      label: "Gate Staff",
      hint: "QR Gate Scanner",
      uid: "usr-staff-gate",
      email: "staff@aayojon.local",
      displayName: "Gate Check-in Staff",
      role: "staff",
    },
    {
      label: "Admin",
      hint: "Super Console",
      uid: "usr-admin-super",
      email: "admin@aayojon.local",
      displayName: "Ayojon Admin",
      role: "super_admin",
    },
  ];

  const handleLocalDevLogin = async (account: (typeof LOCAL_DEV_ACCOUNTS)[number]) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInLocalDev({
        uid: account.uid,
        email: account.email,
        displayName: account.displayName,
        role: account.role,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || "Local dev sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // If already logged in, sync cross-subdomain cookie (if returning to a subdomain) and redirect
  React.useEffect(() => {
    if (authLoading || !currentUser) return;
    let cancelled = false;
    (async () => {
      if (returnUrl && (returnUrl.startsWith("http://") || returnUrl.startsWith("https://"))) {
        if (firebaseUser) {
          await syncSsoCookieFromUser(firebaseUser, { force: true }).catch(() => false);
        }
        if (!cancelled) {
          window.location.replace(returnUrl);
        }
        return;
      }
      if (!cancelled) {
        navigate(returnUrl || getRoleDestination(currentUser.role));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, currentUser, firebaseUser, navigate, returnUrl]);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    if (isProdTenantSubdomain) {
      const origin = window.location.origin;
      const backTarget = returnUrl
        ? returnUrl.startsWith("http")
          ? returnUrl
          : `${origin}${returnUrl}`
        : `${origin}/`;
      window.location.href = buildCanonicalPlatformUrl(
        `/login?ssoGoogle=1&returnUrl=${encodeURIComponent(backTarget)}`
      );
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle();
      // Navigation handled by currentUser useEffect using the resolved user role or returnUrl
    } catch (err: any) {
      if (err?.code === "auth/unauthorized-domain" || String(err?.message || "").includes("unauthorized-domain")) {
        setErrorMsg(
          "Google Sign-In is disabled on temporary preview URLs. Use Testing Quick Sign-In below to preview any role."
        );
      } else if (err?.code !== "auth/popup-closed-by-user") {
        setErrorMsg(err?.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        await signInWithEmail(email, password);
        // Navigation handled by currentUser useEffect using the resolved user role
      } else {
        await signUpWithEmail(email, password, name, "attendee");
        navigate(returnUrl || "/wallet");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Authentication failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ink">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT ENGAGING BRAND SHOWCASE (Desktop only, Light & Dark Adaptive Sapphire + Live Visual) */}
          <div className="hidden lg:flex lg:col-span-6 rounded-[20px] border border-line bg-gradient-to-br from-surface/95 via-surface/90 to-[#EFF6FF]/95 text-ink dark:border-[#60A5FA]/30 dark:from-[#09090B]/95 dark:via-[#0F172A]/95 dark:to-[#1E3A8A]/90 dark:text-white flex-col justify-between shadow-card relative overflow-hidden">
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
            <DiagonalCornerBlooms className="text-[#1E40AF]/20 dark:text-[#93C5FD]/34" />

            <div className="relative z-10 flex flex-1 flex-col justify-between p-8 space-y-5">
              {/* Live Event Stage Visual */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line/80 shadow-card dark:border-white/15">
                <img
                  src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85"
                  alt="Live concert and festival crowd in Bangladesh"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-[#09090B]/20 to-transparent" />
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                  <span className="size-2 rounded-full bg-[#60A5FA]" aria-hidden />
                  <span>Instant QR Wallet · bKash &amp; Nagad</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-ink dark:text-white text-balance">
                  {mode === "signin"
                    ? "Your next unforgettable event starts here."
                    : "One account for every live experience in Bangladesh."}
                </h1>
                <p className="max-w-[54ch] text-xs sm:text-sm text-ink-muted dark:text-[#A1A1AA] leading-relaxed text-pretty">
                  Discover concerts, tech summits, and campus fests across Bangladesh — or manage ticketing and full-service productions from one account.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    icon: QrCode,
                    title: "Cryptographic QR Ticket Wallet",
                    desc: "Instant digital passes with offline gate verification.",
                  },
                  {
                    icon: CheckCircle2,
                    title: "Verified bKash, Nagad & Card Checkout",
                    desc: "Protected payment proof before ticket minting.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Organizer & Managed Production Access",
                    desc: "Upgrade in Profile to host events or submit live RFQs.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-card border border-line/80 bg-surface/85 dark:border-white/10 dark:bg-white/6 p-3 backdrop-blur-xs"
                    >
                      <div className="size-8 rounded-[10px] bg-brand-50 border border-brand-200/80 dark:bg-brand-600/20 dark:border-brand-500/30 flex items-center justify-center shrink-0">
                        <Icon className="size-4 text-brand-600 dark:text-[#60A5FA]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-ink dark:text-white">{item.title}</p>
                        <p className="text-[11px] text-ink-muted dark:text-[#A1A1AA] leading-relaxed mt-0.5 text-pretty">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
          </div>

          {/* RIGHT AUTHENTICATION CARD */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none bg-surface/95 border border-line rounded-[20px] p-6 sm:p-8 shadow-card backdrop-blur-md flex flex-col justify-center space-y-5 dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95">
            {/* Mobile Visual Banner */}
            <div className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl border border-line/80 lg:hidden">
              <img
                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80"
                alt="Live event crowd on Ayojon"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/75 via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-white">
                Instant QR Wallet · bKash &amp; Nagad
              </span>
            </div>

            <div className="text-center space-y-2">
              <div className="flex justify-center mb-1">
                <Logo size="md" variant="full" showText={false} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {mode === "signin" ? "Welcome back to Ayojon" : "Join Ayojon Bangladesh"}
              </h1>
              <p className="text-xs text-ink-muted">
                {mode === "signin"
                  ? "Sign in to access your ticket wallet, bookings, and workspaces"
                  : "Create your Attendee account to discover events and book tickets"}
              </p>

              {/* Alpona Pill Mode Toggle */}
              <div className="pt-2 flex justify-center">
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="inline-flex w-full max-w-xs items-center gap-1 rounded-full border border-line bg-canvas-alt p-1 dark:border-[#60A5FA]/30 dark:bg-[#0F172A]/80"
                >
                  {(
                    [
                      { id: "signin", label: "Sign In" },
                      { id: "signup", label: "Create Account" },
                    ] as const
                  ).map((tab, idx) => {
                    const active = mode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setMode(tab.id);
                          setErrorMsg(null);
                        }}
                        className={`relative flex-1 inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full py-2 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] text-white shadow-xs dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                            : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {active && (
                          <AlponaRosette
                            variant={(idx % 4) as 0 | 1 | 2 | 3}
                            className="absolute -right-1.5 top-1/2 size-8 -translate-y-1/2 text-[#93C5FD] opacity-30 dark:text-white"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                        {active && (
                          <span aria-hidden="true" className="relative z-10 text-[9px] text-[#93C5FD] dark:text-white/90">
                            ✦
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          {isGoogleSsoBounce && !currentUser && (
            <div className="rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-xs text-brand-700 font-medium">
              Complete Google sign-in below — you&apos;ll be returned directly to your event page.
            </div>
          )}

          {/* Google Sign-In Button */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-2.5 rounded-btn border border-line bg-canvas-alt py-2.5 text-xs font-semibold text-ink shadow-2xs hover:bg-canvas-alt/80 hover:border-line-strong transition disabled:opacity-50"
          >
            <svg className="size-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
              />
            </svg>
            <span>{mode === "signin" ? "Sign in with Google" : "Sign up with Google"}</span>
          </button>

          <div className="relative flex items-center justify-center -my-2">
            <div className="border-t border-line w-full" />
            <span className="bg-surface px-3 text-[10px] uppercase font-bold text-ink-muted whitespace-nowrap">
              or continue with email
            </span>
            <div className="border-t border-line w-full" />
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-2.5 size-4 text-ink-muted" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahim Ahmed"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-btn border border-line bg-canvas-alt pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-ink-muted" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-btn border border-line bg-canvas-alt pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-ink-muted" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 w-full rounded-btn border border-line bg-canvas-alt pl-9 pr-10 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-2.5 text-ink-muted hover:text-ink transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div className="rounded-btn border border-brand-200 bg-brand-50/60 p-3 flex items-start gap-2.5 text-xs text-ink">
                <Ticket className="size-4 text-brand-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-ink">Standard Attendee Account</p>
                  <p className="text-[11px] text-ink-muted leading-relaxed">
                    All new accounts start as <strong>Attendee</strong>. Want to host events, request Managed Event Firm production, or scan gates? Upgrade anytime from your <strong>Profile</strong> or <strong>Host Hub</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-aurora w-full flex items-center justify-center gap-2 rounded-btn py-2.5 text-sm font-semibold transition disabled:opacity-50 mt-2 cursor-pointer"
            >
              <span>{loading ? "Authenticating..." : mode === "signin" ? "Sign In" : "Create Account"}</span>
              <ArrowRight className="size-4" />
            </button>
          </form>

          {canUseTestLogin && (
            <div className="mt-5 border-t border-line pt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-ink">
                  Testing Quick Sign-In
                </span>
                <span className="rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300">
                  Preview &amp; Dev
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LOCAL_DEV_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.uid}
                    type="button"
                    disabled={loading}
                    onClick={() => handleLocalDevLogin(acc)}
                    className="flex flex-col items-start rounded-xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3 py-2 text-left transition hover:border-brand-400 dark:hover:border-brand-500/50 hover:bg-brand-50/70 dark:hover:bg-brand-500/10 disabled:opacity-50 cursor-pointer"
                  >
                    <span className="text-xs font-bold text-ink">{acc.label}</span>
                    <span className="text-[11px] text-ink-muted">{acc.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
