# Ayojon — Brand Identity & UI Design Kit

**MagicPath Sapphire + Bangla Alpona Edition · Version 2.0**  
**Website:** `ayojon.select` · **Sole Developer:** Sameul Hasan · **Parent Company:** [PipraLab](https://pipralab.com) (`pipralab.com`)

---

## 01. Brand Foundation & Business Model

- **Brand Name:** Ayojon
- **Positioning:** Bangladesh's unified event discovery, self-serve BDT ticketing, and **Managed Event Management Firm** connecting attendees, university clubs, and event hosts.
- **Core Service Pillars:**
  1. **Event Discovery & Self-Serve Ticketing:** `5%` flat commission on paid tickets · `0%` on free events · `৳0` attendee fee.
  2. **Ayojon Managed Event Firm (`/services`):** End-to-end event execution (venue decoration, stage lighting & AV, security & marshals, tables/chairs & seating, printings & supporting materials, ticket keeping & gate maintenance) under one itemized BDT quotation (`10%` flat ticketing commission + `12%` management fee, reduced to `8%` for Campus & Enterprise packages; `30% / 50% / 20%` deposit milestones; transparent Overtime / Urgent `<48h` / Out-of-Dhaka extra charges).
- **Design Principles:** Simplicity over complexity · Cultural warmth without clutter · Experience over decoration · Accessibility (WCAG 2.2 AA) · Consistency across Light and Dark modes.
- **Logo Rule:** Never add a tagline below the logo, and never render text next to the full letterized logo.
- **Hero & Footer Cleanliness Rule:** Never use promotional/eyebrow pill subtitles (e.g., `New · ...`, `Live Discovery · ...`) in Hero or Footer sections; let the main `<h1>` headline lead directly.

---

## 02. Logo Design System

All official logo assets live in `public/` and `public/branding/`:
- **Primary Horizontal (Light):** `public/logo.png`, `public/logo.webp`, `public/branding/ayojon-logo.png`, `public/branding/ayojon-logo.svg`
- **Dark Mode Horizontal:** `public/logo-dark.png`, `public/logo-dark.webp`, `public/branding/ayojon-logo-dark.png`, `public/branding/ayojon-logo-dark.svg`
- **Monochrome Black (Print/Docs):** `public/logo-mono-dark.png`, `public/branding/ayojon-logo-mono-dark.png`
- **Monochrome White (Dark Overlays):** `public/logo-mono-light.png`, `public/branding/ayojon-logo-mono-light.png`
- **Symbol Only & App Icons:** `public/logo-symbol.png`, `public/branding/ayojon-symbol.png`, `public/logo-icon.png` (dark tile), `public/logo-icon-light.png` (light tile), `public/logo-icon-sapphire.png` (Sapphire gradient tile), `public/logo-icon-192.png`, `public/apple-touch-icon.png`, `public/favicon-32x32.png`, `public/favicon.ico`.

---

## 03. Color System, Sapphire Aurora & Bangla Alpona (*আল্পনা*) Patterns

### Palette & Gradients
- **Primary Sapphire Gradient:** `linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #1E40AF 100%)`
- **Soft Sapphire Gradient:** `linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)`
- **Dark Sapphire Gradient:** `linear-gradient(135deg, #09090B 0%, #0F172A 55%, #1E3A8A 100%)`
- **Light Mode:** Background `#FFFFFF`, Surface `#FFFFFF`, Secondary `#FAFAFA`, Text `#09090B`, Muted `#71717A`, Border `#E4E4E7`
- **Dark Mode (`html[data-theme="dark"]`):** Background `#09090B`, Surface `#18181B`, Secondary `#27272A`, Text `#FFFFFF`, Muted `#A1A1AA`, Border `#27272A`, Brand `#60A5FA`
- **Semantic:** Success `#16A34A`, Warning `#F59E0B`, Error `#DC2626`, Info `#3B82F6`
- **Code Tokens:** `src/styles/theme.css`, `src/styles/brand.css`, and `src/design-system/` (`colors.ts`, `typography.ts`, `spacing.ts`, `shadows.ts`, `radius.ts`).

### Site-Wide Sapphire Aurora, `.btn-aurora` & 6-Pattern Bangla Festival System
- **Ambient Backdrop (`src/components/layout/AuroraBackdrop.tsx`):** Mounted once in `src/App.tsx` behind all routes. Combines 3 GPU-accelerated drifting Sapphire aurora orbs (`ayojon-aurora-1`, `ayojon-aurora-2`, `ayojon-aurora-3`, paused under `prefers-reduced-motion`) with a subtle `.bg-alpona-tile` geometric *alpona* lattice (`opacity-[0.045]` Light / `0.06` Dark). Full-page `bg-canvas` / `bg-canvas-alt` sections inside `.ayojon-app-shell` remain transparent/translucent so the Aurora shines visibly across every page.
- **Dark Mode Custom Variant (`src/styles/theme.css`):** Uses `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *, .dark, .dark *));` so all `dark:` utilities respond immediately to the user's Light/Dark theme toggle.
- **Unified Glossy Aurora CTAs (`.btn-aurora` in `src/styles/brand.css`):** Shared across Navbar `Get tickets`, Hero `Get tickets`, `EventSearch` `Search`, `EventCard` `Book now`, Campus Hub `Explore Campus Events`, Managed Firm `Request a Quotation` / `Submit Quotation Request`, and `/about` / `/partners` primary CTAs.
- **6 Shape-Matched Bangla Festival Patterns (`src/components/ui/AlponaPattern.tsx`):**
  1. `JamdaniBorderStrip` *(long horizontal spaces)* — Hero bottom border & Footer framing.
  2. `JaliVerticalPanel` *(tall vertical spaces)* — Side-rails on sticky `Quotation Breakdown` & `Power Your Next Gathering` cards.
  3. `FramingAlponaStage` *(wide open-center stages)* — `Power Your Next Gathering` showcase & `/services` Hero.
  4. `RoyalSunburstMedallion` *(square/round focal spaces)* — `EventCard` booking bar & `Campus Fest Hub` (with subtle Festival Gold `#F59E0B` accent).
  5. `FolkCampusBlooms` *(opposite diagonal corners)* — **University & Campus Fest Hub** in Sapphire + restrained Festival Gold (`#F59E0B`).
  6. `AlponaRosette` *(compact circular pills & badges)* — Active Navbar pill, Homepage filter pills, and `CategoryCard` tiles.

---

## 04. Typography, Spacing & Card System

- **Typography:** `Plus Jakarta Sans` (400–800) for UI & display headings, `Hind Siliguri` for Bangla (`:lang(bn)`), and `JetBrains Mono` for tabular metrics and quotation codes.
- **Spacing & Radii:** `4px` base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`). Radii: `8px` small button, `12px` standard button, `10px` input, `16px` card, `20px` poster/large card, `24px–28px` showcase/modal, `999px` pill.
- **Poster-First Event Card (`src/components/marketplace/EventCard.tsx`):**
  - Floating layout with `aspect-[4/4.1]` (`rounded-[20px]`) full-bleed poster, crisp top-left Month/Weekday + Day/Date-Range overlay (`Asia/Dhaka`), top-right favorite toggle.
  - Single-line truncated title + `Location` / `Time` row.
  - Detached Sapphire gradient booking bar (`Starts from` / `Admission` + `Book now →` CTA) with subtle `AlponaMandala` watermark.

---

## 05. Final Visual Showcase

### Navbar — Bangla Alpona Active Pill & Frosted Utility Dock (Light & Dark)
![Navbar Light](./visuals/navbar-alpona-light.png)
![Navbar Dark](./visuals/navbar-alpona-dark.png)

### Homepage — Light & Dark Over Sapphire Aurora
![Homepage Light](./visuals/home-light.png)
![Homepage Dark](./visuals/home-dark.png)

### University & Campus Fest Hub (Pattern-Driven Bangla Festival Graphic)
![Campus Fest Hub Light](./visuals/campus-hub-light.png)
![Campus Fest Hub Dark](./visuals/campus-hub-dark.png)
