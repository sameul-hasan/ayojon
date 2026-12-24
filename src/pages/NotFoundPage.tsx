import React from "react";
import { Link } from "@/components/ui/Link";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { Compass, ArrowRight } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-ink">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center p-6 text-center">
        <div className="relative overflow-hidden max-w-md w-full rounded-[24px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-8 shadow-card space-y-5">
          <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />
          <div className="relative z-10 space-y-4">
            <div className="size-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto border border-brand-500/20">
              <Compass className="size-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              404 — Page Not Found
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              The page you are looking for doesn&apos;t exist or may have been moved.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="btn-aurora inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition"
              >
                <span>Back to Home</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
          <div className="relative z-10 mt-6 -mx-8 -mb-8 text-brand-600/25 dark:text-brand-400/30">
            <JamdaniBorderStrip />
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
