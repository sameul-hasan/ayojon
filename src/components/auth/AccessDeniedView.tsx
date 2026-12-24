"use client";

import React from "react";
import Link from "@/components/ui/Link";
import {
  ShieldAlert,
  Lock,
  ArrowLeft,
  LogIn,
  HelpCircle,
  Sparkles,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

export interface AccessDeniedViewProps {
  type?: "401" | "403" | "404" | "SUSPENDED";
  title?: string;
  message?: string;
  requiredRoles?: string[];
  returnUrl?: string;
}

export function AccessDeniedView({
  type = "403",
  title,
  message,
  requiredRoles,
  returnUrl = "/",
}: AccessDeniedViewProps) {
  if (type === "401") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center p-6 text-center text-ink">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-8 max-w-md w-full shadow-card space-y-4">
          <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />
          <div className="relative z-10 space-y-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500 border border-brand-500/20">
              <Lock className="size-7" />
            </div>
            <div>
              <Badge tone="brand">Authentication Required</Badge>
              <h2 className="mt-2.5 text-xl font-extrabold text-ink">
                {title || "Please Sign In to Access This Page"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {message ||
                  "This workspace is private to registered Ayojon accounts. Sign in to verify your identity."}
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                href={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
                className="btn-aurora inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition"
              >
                <LogIn className="size-4" />
                <span>Sign In to Ayojon</span>
              </Link>
              <Link
                href="/"
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-line bg-surface dark:bg-white/[0.04] text-xs font-semibold text-ink hover:border-brand-400 transition"
              >
                Return to Public Homepage
              </Link>
            </div>
          </div>
          <div className="relative z-10 mt-6 -mx-8 -mb-8 text-brand-600/25 dark:text-brand-400/30">
            <JamdaniBorderStrip />
          </div>
        </div>
      </div>
    );
  }

  if (type === "SUSPENDED") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center p-6 text-center text-ink">
        <div className="relative overflow-hidden rounded-[24px] border border-rose-300 dark:border-rose-800/60 bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-8 max-w-md w-full shadow-card space-y-4">
          <CornerQuarterMandalas className="text-rose-500/15" />
          <div className="relative z-10 space-y-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 border border-rose-500/25">
              <UserX className="size-7" />
            </div>
            <div>
              <Badge tone="danger">Account Suspended</Badge>
              <h2 className="mt-2.5 text-xl font-extrabold text-ink">
                {title || "Access Temporarily Suspended"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {message ||
                  "This account has been suspended by Ayojon Platform Trust & Governance due to policy or verification requirements."}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-3 text-[11px] text-ink-muted text-left">
              <span>
                For inquiries or appeals, contact our compliance team at{" "}
                <strong className="text-ink">compliance@ayojon.select</strong>
              </span>
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-line bg-surface dark:bg-white/[0.04] text-xs font-semibold text-ink hover:border-brand-400 transition"
              >
                Sign In with Another Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "404") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center p-6 text-center text-ink">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-8 max-w-md w-full shadow-card space-y-4">
          <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />
          <div className="relative z-10 space-y-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-canvas-alt dark:bg-white/[0.04] text-ink-muted border border-line">
              <HelpCircle className="size-7" />
            </div>
            <div>
              <Badge tone="neutral">Resource Unavailable</Badge>
              <h2 className="mt-2.5 text-xl font-extrabold text-ink">
                {title || "Page or Resource Not Found"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {message ||
                  "The requested resource does not exist or you do not have permission to view its contents."}
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/"
                className="btn-aurora inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition"
              >
                <ArrowLeft className="size-4" /> Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 403 Access Denied
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center p-6 text-center text-ink">
      <div className="relative overflow-hidden rounded-[24px] border border-amber-300 dark:border-amber-700/60 bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-8 max-w-md w-full shadow-card space-y-4">
        <CornerQuarterMandalas className="text-amber-500/15" />
        <div className="relative z-10 space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 border border-amber-500/25">
            <ShieldAlert className="size-7" />
          </div>
          <div>
            <Badge tone="warning">Access Denied (403)</Badge>
            <h2 className="mt-2.5 text-xl font-extrabold text-ink">
              {title || "Insufficient Permissions"}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
              {message ||
                "Your account role does not have authorization to view this workspace or perform this action."}
            </p>
          </div>

          {requiredRoles && requiredRoles.length > 0 && (
            <div className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-3 text-xs text-ink-muted">
              <span className="block text-[11px] font-semibold text-ink">Required Role(s):</span>
              <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
                {requiredRoles.map((r) => (
                  <span
                    key={r}
                    className="rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300 uppercase"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/profile"
              className="btn-aurora inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition"
            >
              <Sparkles className="size-4" />
              <span>Manage / Upgrade Role in Profile</span>
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-line bg-surface dark:bg-white/[0.04] text-xs font-semibold text-ink hover:border-brand-400 transition"
            >
              Return to Homepage
            </Link>
            <Link
              href="/login"
              className="inline-flex h-9 w-full items-center justify-center text-xs font-medium text-ink-muted hover:text-ink transition"
            >
              Sign In with Another Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
