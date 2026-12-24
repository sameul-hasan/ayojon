import React, { useState } from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, CheckCircle2, Cpu, GraduationCap, Layers, QrCode, ShieldCheck } from "lucide-react";
import {
  CornerQuarterMandalas,
  DiagonalCornerBlooms,
  JamdaniBorderStrip,
} from "@/components/ui/AlponaPattern";
import { demoEventImage } from "@/components/marketplace/categoryStyle";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";
import { cn } from "@/lib/ui/cn";

type StoryTab = "campus" | "tech" | "managed";

const STORY_TABS: Array<{
  id: StoryTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "campus", label: "Campus & Culture", icon: GraduationCap },
  { id: "tech", label: "Local-First Tech", icon: Cpu },
  { id: "managed", label: "Ayojon Managed", icon: Layers },
];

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
  const [activeTab, setActiveTab] = useState<StoryTab>("campus");
  const festCover = demoEventImage("cat-culture");

  return (
    <section className="py-11 sm:py-14 bg-transparent">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400 block mb-1.5">
              Built for Campuses &amp; Culture
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              One platform from campus quad to flagship stage.
            </h2>
          </div>

          {/* Interactive 3-Tab Switch */}
          <div
            role="tablist"
            aria-label="Ayojon story pillars"
            className="inline-flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full border border-line bg-surface/95 p-1 shadow-xs dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {STORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition",
                    active
                      ? "bg-brand-600 text-white shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Compact Switchable Showcase Panel */}
        {activeTab === "campus" && (
          <article className="relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-card">
            <CornerQuarterMandalas className="text-brand-600/15 dark:text-blue-300/20" />
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon" />
            <div className="relative z-10 p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-xl font-bold text-ink">
                  Made for student clubs, fests &amp; cultural nights
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted text-pretty">
                  From national programming contests and tech summits to Pohela Boishakh and rag days — campus teams publish free events at ৳0 fee and manage registrations effortlessly.
                </p>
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
              </div>

              <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-line aspect-[16/9]">
                <img
                  src={festCover}
                  alt="Cultural festival and concert stage"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/85 via-[#132952]/30 to-transparent" />
                <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2 text-white">
                  <p className="text-xs font-bold">Dhaka · Chattogram · Sylhet · Rajshahi</p>
                  <span className="shrink-0 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    ৳0 Free Events
                  </span>
                </div>
              </div>
            </div>
          </article>
        )}

        {activeTab === "tech" && (
          <article className="relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-card">
            <div aria-hidden className="h-[3px] w-full bg-festive-ribbon" />
            <div className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-xl font-bold text-ink">
                  BDT payments &amp; offline gate passes
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted text-pretty">
                  Instant checkout via bKash, Nagad, Rocket &amp; cards paired with single-scan SHA-256 QR passes, A4 printable boarding passes, and 1-tap PNG downloads.
                </p>
                <ul className="space-y-2 text-xs font-medium text-ink">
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

              <div className="lg:col-span-5 rounded-2xl border border-brand-200/80 dark:border-brand-500/30 bg-festive-wash p-4 flex items-center justify-between gap-4">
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
            </div>
          </article>
        )}

        {activeTab === "managed" && (
          <article
            className="relative overflow-hidden rounded-[22px] border border-brand-500/35 text-white shadow-pop"
            style={{
              background: "linear-gradient(135deg, #090D18 0%, #132952 55%, #1E40AF 100%)",
            }}
          >
            <DiagonalCornerBlooms className="text-blue-200/25" />
            <div className="relative z-10 p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3.5">
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Turnkey physical production under one instant quote.
                </h3>
                <p className="max-w-[66ch] text-sm leading-relaxed text-blue-100/90 text-pretty">
                  Hand decor, lighting, sound, security, seating, and printings to Ayojon Managed — <strong className="text-white">৳0 Free Events</strong> · <strong className="text-white">5% Self-Serve</strong> · <strong className="text-white">12% Ayojon Managed (8% Campus)</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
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

              <div className="lg:col-span-4 flex flex-col gap-2.5 lg:items-end">
                <Link
                  href="/services"
                  className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <span>Explore Pricing &amp; Quote</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/ai-event-assistant"
                  className="inline-flex min-h-10 items-center justify-center rounded-btn border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-white/20 hover:text-white transition-colors"
                >
                  Estimate Budget with AI →
                </Link>
              </div>
            </div>
            <JamdaniBorderStrip className="relative z-10 text-blue-200/35" />
          </article>
        )}
      </div>
    </section>
  );
}
