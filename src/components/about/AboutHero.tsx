import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Layers, QrCode, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { CornerQuarterMandalas, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";

const HERO_STATS = [
  { value: "৳0", label: "Free Events" },
  { value: "95%", label: "Host Payout" },
  { value: "Offline", label: "QR Gate" },
];

export function AboutHero() {
  const stageCover = demoEventImage("cat-culture");

  return (
    <section className="relative overflow-hidden bg-festive-wash border-b border-line">
      <CornerQuarterMandalas className="text-[#1E40AF]/20 dark:text-[#93C5FD]/30" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Typography Column (50%) */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-blue-400/30 bg-white/85 dark:bg-white/10 backdrop-blur-md px-3.5 py-1 text-xs font-semibold text-brand-700 dark:text-blue-200 mb-4">
              <Sparkles className="size-3.5" aria-hidden />
              <span>About Ayojon · Built for Event Hosts</span>
            </div>

            <h1 className="text-[clamp(2rem,1.25rem+2.5vw,3.15rem)] font-extrabold tracking-tight leading-[1.08] text-ink text-balance">
              Host unforgettable events —{" "}
              <span className="text-festive-gradient">self-serve or fully managed.</span>
            </h1>

            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-ink-muted text-pretty">
              Whether you are launching a free campus meetup or a 2,000-guest flagship festival, Ayojon equips hosts with instant bKash &amp; Nagad ticketing, offline QR gates, and turnkey production.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/services"
                className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold"
              >
                <span>Start Hosting</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/organizer"
                className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-300 dark:hover:border-brand-500/40 hover:bg-canvas-alt transition-colors"
              >
                Open Organizer Studio
              </Link>
              <Link
                href="/events"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn px-3 py-2.5 text-sm font-semibold text-brand-700 hover:text-brand-600 dark:text-[#93C5FD] transition-colors"
              >
                <span>Browse Events</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {/* 3-Stat Monochrome / Sapphire Bar */}
            <dl className="mt-7 pt-5 border-t border-line grid grid-cols-3 gap-4 max-w-md">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink tabular-nums">
                    {stat.value}
                  </dt>
                  <dd className="text-xs font-medium text-ink-muted mt-0.5">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Floating 3D-Layered Sapphire Boarding Pass & Stage Visual (50%) */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg py-2">
              {/* Ambient Sapphire Glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-4 rounded-full blur-3xl opacity-60 dark:opacity-80"
                style={{
                  background:
                    "radial-gradient(circle at 55% 45%, rgba(59,130,246,0.28), rgba(30,64,175,0.08) 65%, transparent 80%)",
                }}
              />

              {/* Back Tilted Live Stage Photo Card */}
              <div className="relative overflow-hidden rounded-[22px] border border-brand-400/30 shadow-card sm:-rotate-2 transition-transform duration-500 hover:rotate-0 aspect-[16/9]">
                <img
                  src={stageCover}
                  alt="Live festival stage lighting and crowd"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/90 via-[#090D18]/35 to-transparent" />
                <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white">
                    <Ticket className="size-3.5 text-brand-300" aria-hidden />
                    Host Studio &amp; Live Gate
                  </span>
                  <span className="rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    BDT Native
                  </span>
                </div>
              </div>

              {/* Front Elevated Signature Sapphire Boarding Pass Card */}
              <div
                className="relative z-10 -mt-10 sm:-mt-12 mx-2 sm:mx-5 overflow-hidden rounded-[22px] border border-blue-300/30 p-5 text-white shadow-pop"
                style={{
                  background: "linear-gradient(135deg, #090D18 0%, #132952 55%, #1E40AF 100%)",
                }}
              >
                <CornerQuarterMandalas className="text-blue-200/20" />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-200">
                        ADMIT ONE
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        <ShieldCheck className="size-3" aria-hidden />
                        SHA-256 Verified
                      </span>
                    </div>

                    <div>
                      <p className="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                        Campus &amp; Concert Pass
                      </p>
                      <p className="text-xs text-blue-100/85 truncate">
                        bKash · Nagad · Instant Wallet &amp; A4 Print
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-2xl bg-white p-2 shadow-md">
                    <QrMatrixSvg tokenHash="AYOJON-ABOUT-SPLIT-PASS-2027" size={60} />
                  </div>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-100">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Layers className="size-3.5 text-brand-300 shrink-0" aria-hidden />
                    Ayojon Managed: Decor · Lighting · Security · Printings
                  </span>
                  <Link
                    href="/services"
                    className="font-bold text-blue-200 hover:text-white transition-colors"
                  >
                    Get Quote →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <JamdaniBorderStrip className="relative z-10 text-brand-600/60 dark:text-[#93C5FD]/85" />
    </section>
  );
}
