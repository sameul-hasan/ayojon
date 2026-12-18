# Ayojon (আয়োজন)

**All-in-One Event Discovery, Venue Marketplace & Ticketing Platform**  
Solely developed by **Sameul Hasan** · Parent Company: **[PipraLab](https://pipralab.com)** (`pipralab.com`)

---

## Overview

**Ayojon** (`ayojon.select`) connects event attendees, organizers, auditoriums, production vendors, and sponsors across Bangladesh in a unified web platform built with **React, TypeScript, Tailwind CSS v4, and Firebase**.

### Core Modules
- **Event Discovery (`/`, `/events`, `/events/:slug`):** Featured carousel, location/date/category search, local city hubs (Dhaka, Chattogram, Sylhet, Campus Fest), and detailed event schedules.
- **MFS & Card Ticketing (`/events/:slug/checkout`, `/wallet`, `/tickets/:id`):** Support for bKash, Nagad, Rocket, and Cards in BDT, paired with single-use cryptographic QR passes and offline-ready gate verification (`/scanner`).
- **Partner Venue & Vendor Marketplace (`/venues`, `/venues/:slug`, `/partners`):** Curated auditoriums, convention halls, and production services with direct organizer-to-partner RFQs, itemized quotations, and date locking.
- **Role-Based Studios (`DashboardShell`):**
  - **Organizer Studio (`/organizer`):** 6-step event builder, ticket tier management, custom CNAME subdomains, UTM campaign tracking, and registration analytics.
  - **Provider Studio (`/provider`):** Incoming RFQ pipeline, itemized BDT quotation builder, confirmed bookings, and listing management.
  - **Sponsor Marketplace (`/sponsor`):** Browse event sponsorship opportunities and manage brand proposals.
  - **Super Admin Console (`/admin`):** Role upgrade approvals, user management, payment verification, moderation, and audit logs.
- **AI Event Planner (`/ai-event-assistant`):** Conversational event budgeting, timeline planning, and venue brief assistant.

---

## Design System — MagicPath Sapphire Edition v1.0

- **Brand Palette:** Sapphire Soft Gradient (`#60A5FA → #3B82F6 → #1E40AF`) + Pure Monochrome Light (`#FFFFFF`) & Dark (`#09090B`) surfaces.
- **Typography:** `Plus Jakarta Sans` (UI & headings), `Hind Siliguri` (Bangla), `JetBrains Mono` (tabular metrics & code).
- **Tokens & Guidelines:** [`src/design-system/`](src/design-system/index.ts), [`src/styles/theme.css`](src/styles/theme.css), [`src/styles/brand.css`](src/styles/brand.css), and [`documentation/BRAND_GUIDELINES.md`](documentation/BRAND_GUIDELINES.md).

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
