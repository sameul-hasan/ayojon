import React from "react";
import Link from "@/components/ui/Link";
import { ArrowLeft, BookOpen, FileText, Presentation } from "lucide-react";
import { cn } from "@/lib/ui/cn";

export interface PresentNavBarProps {
  active: "start" | "final" | "srs";
  actions?: React.ReactNode;
  className?: string;
}

const NAV_TABS: Array<{
  id: "start" | "final" | "srs";
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "start", href: "/present/start", label: "Proposal Slide", icon: FileText },
  { id: "final", href: "/present/final", label: "Full Presentation", icon: Presentation },
  { id: "srs", href: "/present/srs", label: "SRS Book", icon: BookOpen },
];

export function PresentNavBar({ active, actions, className }: PresentNavBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-line bg-white/92 backdrop-blur-md print:hidden",
        className
      )}
    >
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        {/* Brand & Back Link */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50"
          >
            <ArrowLeft className="size-3.5 text-brand-700" />
            <span>Aayojon</span>
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <img src="/logo-icon.png" alt="Aayojon" className="size-6 object-contain" />
            <span className="font-display text-sm font-extrabold tracking-tight text-ink">
              Aayojon
            </span>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700" lang="bn">
              আয়োজন
            </span>
          </div>
        </div>

        {/* Route Switcher Pills */}
        <nav
          aria-label="Presentation views"
          className="flex items-center gap-1 rounded-2xl border border-line bg-canvas p-1"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === active;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                  isActive
                    ? "bg-brand-600 text-white shadow-xs"
                    : "text-ink-muted hover:bg-surface hover:text-ink"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions Slot */}
        <div className="flex items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
