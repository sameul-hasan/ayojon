import React from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "@/components/ui/Link";
import { ArrowLeft, BookOpen, ExternalLink, FileSpreadsheet, FileText, Presentation } from "lucide-react";
import { cn } from "@/lib/ui/cn";

export interface PresentNavBarProps {
  active: "start" | "final" | "srs" | "qa";
  actions?: React.ReactNode;
  className?: string;
}

const NAV_TABS: Array<{
  id: "start" | "final" | "srs" | "qa";
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "start", href: "/present/start", label: "Proposal Slide", icon: FileText },
  { id: "final", href: "/present/final", label: "Full Presentation", icon: Presentation },
  { id: "srs", href: "/present/srs", label: "SRS Book", icon: BookOpen },
  { id: "qa", href: "/present/qa", label: "QA & Excel", icon: FileSpreadsheet },
];

export function PresentNavBar({ active, actions, className }: PresentNavBarProps) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-[#EFEAF7]/90 bg-white/80 backdrop-blur-xl print:hidden",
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
          <div className="hidden items-center sm:flex">
            <img src="/logo.png" alt="Aayojon" className="h-7 w-auto object-contain" />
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
                  "relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                  isActive
                    ? "text-white"
                    : "text-ink-muted hover:bg-surface hover:text-ink"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : "present-nav-pill"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-brand-600 shadow-xs"
                  />
                )}
                <Icon className="relative z-10 size-3.5 shrink-0" />
                <span className="relative z-10">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions Slot */}
        <div className="flex items-center gap-2">
          <a
            href="https://app.notion.com/p/Aayojon-Project-Journal-42dbd55cfa0180629babc31fd4dd1991?source=copy_link"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
          >
            <ExternalLink className="size-3.5" />
            <span>Journal</span>
          </a>
          {actions}
        </div>
      </div>
    </header>
  );
}
