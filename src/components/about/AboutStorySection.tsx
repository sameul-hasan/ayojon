import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, CheckCircle2, Cpu, GraduationCap, Layers, QrCode, ShieldCheck } from "lucide-react";
import {
  CornerQuarterMandalas,
  DiagonalCornerBlooms,
  JamdaniBorderStrip,
} from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";

const UNIVERSITIES = ["DIU", "BUET", "DU", "NSU", "BRACU", "SUST", "CUET"];
const CULTURAL_TAGS = ["Pohela Boishakh", "Basanta Utshob", "IUPC", "Hackathons", "Rag Days"];
const PRODUCTION_PILLARS = [
  "Venue Decor",
  "Stage Lighting",
  "AV Sound",
  "Trained Security",
  "Seating & Printings",
  "Gate Maintenance",
];

export function AboutStorySection() {
  const festCover = demoEventImage("cat-culture");

  return (
    <section className="py-16 sm:py-22 bg-transparent">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400 block mb-2">
            Built for Bangladesh Campuses &amp; Culture
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
            One platform from campus quad to flagship stage.
          </h2>
          <p className="mt-2.5 max-w-[62ch] text-base leading-relaxed text-ink-muted text-pretty">
            Our mission is to replace scattered spreadsheets and manual payment screenshots with transparent BDT ticketing, verified gate passes, and turnkey production.
          </p>
        </div>

        {/* 12-Column Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Tile 1 (7 cols): Campus & Cultural Heritage */}
          <article className="lg:col-span-7 relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-card flex flex-col justify-between">
            <CornerQuarterMandalas className="text-brand-600/15 dark:text-blue-300/20" />
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />

            <div className="relative z-10 p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/15 px-3 py-1 text-[11px] font-bold text-brand-700 dark:text-brand-300 mb-3">
                    <GraduationCap className="size-3.5" aria-hidden />
                    <span>Campus &amp; Cultural Heritage</span>
                  </div>
                  <h3 className="text-xl font-bold text-ink">
                    Made for Bangladesh&apos;s student clubs &amp; festivals
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted text-pretty">
                    From national programming contests and tech summits to Pohela Boishakh and cultural nights — campus teams publish free events at ৳0 fee and manage registrations effortlessly.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {UNIVERSITIES.map((uni) => (
                  <span
                    key={uni}
                    className="rounded-lg border border-line bg-canvas-alt px-2.5 py-1 text-[11px] font-bold text-ink"
                  >
                    {uni}
                  </span>
                ))}
                {CULTURAL_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-brand-200/80 dark:border-brand-500/30 bg-brand-50/70 dark:bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:text-brand-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Framed Cultural Event Photo Inset */}
              <div className="relative overflow-hidden rounded-2xl border border-line aspect-[16/7]">
                <img
                  src={festCover}
                  alt="Bangladesh cultural festival and concert crowd"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/85 via-[#132952]/30 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2 text-white">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                      Nationwide Coverage
                    </p>
                    <p className="text-sm font-bold">
                      Dhaka · Chattogram · Sylhet · Rajshahi · Khulna
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    ৳0 Free Events
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Tile 2 (5 cols): Local-First Engineering */}
          <article className="lg:col-span-5 relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-card flex flex-col justify-between">
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon shrink-0" />

            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/15 px-3 py-1 text-[11px] font-bold text-brand-700 dark:text-brand-300 mb-3">
                  <Cpu className="size-3.5" aria-hidden />
                  <span>Local-First Engineering</span>
                </div>
                <h3 className="text-xl font-bold text-ink">
                  BDT payments &amp; offline gate passes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted text-pretty">
                  Instant checkout via bKash, Nagad, Rocket &amp; cards paired with single-scan SHA-256 QR passes, A4 printable boarding passes, and 1-tap PNG downloads.
                </p>
              </div>

              {/* Mini QR Verification Graphic Card */}
              <div className="rounded-2xl border border-brand-200/80 dark:border-brand-500/30 bg-festive-wash p-4 flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="size-3" aria-hidden />
                    Zero Duplicate Entry
                  </span>
                  <p className="text-xs font-bold text-ink">Offline QR Gate Scanner</p>
                  <p className="text-[11px] text-ink-muted leading-snug">
                    Locks scanned tickets instantly even on weak venue Wi-Fi.
                  </p>
                </div>
                <div className="shrink-0 rounded-xl bg-white p-1.5 border border-line shadow-xs">
                  <QrMatrixSvg tokenHash="AYOJON-STORY-QR-PASS" size={56} />
                </div>
              </div>

              <ul className="space-y-2 border-t border-line pt-4 text-xs font-medium text-ink">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden />
                  <span>bKash, Nagad, Rocket &amp; card webhook verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <QrCode className="size-4 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden />
                  <span>A4 PDF boarding pass + 1080×1520 PNG mobile pass</span>
                </li>
              </ul>
            </div>
          </article>

          {/* Tile 3 (12 cols): Full-Service Managed Event Firm */}
          <article
            className="lg:col-span-12 relative overflow-hidden rounded-[22px] border border-brand-500/35 text-white shadow-pop"
            style={{
              background: "linear-gradient(135deg, #090D18 0%, #132952 55%, #1E40AF 100%)",
            }}
          >
            <DiagonalCornerBlooms className="text-blue-200/25" />

            <div className="relative z-10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-white/10 px-3 py-1 text-[11px] font-bold text-blue-100">
                  <Layers className="size-3.5 text-brand-300" aria-hidden />
                  <span>Full-Service Managed Event Firm</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Need turnkey physical production? Hand the entire execution to Ayojon.
                </h3>

                <p className="max-w-[66ch] text-sm leading-relaxed text-blue-100/90 text-pretty">
                  One itemized BDT quotation covering decor, lighting, sound, security, seating, and printings — backed by transparent pricing: <strong className="text-white">৳0 Free Events</strong> · <strong className="text-white">5% Self-Serve Paid</strong> · <strong className="text-white">8% Campus / 10% Standard Managed Firm</strong>.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {PRODUCTION_PILLARS.map((pillar) => (
                    <span
                      key={pillar}
                      className="rounded-full border border-blue-300/25 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50"
                    >
                      {pillar}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3">
                <Link
                  href="/services"
                  className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-6 py-3 text-sm font-semibold text-white"
                >
                  <span>View Pricing &amp; Build Live Quote</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/ai-event-assistant"
                  className="inline-flex min-h-11 items-center justify-center rounded-btn border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-blue-100 hover:bg-white/20 hover:text-white transition-colors"
                >
                  Estimate Budget with AI Planner →
                </Link>
              </div>
            </div>

            <JamdaniBorderStrip className="relative z-10 text-blue-200/35" />
          </article>
        </div>
      </div>
    </section>
  );
}
