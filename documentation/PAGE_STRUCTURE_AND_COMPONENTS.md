# Ayojon — Page-Wise Structure & Component Registry

**Version:** 2.0 (MagicPath Sapphire + Bangla Alpona Edition) · **Repository:** `sameul-hasan/ayojon-re` (`main`)

---

## 01. Page-Wise Architecture

| Route | Page Component | Purpose & Section Flow |
| :--- | :--- | :--- |
| `/` | `src/pages/HomePage.tsx` | **4-Block Concise Layout:**<br>1. `Hero` Carousel + Responsive `EventSearch` + `JamdaniBorderStrip`<br>2. `Trending & Campus Gatherings` (8-card 2×4 grid + integrated category & quick `AlponaRosette` pills: `All`, `Campus & Uni`, `Tech & AI`, `Cultural & Music`, `Happening Soon`, `Free Entry`, `Dhaka`)<br>3. `University & Campus Fest Hub` (`FolkCampusBlooms` + `RoyalSunburstMedallion goldAccent` for DIU/BUET/DU/NSU/BRACU/SUST/CUET)<br>4. `Power Your Next Gathering with Ayojon` (`FramingAlponaStage` + `JaliVerticalPanel` on Host & Full-Service Event Management cards) |
| `/events` | `src/pages/EventsPage.tsx` | Compact header with `CornerQuarterMandalas` (**A1**), `EventSearch`, and `JamdaniBorderStrip`; single-line scrollable Alpona category rail + compact City/Price/Sort/View toolbar; poster-first `EventCard` grid and matching Sapphire booking-bar List view over `AuroraBackdrop`. |
| `/events/:slug` | `src/pages/EventDetailPage.tsx` | Full event schedule, venue/online details, organizer trust badge, ticket tier selector (`BookingPanel` with `.btn-aurora`), and mobile sticky `.btn-aurora` booking bar over `AuroraBackdrop`. |
| `/services` | `src/pages/EventManagementPage.tsx` | **Unified Hosts & Managed Event Firm Hub:** Interactive 2-tab switcher (`Managed Event Firm` \| `Self-Serve Hosts`, synced with `?role=hosts`).<br>- **Managed Mode:** Hero with `FramingAlponaStage` → 6 Managed Pillars → 3 Tiered Packages → Interactive Quotation & Extra Charges Calculator (`#quote-builder`) → Transparent Commission Schedule (`#extra-charges`).<br>- **Hosts Mode:** Self-serve BDT ticketing (`5%` flat, `0%` free), 6 Host Capabilities, 3-step onboarding, and cross-link to Managed Quotations. (`/partners`, `/host`, `/venues`, `/venues/:slug`, `/event-management` redirect here.) |
| `/about` | `src/pages/AboutPage.tsx` | Transparent sections over `AuroraBackdrop`: `AboutHero` → `AboutMissionSection` → `AboutHowItWorksSection` → `AboutPackagesSection` (`5%` self-serve vs `10%` managed + `12%`/`8%` management fee, `.btn-aurora` CTA) → `AboutCTA` (`.btn-aurora` CTA). |
| `/login` | `src/pages/LoginPage.tsx` | Split auth screen over `AuroraBackdrop` with a Light/Dark adaptive Sapphire showcase card, zero hero eyebrow, and `.btn-aurora` primary submit CTA. |
| `/ai-event-assistant` | `src/pages/AiAssistantPage.tsx` | Conversational AI event planner for BDT budgeting, timelines, and production scope. |
| `/wallet`, `/tickets/:id` | `AttendeeWalletPage`, `TicketDetailPage` | Attendee digital ticket wallet, encrypted offline QR passes, and order receipts. |
| `/organizer`, `/scanner`, `/provider`, `/sponsor`, `/admin` | Role Workspaces | Built on shared `DashboardShell` (`#09090B` dark sidebar, Sapphire active states, `SapphireTrendChart`, and Managed Event Production callout in `OrganizerWorkspaceView`). |

---

## 02. Core Component Registry

| Component | Path | Key Features & Visual Behavior |
| :--- | :--- | :--- |
| **`AuroraBackdrop`** | `src/components/layout/AuroraBackdrop.tsx` | Root fixed `z-0` ambient backdrop combining 3 drifting Sapphire radial orbs and the **Enhanced B2** (`ayojon-jamdani-b2`) Jamdani Star-Floral & *Nakshi* SVG lattice (`8%` Light / `14%` Dark opacity). |
| **`AlponaPattern`** | `src/components/ui/AlponaPattern.tsx` | Shape-matched Bangla festival patterns including the approved **A-Mix** side/corner suite (`CornerQuarterMandalas` A1, `SideEdgeFloralRosette` A2, `DiagonalCornerBlooms` A3) alongside `JamdaniBorderStrip`, `JaliVerticalPanel`, `RoyalSunburstMedallion`, and `AlponaRosette`. |
| **`Navbar`** | `src/components/layout/Navbar.tsx` | Translucent glass header (`bg-canvas/75 backdrop-blur-xl`), active **Bangla Alpona pill** (`rounded-full` + `AlponaMandala` + `✦`), minimal icon dock with hover tooltips, frosted utility pill (theme toggle + My Tickets + notifications), and Aurora Glow `Get tickets` CTA. |
| **`EventSearch`** | `src/components/marketplace/EventSearch.tsx` | SPA client-side navigation (`useNavigate`), live autocomplete dropdown from `usePublicCatalog()` with keyboard `ArrowUp/Down/Enter/Escape`, inline `×` clear button, and mobile `grid-cols-2` Location + Date pairing (`0px` overflow at `390px`). |
| **`EventCard`** | `src/components/marketplace/EventCard.tsx` | Poster-first `aspect-[4/4.1]` floating card with top-left Month/Day(Range) overlay in `Asia/Dhaka`, clean single-line meta row, and detached Sapphire gradient booking bar with `AlponaMandala` watermark. |
| **`CategoryCard`** | `src/components/marketplace/CategoryCard.tsx` | Monochrome/Sapphire category tile with `AlponaMandala` corner watermark illuminating on hover. |
| **`PublicFooter`** | `src/components/layout/PublicFooter.tsx` | Restored Ayojon 6-column footer with `AlponaDivider`, SSLCommerz verified payment methods banner (`/ssl.png`), and Bangladesh City Skyline (`/city1.png`). |
| **`DashboardShell` & `SapphireTrendChart`** | `src/components/layout/DashboardShell.tsx`, `src/components/ui/SapphireTrendChart.tsx` | Unified `#09090B` dark sidebar + responsive drawer + zero-dependency SVG Sapphire area chart for all role dashboards. |

---

## 03. Page Visual Reference

### Explore Events (`/events`)
![Explore Events Light](./visuals/events-light.png)

### Managed Event Management & Quotation Builder (`/services`)
![Event Management Light](./visuals/services-light.png)
![Event Management Dark](./visuals/services-dark.png)

### Power Your Next Gathering & Restored Footer (`/`)
![Power Your Next Gathering](./visuals/gathering-light.png)
![Restored Ayojon Footer](./visuals/footer-light.png)
