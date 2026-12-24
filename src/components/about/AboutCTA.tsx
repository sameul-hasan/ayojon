import React from "react";
import Link from "@/components/ui/Link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/firebase/auth-context";
import { DiagonalCornerBlooms } from "@/components/ui/AlponaPattern";

const FAQ_ITEMS = [
  {
    q: "Is creating an event draft on Ayojon really free?",
    a: "Yes. Creating your organization profile, setting up ticket tiers, drafting event schedules, and planning budgets with Ayojon AI cost ৳0. You only select a hosting package when you are ready to publish publicly.",
  },
  {
    q: "Which local payment methods are supported for ticket buyers?",
    a: "Attendees pay in Bangladeshi Taka (BDT) through bKash, Nagad, Rocket, and local or international debit/credit cards powered by verified payment webhooks.",
  },
  {
    q: "How does Ayojon stop duplicate tickets or screenshot fraud at the gate?",
    a: "Every issued ticket contains a unique high-entropy QR credential. Once scanned by your gate staff terminal, that pass locks immediately as USED—and passes stay cached offline in the attendee wallet.",
  },
  {
    q: "How can our team host an event or book Ayojon's managed event firm?",
    a: "Sign in with a free account and apply for Organizer access from your Profile for self-serve ticketing, or submit an itemized production request on our Services hub for Ayojon Managed Event Firm support.",
  },
];

export function AboutCTA() {
  const { currentUser } = useAuth();
  const canOrganize =
    currentUser?.role === "organizer" ||
    currentUser?.role === "admin" ||
    currentUser?.role === "super_admin";
  const secondaryHref = canOrganize
    ? "/organizer"
    : currentUser
    ? "/profile"
    : "/login";
  const secondaryLabel = canOrganize
    ? "Open Organizer Studio"
    : currentUser
    ? "Apply to Organize"
    : "Sign In / Join";

  return (
    <>
      <section
        aria-labelledby="about-faq-heading"
        className="about-faq border-t border-line py-8 sm:py-10 bg-transparent"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400 block mb-2">
              Common Questions
            </span>
            <h2
              id="about-faq-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-line rounded-2xl border border-line bg-surface shadow-xs overflow-hidden">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex min-h-12 cursor-pointer items-center gap-3 px-5 py-4 text-sm font-semibold text-ink hover:bg-canvas-alt/60 transition-colors">
                  <ChevronRight
                    className="faq-chevron size-4 shrink-0 text-brand-600 transition-transform duration-200 group-open:rotate-90"
                    aria-hidden
                  />
                  <span>{item.q}</span>
                </summary>
                <div className="px-5 pb-5 pl-12 text-sm leading-relaxed text-ink-muted text-pretty">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 pb-10 sm:pb-12 bg-transparent">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl border border-line bg-festive-wash shadow-card overflow-hidden">
            <DiagonalCornerBlooms className="text-[#1E40AF]/24 dark:text-[#93C5FD]/36" />
            <div aria-hidden className="relative z-10 h-[3px] w-full bg-festive-ribbon" />
            <div className="relative z-10 p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-7">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
                  Ready to host your next event?
                </h2>
                <p className="mt-2.5 max-w-[58ch] text-sm sm:text-base leading-relaxed text-ink-muted text-pretty">
                  Start free in Organizer Studio for self-serve BDT ticketing, or let Ayojon Managed handle decor, lighting, security, printings, and gate ops end-to-end.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/services"
                    className="btn-aurora inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-5 py-2.5 text-sm font-semibold transition-all"
                  >
                    <span>Start Hosting</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={secondaryHref}
                    className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-200 hover:bg-canvas-alt transition-colors"
                  >
                    {secondaryLabel}
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5 md:border-l md:border-line md:pl-10 space-y-5">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    General &amp; Partnerships
                  </h3>
                  <div className="mt-2 space-y-1.5 text-sm">
                    <p>
                      <a
                        href="mailto:hello@ayojon.select"
                        className="font-semibold text-ink hover:text-brand-700 dark:hover:text-brand-400 break-words transition-colors"
                      >
                        hello@ayojon.select
                      </a>
                    </p>
                    <p>
                      <a
                        href="mailto:partners@ayojon.select"
                        className="font-semibold text-ink hover:text-brand-700 dark:hover:text-brand-400 break-words transition-colors"
                      >
                        partners@ayojon.select
                      </a>
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Coverage
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink text-pretty">
                    Online platform serving events across Bangladesh
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
