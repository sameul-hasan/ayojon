import React, { useState } from "react";
import Link from "@/components/ui/Link";
import { ArrowLeft, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/ui/cn";
import { AlponaRosette, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
}

export interface DashboardShellProps {
  title: string;
  subtitle?: string;
  workspaceBadge: string;
  navItems: DashboardNavItem[];
  activeNavId: string;
  onNavSelect: (id: string) => void;
  user: {
    name: string;
    email?: string;
    roleLabel?: string;
  };
  headerActions?: React.ReactNode;
  sidebarExtra?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  workspaceBadge,
  navItems,
  activeNavId,
  onNavSelect,
  user,
  headerActions,
  sidebarExtra,
  children,
}: DashboardShellProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (user.name || "A")
    .split(" ")
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  const renderSidebarContent = (onItemClick?: () => void) => (
    <div className="flex h-full flex-col bg-[#09090B] text-white">
      {/* Brand Lockup (Official Dark Logo — no separate text name) */}
      <div className="flex h-16 items-center justify-between border-b border-[#27272A] px-5">
        <Link href="/" className="inline-flex items-center focus:outline-none">
          <img
            src="/logo-dark.png"
            alt="Ayojon"
            draggable={false}
            className="h-8 w-auto object-contain"
          />
        </Link>
        {onItemClick && (
          <button
            type="button"
            onClick={onItemClick}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#18181B] hover:text-white cursor-pointer lg:hidden"
          >
            <X className="size-5" />
          </button>
        )}
      </div>
      <JamdaniBorderStrip className="h-3 text-[#60A5FA]/25 shrink-0" />

      {/* Workspace Badge & Optional Org Switcher */}
      <div className="px-4 pt-4 pb-2 space-y-2">
        <span className="inline-flex items-center rounded-full border border-[#27272A] bg-[#18181B] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#60A5FA]">
          {workspaceBadge}
        </span>
        {sidebarExtra}
      </div>

      {/* Navigation Items */}
      <nav aria-label={workspaceBadge} className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavSelect(item.id);
                onItemClick?.();
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2.5 rounded-full px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-150 cursor-pointer",
                active
                  ? "btn-aurora text-white font-semibold shadow-[0_6px_18px_rgba(59,130,246,0.28)]"
                  : "text-[#A1A1AA] hover:bg-[#18181B] hover:text-white"
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                {active ? (
                  <AlponaRosette className="size-4 shrink-0 text-white/90" />
                ) : (
                  <Icon className="size-4 shrink-0 text-[#A1A1AA]" />
                )}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge !== null && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                    active ? "bg-white/20 text-white" : "bg-[#18181B] text-[#A1A1AA] border border-[#27272A]"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer: Back to Public & User */}
      <div className="border-t border-[#27272A] p-3 space-y-2.5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:bg-[#18181B] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Explore</span>
        </Link>

        <div className="flex items-center gap-3 rounded-[12px] border border-[#27272A] bg-[#18181B] p-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-festive-cta text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-[#A1A1AA]">
              {user.roleLabel || user.email || "Workspace"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-ink">
      {/* Desktop Fixed Dark Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#27272A] bg-[#09090B] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/85 dark:bg-[#09090B]/85 px-4 sm:px-6 backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-surface text-ink hover:bg-canvas-alt lg:hidden cursor-pointer"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-bold tracking-tight text-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block truncate text-xs text-ink-muted">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="flex size-9 items-center justify-center rounded-[10px] border border-line bg-surface text-ink-muted hover:text-ink hover:bg-canvas-alt transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
