import React from "react";
import Link from "@/components/ui/Link";
import { Logo } from "./Logo";
import { AlponaRosette, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

const FOOTER_SECTIONS = [
  {
    title: "Explore",
    links: [
      { label: "All Events", href: "/events" },
      { label: "Upcoming Events", href: "/events?sort=soonest" },
      { label: "Popular Experiences", href: "/events?sort=popularity" },
      { label: "Browse Categories", href: "/#categories" },
    ],
  },
  {
    title: "Event Services",
    links: [
      { label: "Full-Service Management", href: "/services" },
      { label: "Quotation Builder", href: "/services#quote-builder" },
      { label: "Extra Charges & Fees", href: "/services#extra-charges" },
      { label: "AI Event Planner", href: "/ai-event-assistant" },
      { label: "Organizer Studio", href: "/organizer" },
      { label: "For Hosts & Organizers", href: "/services?role=hosts" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Ayojon", href: "/about" },
      { label: "Our Mission", href: "/about#mission" },
      { label: "How It Works", href: "/about#how-it-works" },
      { label: "Pricing & Commissions", href: "/about#packages" },
      { label: "Contact Us", href: "/about#contact" },
    ],
  },
  {
    title: "Attendee & Gate",
    links: [
      { label: "Attendee Wallet", href: "/wallet" },
      { label: "Gate Verification", href: "/scanner" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface/85 text-ink backdrop-blur-md">
      <JamdaniBorderStrip className="text-brand-600/80 dark:text-[#60A5FA]/80" />
      <AlponaRosette variant={2} className="absolute -right-8 top-8 size-36 text-brand-500 opacity-[0.07]" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          {/* Brand Identity Column */}
          <div className="lg:col-span-2 space-y-4">
            <Logo size="xl" variant="full" showText={false} href="/" />
            <p className="max-w-sm text-sm leading-relaxed text-ink-muted text-pretty">
              Ayojon is a modern Bangladesh-focused event discovery, ticketing, and managed event production platform.
            </p>
            <p className="text-xs text-ink-muted/85">
              © 2026 Ayojon. All rights reserved.
            </p>
          </div>

          {/* Navigation Columns */}
          {FOOTER_SECTIONS.map((sec) => (
            <div key={sec.title} className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">
                {sec.title}
              </h4>
              <ul className="space-y-2.5 text-sm">
                {sec.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block text-xs text-ink-muted transition-colors hover:text-brand-600 sm:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* SSLCommerz Verified Payment Gateway Banner */}
        <JamdaniBorderStrip className="mt-10 text-brand-500/65 dark:text-[#60A5FA]/65" />
        <div className="pt-6">
          <div className="mb-3 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              100% Secure Payments Powered by SSLCommerz
            </span>
            <span className="text-[11px] text-ink-muted">
              Instant bKash, Nagad, Rocket, Cards &amp; Internet Banking
            </span>
          </div>
          <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-xs">
            <img
              src="/ssl.png"
              alt="SSLCommerz Supported Payment Methods: bKash, Nagad, Visa, Mastercard, AMEX, Rocket, Upay"
              className="h-auto max-h-12 w-full object-contain sm:max-h-14"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Decorative Bangladesh City Skyline */}
      <div className="w-full overflow-hidden border-t border-line/40 bg-canvas-alt/70 pt-2">
        <img
          src="/city1.png"
          alt="Bangladesh City Skyline"
          className="pointer-events-none h-12 w-full select-none object-cover object-bottom opacity-85 sm:h-16 md:h-20"
          loading="lazy"
        />
      </div>
    </footer>
  );
}
