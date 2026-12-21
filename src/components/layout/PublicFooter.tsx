import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, Globe, Mail, MessageCircle, Share2 } from "lucide-react";
import { Logo } from "./Logo";

const FOOTER_SECTIONS = [
  {
    title: "Explore",
    links: [
      { label: "Browse Events", href: "/events" },
      { label: "Upcoming Events", href: "/events?sort=soonest" },
      { label: "Popular Experiences", href: "/events?sort=popularity" },
      { label: "Browse Categories", href: "/#categories" },
    ],
  },
  {
    title: "For Organisers",
    links: [
      { label: "Hosts & Vendors Hub", href: "/partners" },
      { label: "Host an Event", href: "/partners?role=hosts" },
      { label: "Organizer Studio", href: "/organizer" },
      { label: "Gate Scanner", href: "/scanner" },
    ],
  },
  {
    title: "Venues & Services",
    links: [
      { label: "Discover Venues", href: "/venues" },
      { label: "Event Services", href: "/venues?tab=services" },
      { label: "Partner as Vendor", href: "/partners?role=vendors" },
      { label: "AI Event Planner", href: "/ai-event-assistant" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Ayojon", href: "/about" },
      { label: "Our Mission", href: "/about#mission" },
      { label: "How It Works", href: "/about#how-it-works" },
      { label: "Contact Us", href: "/about#contact" },
    ],
  },
  {
    title: "Attendee",
    links: [
      { label: "My Tickets", href: "/wallet" },
      { label: "Sign In", href: "/login" },
      { label: "Free Events", href: "/events?price=free" },
      { label: "Online Events", href: "/events?q=online" },
    ],
  },
];

const PAYMENT_METHODS = [
  { name: "bKash", accent: "text-[#E2136E]" },
  { name: "Nagad", accent: "text-[#F7941D]" },
  { name: "Visa", accent: "text-[#1A1F71] dark:text-[#93C5FD]" },
  { name: "Mastercard", accent: "text-[#EB001B]" },
  { name: "Rocket", accent: "text-[#8C3494] dark:text-[#C084FC]" },
];

export function PublicFooter({ showCtaBanner = true }: { showCtaBanner?: boolean }) {
  return (
    <footer className="bg-[#F4F4F5] pt-10 pb-10 text-ink dark:bg-[#09090B]">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* 1. Festive Floating Pre-Footer CTA Banner */}
        {showCtaBanner && (
          <div className="relative overflow-hidden rounded-[24px] border border-brand-200/70 bg-gradient-to-r from-[#EFF6FF] via-surface to-[#DBEAFE]/85 p-7 shadow-card dark:border-brand-500/20 dark:from-[#09090B] dark:via-[#0F172A] dark:to-[#172554]/90 sm:p-10">
            {/* Festive Ayojon Graphics */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
              <div className="absolute inset-0 bg-dot-matrix opacity-70" />
              <div className="absolute -right-20 -top-20 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.22)_0%,transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(96,165,250,0.28)_0%,transparent_68%)]" />
              <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-[radial-gradient(circle,rgba(96,165,250,0.18)_0%,transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(30,64,175,0.34)_0%,transparent_68%)]" />

              <svg
                className="absolute right-0 top-0 h-full w-full max-w-[680px] opacity-35 dark:opacity-45"
                viewBox="0 0 680 260"
                fill="none"
                preserveAspectRatio="xMaxYMid slice"
              >
                <defs>
                  <linearGradient id="ayojon-bunting" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.85" />
                  </linearGradient>
                  <linearGradient id="ayojon-alpona" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.15" />
                  </linearGradient>
                </defs>

                {/* Alpona-inspired concentric celebration rings */}
                <circle cx="565" cy="145" r="108" stroke="url(#ayojon-alpona)" strokeWidth="1.25" strokeDasharray="5 6" />
                <circle cx="565" cy="145" r="78" stroke="url(#ayojon-alpona)" strokeWidth="1.25" />
                <circle cx="565" cy="145" r="46" stroke="url(#ayojon-alpona)" strokeWidth="1" strokeDasharray="3 5" />

                {/* Sweeping celebratory garland / bunting curve */}
                <path
                  d="M210 -8 C 330 72, 495 88, 686 24"
                  stroke="url(#ayojon-bunting)"
                  strokeWidth="1.8"
                />
                {/* Delicate festive pennants along garland */}
                <path d="M312 36 L321 52 L331 41 Z" fill="#60A5FA" fillOpacity="0.45" />
                <path d="M398 55 L407 72 L418 58 Z" fill="#3B82F6" fillOpacity="0.55" />
                <path d="M486 60 L496 77 L507 60 Z" fill="#1E40AF" fillOpacity="0.5" />
                <path d="M575 49 L586 66 L595 47 Z" fill="#60A5FA" fillOpacity="0.55" />

                {/* Signature Ayojon 4-point sparkles */}
                <path d="M450 112 L454 124 L466 128 L454 132 L450 144 L446 132 L434 128 L446 124 Z" fill="#3B82F6" fillOpacity="0.5" />
                <path d="M622 92 L624.5 99.5 L632 102 L624.5 104.5 L622 112 L619.5 104.5 L612 102 L619.5 99.5 Z" fill="#60A5FA" fillOpacity="0.65" />
                <path d="M358 164 L360 170 L366 172 L360 174 L358 180 L356 174 L350 172 L356 170 Z" fill="#3B82F6" fillOpacity="0.4" />

                {/* Subtle confetti accents */}
                <circle cx="496" cy="186" r="3" fill="#60A5FA" fillOpacity="0.5" />
                <circle cx="534" cy="110" r="2.5" fill="#3B82F6" fillOpacity="0.55" />
                <rect x="615" y="182" width="7" height="4" rx="1.5" transform="rotate(-24 615 182)" fill="#60A5FA" fillOpacity="0.45" />
                <rect x="415" y="198" width="6" height="3.5" rx="1.5" transform="rotate(18 415 198)" fill="#3B82F6" fillOpacity="0.4" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-surface/85 px-3 py-1 text-xs font-semibold text-ink-muted backdrop-blur-xs dark:border-brand-500/30 dark:bg-white/5 dark:text-[#93C5FD]">
                  <span className="size-2 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.75)]" aria-hidden />
                  <span>Live across Bangladesh</span>
                </span>

                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl text-balance">
                  Every seat,{" "}
                  <span className="bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] bg-clip-text text-transparent">
                    one listing
                  </span>{" "}
                  away.
                </h2>

                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-muted text-pretty">
                  Put your event in front of the people already looking for one. Set it up in minutes, sell from day one, and get paid on time.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  to="/partners?role=hosts"
                  className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#09090B] via-[#0F172A] to-[#1E3A8A] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(30,64,175,0.28)] transition-all hover:brightness-110 dark:from-[#60A5FA] dark:via-[#3B82F6] dark:to-[#1E40AF]"
                >
                  <span>Start selling</span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <Link
                  to="/events"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-surface/90 px-6 py-3 text-sm font-semibold text-ink backdrop-blur-xs transition-colors hover:border-brand-500/40 hover:text-brand-600"
                >
                  Browse events
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 2. Ticket-Stub Floating Footer Card */}
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface shadow-card">
          {/* Top Ticket-Stub Header with Soft Festive Mist */}
          <div className="relative bg-gradient-to-r from-surface via-[#DBEAFE]/55 to-[#EFF6FF]/75 px-6 py-7 dark:from-[#18181B] dark:via-[#172554]/55 dark:to-[#0F172A]/85 sm:px-10 sm:py-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
              <svg
                className="absolute right-4 top-1/2 h-32 w-64 -translate-y-1/2 opacity-20 dark:opacity-25"
                viewBox="0 0 260 130"
                fill="none"
              >
                <circle cx="210" cy="65" r="54" stroke="#3B82F6" strokeWidth="1" strokeDasharray="4 5" />
                <circle cx="210" cy="65" r="34" stroke="#60A5FA" strokeWidth="1" />
                <path d="M136 28 L139 37 L148 40 L139 43 L136 52 L133 43 L124 40 L133 37 Z" fill="#3B82F6" />
                <path d="M236 18 L238 24 L244 26 L238 28 L236 34 L234 28 L228 26 L234 24 Z" fill="#60A5FA" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <Logo size="lg" variant="full" showText={false} href="/" />
                <p className="max-w-xs text-xs leading-relaxed text-ink-muted sm:text-sm text-pretty">
                  Ticketing &amp; venues that feel effortless — for the organizers who host and the crowds who show up.
                </p>
              </div>

              <Link
                to="/ai-event-assistant"
                className="group inline-flex shrink-0 self-start sm:self-auto items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-4 py-2.5 text-xs font-semibold text-ink shadow-xs transition hover:border-brand-500/40 hover:text-brand-600"
              >
                <span>AI Planner</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Ticket-Stub Perforation Row with Semicircular Notches */}
          <div className="relative flex items-center px-6 sm:px-10">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-3.5 size-7 rounded-full border border-line bg-[#F4F4F5] dark:bg-[#09090B]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-3.5 size-7 rounded-full border border-line bg-[#F4F4F5] dark:bg-[#09090B]"
            />
            <div className="w-full border-t border-dashed border-line" />
          </div>

          {/* 5-Column Link Grid */}
          <div className="grid grid-cols-2 gap-8 px-6 py-8 sm:grid-cols-3 sm:px-10 sm:py-10 lg:grid-cols-5">
            {FOOTER_SECTIONS.map((sec) => (
              <div key={sec.title} className="space-y-3">
                <h4 className="text-xs font-bold tracking-wide text-ink">{sec.title}</h4>
                <ul className="space-y-2.5">
                  {sec.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-block text-xs sm:text-sm text-ink-muted transition-colors hover:text-brand-600"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom Bar: Social Icons, Copyright & Accepted Payments */}
          <div className="flex flex-col gap-4 border-t border-line px-6 py-5 sm:px-10 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Link
                href="/about#contact"
                aria-label="Ayojon Website & Contact"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-brand-500/40 hover:text-brand-600"
              >
                <Globe className="size-4" aria-hidden />
              </Link>
              <Link
                href="/about#contact"
                aria-label="Email Ayojon"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-brand-500/40 hover:text-brand-600"
              >
                <Mail className="size-4" aria-hidden />
              </Link>
              <Link
                href="/about#contact"
                aria-label="Ayojon Community Support"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-brand-500/40 hover:text-brand-600"
              >
                <MessageCircle className="size-4" aria-hidden />
              </Link>
              <Link
                href="/partners"
                aria-label="Share Ayojon"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-brand-500/40 hover:text-brand-600"
              >
                <Share2 className="size-4" aria-hidden />
              </Link>
            </div>

            <p className="text-xs text-ink-muted">
              © 2026 Ayojon. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-ink-muted">We accept</span>
              {PAYMENT_METHODS.map((pm) => (
                <span
                  key={pm.name}
                  className={`inline-flex items-center rounded-md border border-line bg-canvas-alt/70 px-2 py-1 text-[11px] font-bold tracking-tight ${pm.accent}`}
                >
                  {pm.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
