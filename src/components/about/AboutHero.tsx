import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Layers, QrCode, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";

const HIGHLIGHTS = [
  {
    icon: Ticket,
    label: "BDT Native",
    detail: "bKash, Nagad, Rocket & cards",
  },
  {
    icon: QrCode,
    label: "Offline QR",
    detail: "Single-scan anti-duplicate passes",
  },
  {
    icon: Layers,
    label: "Managed RFQs",
    detail: "End-to-end production quotes",
  },
  {
    icon: Sparkles,
    label: "৳0 to Start",
    detail: "Free drafts & free campus events",
  },
];

export function AboutHero() {
  const festCover = demoEventImage("cat-culture");
  const techCover = demoEventImage("cat-tech");

  return (
    <section className="relative overflow-hidden bg-festive-wash border-b border-line">
      <CornerQuarterMandalas className="text-[#1E40AF]/22 dark:text-[#93C5FD]/36" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6">
            <h1 className="text-[clamp(2rem,1.25rem+2.5vw,3.25rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
              The modern platform for{" "}
              <span className="text-festive-gradient">events, tickets &amp; managed production</span>{" "}
              in Bangladesh.
            </h1>

            <p className="mt-5 max-w-[56ch] text-base sm:text-lg leading-relaxed text-ink-muted text-pretty">
              Ayojon connects attendees, university clubs, and organizers on one transparent platform — pairing instant bKash &amp; Nagad ticketing and offline QR passes with full-service event management (decor, lighting, security, seating, printings, and gate operations).
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/events"
                className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold"
              >
                <span>Explore Events</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-300 dark:hover:border-brand-500/40 hover:bg-canvas-alt transition-colors"
              >
                Host &amp; Managed Firm
              </Link>
              <Link
                href="/ai-event-assistant"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-600 dark:text-[#93C5FD] transition-colors"
              >
                <Sparkles className="size-4" aria-hidden />
                <span>AI Planner</span>
              </Link>
            </div>
          </div>

          {/* Right Graphics-Based Visual Stage */}
          <div className="lg:col-span-6">
            <div
              className="relative overflow-hidden rounded-[24px] border border-brand-500/30 p-5 sm:p-6 shadow-pop text-white"
              style={{
                background: "linear-gradient(135deg, #090D18 0%, #132952 55%, #1E40AF 100%)",
              }}
            >
              {/* Ambient Sapphire Aurora Glows */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(96,165,250,0.32), transparent 70%)" }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 -left-16 size-60 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(59,130,246,0.22), transparent 70%)" }}
              />

              <CornerQuarterMandalas className="text-blue-200/20" />

              <div className="relative z-10 space-y-4">
                {/* Floating Payment & Production Micro-Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/25 bg-white/10 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-blue-100">
                    <Ticket className="size-3.5 text-brand-300" aria-hidden />
                    bKash · Nagad · ৳0 Free Events
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    Live Ecosystem
                  </span>
                </div>

                {/* 2-Card Live Event Photography Collage */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="group relative overflow-hidden rounded-2xl border border-white/15 bg-black/30 aspect-[16/10]">
                    <img
                      src={festCover}
                      alt="Campus cultural festival stage"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute top-2 left-2">
                      <span className="rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
                        Free Entry
                      </span>
                    </div>
                    <div className="absolute inset-x-2.5 bottom-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                        Campus Utshob
                      </p>
                      <p className="text-xs font-bold text-white truncate">
                        Pohela Boishakh &amp; Concerts
                      </p>
                    </div>
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-white/15 bg-black/30 aspect-[16/10]">
                    <img
                      src={techCover}
                      alt="Tech summit and hackathon hall"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute top-2 left-2">
                      <span className="rounded-full bg-brand-600/95 px-2 py-0.5 text-[10px] font-bold text-white">
                        From ৳500
                      </span>
                    </div>
                    <div className="absolute inset-x-2.5 bottom-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                        Tech &amp; Hackathons
                      </p>
                      <p className="text-xs font-bold text-white truncate">
                        IUPC &amp; AI Summits
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mini Signature Boarding Pass Graphic */}
                <div className="relative flex items-center justify-between gap-3 rounded-2xl border border-blue-200/20 bg-white/[0.07] backdrop-blur-md p-3.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">
                        ADMIT ONE
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        SHA-256 Verified
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white truncate">
                      BUET CSE Fest · Dhaka
                    </p>
                    <p className="text-[11px] text-blue-100/80 truncate">
                      Offline QR Wallet + A4 Print Boarding Pass
                    </p>
                  </div>

                  <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-sm">
                    <QrMatrixSvg
                      tokenHash="AYOJON-ABOUT-HERO-PASS-2027"
                      size={52}
                    />
                  </div>
                </div>

                {/* Bottom Managed Firm Pill */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/25 px-3.5 py-2 text-[11px] text-blue-100">
                  <span className="inline-flex items-center gap-2 font-medium truncate">
                    <Layers className="size-3.5 text-brand-300 shrink-0" aria-hidden />
                    <span className="truncate">
                      Managed Firm: Decor · Lighting · Security · Printings
                    </span>
                  </span>
                  <Link
                    href="/services"
                    className="shrink-0 font-bold text-blue-200 hover:text-white transition-colors"
                  >
                    Quote →
                  </Link>
                </div>
              </div>

              <JamdaniBorderStrip className="relative z-10 mt-5 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 text-blue-200/35" />
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Highlight Strip */}
        <dl className="mt-14 pt-8 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-6">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300">
                  <Icon className="size-4" aria-hidden />
                </div>
                <div>
                  <dt className="text-sm font-bold text-ink">{item.label}</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-ink-muted text-pretty">
                    {item.detail}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
      <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
    </section>
  );
}
