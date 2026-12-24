import { SITE_ORIGIN } from "./seo";

export const HOME_FAQ_SCHEMA: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Ayojon?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ayojon (https://ayojon.select) is Bangladesh's all-in-one event discovery, digital ticketing, and full-service managed event production platform covering campus fests, concerts, hackathons, conferences, and community gatherings.",
      },
    },
    {
      "@type": "Question",
      name: "How much does it cost to host an event on Ayojon?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Self-Serve is ৳0 on free events and 5% on paid tickets (৳0 attendee fee; hosts keep 95%). Ayojon Managed production carries a 12% management fee (8% for verified university clubs and campus events) plus 5% on paid tickets (or 10% with full Ayojon gate & promo).",
      },
    },
    {
      "@type": "Question",
      name: "Which payment methods are supported for ticket checkout in Bangladesh?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ayojon supports checkout in Bangladeshi Taka (BDT) via bKash, Nagad, Rocket, Visa/Mastercard cards, and local internet banking.",
      },
    },
    {
      "@type": "Question",
      name: "How do Ayojon QR admission passes work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Every confirmed ticket issues a tamper-evident SHA-256 QR admission pass in the attendee's Ticket Wallet, with 1-tap PNG pass download for offline mobile access and an A4 print/PDF boarding pass with tear-off order receipt.",
      },
    },
    {
      "@type": "Question",
      name: "Does Ayojon provide end-to-end physical event management?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Ayojon's Full-Service Managed Event Firm handles venue decoration, stage lighting, AV sound, trained security and crowd marshals, seating, printings, ticket keeping, and gate maintenance under a single itemized quotation.",
      },
    },
  ],
};

export const SERVICES_AEO_SCHEMA: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      name: "Ayojon Managed Event Firm & Host Hub",
      url: `${SITE_ORIGIN}/services`,
      email: "hello@ayojon.select",
      areaServed: ["Bangladesh", "Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"],
      description:
        "Self-Serve event ticketing (৳0 free events, 5% paid) and Ayojon Managed production (12% standard / 8% campus fee) covering decor, lighting, AV sound, security, seating, printings, and gate operations.",
      serviceType: [
        "Event Ticketing Platform",
        "Full-Service Event Management",
        "Campus Festival Production",
        "QR Gate Check-In Operations",
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Host & Managed Services", item: `${SITE_ORIGIN}/services` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is the difference between Self-Serve and Ayojon Managed?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Self-Serve lets organizers publish events, sell BDT tickets (৳0 for free events, 5% on paid tickets), and scan QR passes at the gate. Ayojon Managed adds turnkey physical production—decor, lighting, AV sound, security, seating, printings, and gate crew—under one instant quote.",
          },
        },
        {
          "@type": "Question",
          name: "How are Ayojon Managed quotes billed?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ayojon Managed quotes use a 30% booking lock, 50% pre-event setup, and 20% post-event completion milestone schedule, with a 12% management fee (8% for university clubs and campus festivals).",
          },
        },
      ],
    },
  ],
};

export const ABOUT_AEO_SCHEMA: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      name: "About Ayojon",
      url: `${SITE_ORIGIN}/about`,
      description:
        "Learn how Ayojon connects event organizers, attendees, and certified production crews across Bangladesh with transparent BDT ticketing and managed event execution.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE_ORIGIN}/about` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Who is Ayojon built for?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ayojon is built for university clubs, student organizers, concert and festival producers, corporate hosts, and event attendees across Bangladesh.",
          },
        },
        {
          "@type": "Question",
          name: "Which cities does Ayojon serve?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ayojon serves events across Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, and online virtual gatherings nationwide.",
          },
        },
      ],
    },
  ],
};
