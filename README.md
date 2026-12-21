# Ayojon (আয়োজন)

**All-in-One Event Discovery, Ticketing & Managed Event Management Platform**  
Solely developed by **Sameul Hasan** · Parent Company: **[PipraLab](https://pipralab.com)** (`pipralab.com`)

---

## Overview

**Ayojon** (`ayojon.select`) connects event attendees, university clubs, and organizers across Bangladesh in a unified web platform built with **React, TypeScript, Tailwind CSS v4, and Firebase**.

### Core Modules
- **Event Discovery (`/`, `/events`, `/events/:slug`):** Featured carousel, responsive live search, `Trending & Campus Gatherings` (with Bangla Alpona filter pills), `University & Campus Fest Hub`, and detailed event schedules.
- **MFS & Card Ticketing (`/events/:slug/checkout`, `/wallet`, `/tickets/:id`):** Support for bKash, Nagad, Rocket, and Cards in BDT (`5%` self-serve / `10%` managed commission, `0%` free events, `৳0` attendee fee), paired with single-use cryptographic QR passes and offline-ready gate verification (`/scanner`).
- **Ayojon Managed Event Firm (`/services`, `/partners`):** Full-service event production (venue decoration, stage lighting & AV, security, tables/chairs, printings, ticket keeping & gate maintenance) with an interactive BDT Quotation Builder (`12%` standard / `8%` Campus & Enterprise management fee, transparent extra charges, `30% / 50% / 20%` milestones). (`/venues` redirects to `/services`.)
- **Role-Based Studios (`DashboardShell`):**
  - **Organizer Studio (`/organizer`):** 6-step event builder, ticket tier management, custom CNAME subdomains, UTM campaign tracking, and registration analytics.
  - **Provider Studio (`/provider`):** Incoming RFQ pipeline, itemized BDT quotation builder, confirmed bookings, and listing management.
  - **Sponsor Marketplace (`/sponsor`):** Browse event sponsorship opportunities and manage brand proposals.
  - **Super Admin Console (`/admin`):** Role upgrade approvals, user management, payment verification, moderation, and audit logs.
- **AI Event Planner (`/ai-event-assistant`):** Conversational event budgeting, timeline planning, and venue brief assistant.

---

## Design System — MagicPath Sapphire + Bangla Alpona Edition v2.0

- **Brand Palette & Aurora:** Sapphire Soft Gradient (`#60A5FA → #3B82F6 → #1E40AF`), Pure Monochrome Light (`#FFFFFF`) & Dark (`#09090B`) surfaces, site-wide `AuroraBackdrop`, and Bangla *Alpona* (`আল্পনা`) geometric patterns (`src/components/ui/AlponaPattern.tsx`).
- **Typography:** `Plus Jakarta Sans` (UI & headings), `Hind Siliguri` (Bangla), `JetBrains Mono` (tabular metrics & code).
- **Documentation & Visuals:**
  - [`documentation/BRAND_GUIDELINES.md`](documentation/BRAND_GUIDELINES.md) — Brand identity, color tokens, Aurora & Alpona system, and visual showcase.
  - [`documentation/PAGE_STRUCTURE_AND_COMPONENTS.md`](documentation/PAGE_STRUCTURE_AND_COMPONENTS.md) — Page-by-page structure and component registry with screenshots.
  - [`documentation/DESIGN_JOURNAL.md`](documentation/DESIGN_JOURNAL.md) — Chronological update journal and final locked style snapshot.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Typecheck & build production bundle
npm run typecheck && npm run build

# 5. Preview production build locally
npm run preview -- --port 4173 --host 127.0.0.1
```

---

## Author & Parent Company

- **Author:** Sameul Hasan
- **Parent Company:** [PipraLab](https://pipralab.com) (`https://pipralab.com`)
- **Repository:** [`sameul-hasan/ayojon-re`](https://github.com/sameul-hasan/ayojon-re)
