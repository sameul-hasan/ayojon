import React from "react";
import { CheckCircle2, Compass, Sparkles } from "lucide-react";

export function AboutMissionSection() {
  return (
    <section className="py-16 sm:py-22 bg-transparent">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400 block mb-2">
            Purpose
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
            Built for real gatherings across Bangladesh.
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-ink-muted text-pretty">
            Removing fragmented spreadsheets, manual payment screenshots, and coordination friction from campus festivals, workshops, and live shows.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <article
            id="mission"
            className="scroll-mt-24 rounded-2xl border border-line bg-surface shadow-card overflow-hidden flex flex-col"
          >
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 mb-5">
                  <Compass className="size-5" aria-hidden />
                </div>
                <h3 className="text-xl font-bold text-ink">Our Mission</h3>
                <p className="mt-2.5 max-w-[58ch] text-sm sm:text-base leading-relaxed text-ink-muted text-pretty">
                  To make meaningful experiences easier to discover, organize, and attend by bringing people, local payments, and trusted event services into one clear platform.
                </p>
              </div>

              <ul className="space-y-2.5 border-t border-line pt-5 text-xs font-medium text-ink">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                  <span>Localized BDT pricing with bKash, Nagad &amp; card verification</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                  <span>Clear event discovery without noisy clutter</span>
                </li>
              </ul>
            </div>
          </article>

          <article
            id="vision"
            className="scroll-mt-24 rounded-2xl border border-line bg-surface shadow-card overflow-hidden flex flex-col"
          >
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 mb-5">
                  <Sparkles className="size-5" aria-hidden />
                </div>
                <h3 className="text-xl font-bold text-ink">Our Vision</h3>
                <p className="mt-2.5 max-w-[58ch] text-sm sm:text-base leading-relaxed text-ink-muted text-pretty">
                  A transparent event ecosystem across Bangladesh where student clubs, independent creators, organizers, and managed production crews can work directly without friction.
                </p>
              </div>

              <ul className="space-y-2.5 border-t border-line pt-5 text-xs font-medium text-ink">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                  <span>Empowering student clubs, tech communities, and independent organizers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                  <span>Direct collaboration between hosts, organizers, and managed production crews</span>
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
