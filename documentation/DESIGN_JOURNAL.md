# Ayojon — Design & Product Update Journal

This journal tracks every visual, architectural, and business-model update on `redesign/mobbin-bd-ui` (pushed to `ayojon-re/main`) alongside the **Final Locked Style**.

---

## Final Locked Style Snapshot (Current Production)

| Dimension | Final Decision |
| :--- | :--- |
| **Color & Theme** | **MagicPath Sapphire Edition** (`#60A5FA → #3B82F6 → #1E40AF`) over Pure Monochrome Light (`#FFFFFF`) and Dark (`#09090B` / `#18181B`) |
| **Ambient Canvas** | Site-wide **Sapphire Aurora** (`AuroraBackdrop`) + subtle `.bg-alpona-tile` geometric *alpona* lattice |
| **Navbar** | Translucent glass header, **Bangla Alpona (*আল্পনা*) active pill** (`AlponaMandala` + `✦`), icon-only inactive dock with tooltips, frosted utility pill, Aurora Glow `Get tickets` CTA |
| **Search Bar** | Responsive `390px`–`1440px` layout (mobile 2-col Location + Date), SPA `useNavigate()`, live `usePublicCatalog()` suggestions dropdown |
| **Event Cards** | Poster-first floating `aspect-[4/4.1]` card, top-left Month/Day(Range) overlay, single-line location/time row, detached Sapphire gradient `Book now →` bar |
| **Homepage Focus** | Hero Carousel + Search → 8-card `Trending & Campus Gatherings` (Alpona filter pills) → `Browse by Category` → **University & Campus Fest Hub** (`CampusAlponaPattern`) → `Power Your Next Gathering` |
| **Footer** | Restored original Ayojon 6-column layout with `AlponaDivider`, SSLCommerz banner (`/ssl.png`), and Bangladesh City Skyline (`/city1.png`) |
| **Core Service Model** | Standalone `/venues` withdrawn & redirected to `/services` (**Ayojon Managed Event Firm** with itemized quotation calculator & extra charges) |
| **Pricing & Cut** | **Ticketing:** `5%` self-serve · `10%` managed · `0%` free events · `৳0` attendee fee.<br>**Management Fee:** `12%` standard · `8%` Campus/Enterprise.<br>**Milestones:** `30%` lock date → `50%` 7d before → `20%` post-event settlement. |

---

## Chronological Update Log

### 2026-12-24 — Signature Boarding Pass & Print Ticket Redesign (`TicketDetailPage`, `TicketPrintActions`, `TicketCard`, `ticket-pass-png`, `brand.css`)
- **Hybrid Cover Photo + Pure Graphic Print (`TicketDetailPage.tsx`, `brand.css`):** Screen header blends the Event Cover Photo + framed thumbnail with the MagicPath Sapphire scrim (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`); `@media print` hides photos for ink-saving pure-graphic Sapphire A4 printing and adds a `✂ Cut along this dotted line` + **Gate & Entry Guidelines** + **Official Order Receipt** block.
- **1-Tap PNG Export (`src/lib/ticket-pass-png.ts`, `TicketPrintActions.tsx`):** Added client-side 2× Retina (`1080×1520`) `<canvas>` PNG pass generator (`Save Pass Image (PNG)`) alongside `Print / Save PDF`, `.ics`, `Google Calendar`, and `Copy Link`. Added preview-only `/tickets/demo` on localhost/preview tunnels.

### 2026-12-24 — Final Polish Sweep (2027 Event Dates, `/venues` Cleanup, `404`/`401`/`403` & Dark Contrast) (`6670a8f`)
- **Upcoming 2027 Event Dates (`seed.ts`):** Shifted seeded event `starts_at`/`ends_at` timestamps from `2026-` to `2027-` so live end-to-end **Checkout (`/events/:slug/checkout`)** works without hitting `"Sales Have Ended"`.
- **Link & Brand Hygiene:** Redirected leftover `/venues` links (`MobileNavigation`, `OrganizerWorkspaceView`, `ProviderWorkspaceView`, `HostVendorsLandingPage`) to `/services`, and normalized user-facing `"Aayojon"` strings to `"Ayojon"`.
- **`NotFoundPage`, `AccessDeniedView` & Admin Payout Card:** Upgraded `404` and `401`/`403`/`SUSPENDED` cards to `bg-transparent` + `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` + `.btn-aurora`, and fixed dark-mode contrast on `SuperAdminConsolePage`'s `Organizer Net Payouts` box.

### 2026-12-24 — Pages 14 & 15 Finalized (`ProviderWorkspaceView` `/provider` & `SponsorMarketplace` `/sponsor`) — **All 15 Pages Complete** (`42062b0`)
- **Production & Supply Studio (`/provider`):** Renamed from `Provider Studio` to `Production & Supply Studio`, replaced withdrawn `/venues` link with `/services` (`Managed Firm Hub`), upgraded `.btn-aurora` `Prepare Quotation` CTA, frosted `tabular-nums` KPIs, and `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` RFQ callout.
- **Sponsor Hub (`/sponsor`):** Removed legacy `"Aayojon Sponsor Marketplace"` eyebrow pill, added `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` Hero, upgraded the 8-tab bar to a single-line `AlponaRosette` + `.btn-aurora` pill rail, and made notices Light/Dark safe.

### 2026-12-24 — Page 13 Finalized (`SuperAdminConsolePage` `/admin`) (`91d864d`)
- **Governance Overview Default (`SuperAdminConsolePage.tsx`):** Reordered sidebar so `Overview` is first and default, displaying **4 clickable frosted KPI cards** → **Platform Governance Overview** (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`) → **2-column `SapphireTrendChart` + Live Pending Actions Queue** (`DiagonalCornerBlooms` **A3**).
- **Sapphire & Dark Mode Polish:** Upgraded `Sync DB` and queue CTAs to `.btn-aurora`, made all workflow alerts and notice banners Light/Dark safe, and aligned copy with `Production / Supply Partner`.

### 2026-12-24 — Page 12 Finalized (`ProfilePage` `/profile`) (`0ede617`)
- **Unified Hero & 3-Tab Alpona Switcher (`ProfilePage.tsx`):** Added Profile Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, Sapphire fallback avatar, workspace pills, Sign Out) + 3-tab `AlponaRosette` pill switcher (`Personal Info` | `Payouts` | `Role Upgrades`) with zero-overflow `grid-cols-3` mobile layout.
- **Managed Firm Role Alignment & Clean Avatar Toggle:** Replaced standalone `"Venue Partner — List halls & venues"` with `Production / Supply Partner` (`AV, decor, stage & venue ops`), tucked `Change photo URL / presets` behind a collapsible toggle, and upgraded all primary CTAs to `.btn-aurora`.

### 2026-12-24 — Page 11 Finalized (`CheckInScannerPage` `/scanner` & `CheckInScanner`) (`1d1dfb2` / `2985d90`)
- **Mobile-First Gate Cockpit (`CheckInScannerPage.tsx`, `CheckInScanner.tsx`):** Switched to `bg-transparent` over `AuroraBackdrop`, removed the duplicate sub-header bar, and built a unified Gate Terminal Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, 3 `tabular-nums` KPIs, Event selector).
- **3-Tab Alpona Switcher & Sapphire Viewfinder:** Organized into `Scanner` | `Recent Check-Ins` | `Door Payments` (`AlponaRosette` pills), with a glowing Sapphire camera viewfinder (`DiagonalCornerBlooms` **A3**), `.btn-aurora` `Start Camera Scanner`, and Light/Dark-safe `ADMIT` / `DUPLICATE` / `DENIED` verdict banners.

### 2026-12-24 — Page 10 Finalized (`OrganizerWorkspacePage` `/organizer` & `DashboardShell`) (`a64aada`)
- **Shared `DashboardShell` Upgrade:** Added `JamdaniBorderStrip` below the `#09090B` sidebar logo header, upgraded active sidebar nav items to `.btn-aurora` + `AlponaRosette`, and switched the main workspace canvas to `bg-transparent` over `AuroraBackdrop` with frosted `backdrop-blur-xl` headers.
- **Organizer Studio Restructuring (`OrganizerWorkspaceView.tsx`):** Renamed `Venues & RFQs` → `Managed RFQs`, streamlined primary sidebar to 8 items (moving `Sponsors` to a header shortcut), removed redundant non-Overview banners/KPI strips, and rebuilt `Overview` as **4 tabular KPI cards** → **Studio Quick Actions** (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`) → **Sapphire Trend Chart + Pending Payment Verifications Queue** (`DiagonalCornerBlooms` **A3**).

### 2026-12-22 — Page 9 Finalized (`CheckoutPage` `/events/:slug/checkout` & `CheckoutFlow`) (`f522713`)
- **3-Step Express Flow (`CheckoutFlow.tsx`):** Streamlined the 5-step checkout into `1. Tickets & Details` → `2. Payment` → `3. Confirmed Pass`, with a unified Sapphire/Alpona header (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`), live `15:00` seat-hold countdown pill, and sticky Order Summary (`DiagonalCornerBlooms` **A3**, collapsible `Have a promo code?` toggle).
- **BD Payment & Preview Testing:** Styled bKash, Nagad, and Card/SSLCommerz tiles with 1-tap merchant number & reference copy, TrxID verification form, `.btn-aurora` primary CTAs, and an `Instant Test Confirm` button visible on localhost/preview tunnels.

### 2026-12-22 — Page 8 Finalized (`AttendeeWalletPage` `/wallet` & `TicketDetailPage` `/tickets/:id`) (`90820e3`)
- **Unified Wallet (`AttendeeWalletPage.tsx`, `AttendeeWallet.tsx`):** Removed duplicate sub-header and added `<PublicFooter />`; built unified Wallet Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, no eyebrow pill, 3 `tabular-nums` KPIs) and single-line 5-tab `AlponaRosette` pill rail (`Passes` | `Saved` | `Orders` | `Profile` | `Security`). Replaced legacy `pink` accents, `"Aayojon"` typos, and `bg-brand-600` buttons with Sapphire + `.btn-aurora`.
- **Boarding-Pass QR Cards & Dedicated Pass (`TicketCard.tsx`, `BookingHistory.tsx`, `TicketDetailPage.tsx`):** Redesigned `TicketCard` with Sapphire hairline, `DiagonalCornerBlooms` (**A3**), dashed perforated divider, and pure-white scannable QR frames in both Light and Dark modes; replaced broken `/logo.png` in `TicketQrModal` with `<Logo />`; upgraded `TicketDetailPage` (`/tickets/:id`) from purple to MagicPath Sapphire (`CornerQuarterMandalas` **A1** + `JamdaniBorderStrip`).

### 2026-12-22 — Page 7 Finalized (`LoginPage` `/login`) (`f2182b6`)
- **Live Event Photography Visual (`LoginPage.tsx`):** Added high-resolution live festival stage photography inside both the desktop Light/Dark Sapphire showcase (`aspect-[16/10]`, `DiagonalCornerBlooms` **A3**, `JamdaniBorderStrip`) and a compact mobile banner (`aspect-[16/7]`).
- **Alpona Switcher & Clean Copy:** Upgraded `Sign In` / `Create Account` to the unified `AlponaRosette` pill switcher, kept Google Sign-In prominent above the email form with `.btn-aurora` submit CTA, and removed withdrawn `Venue Partner` / `Sponsor` copy.

### 2026-12-22 — Page 6 Finalized (`AiAssistantPage` `/ai-event-assistant`) (`cecab73`)
- **Transparent Aurora Workspace (`AiAssistantPage.tsx`, `AIAssistantWidget.tsx`):** Switched to `bg-transparent` over `AuroraBackdrop`, added `CornerQuarterMandalas` (**A1**) to the centered welcome card and `DiagonalCornerBlooms` (**A3**) to the guest sign-in card, and upgraded the Send button to `.btn-aurora`.
- **Updated BD Starters & RFQ Handoff:** Replaced legacy venue-booking prompts with 4 Bangladesh Campus/Managed Firm starter cards and added a 1-click `Send Plan to Live RFQ →` action pill below AI responses.

### 2026-12-22 — Page 5 Finalized (`AboutPage` `/about`) & Focused `Host` Hub (`d214c2c`)
- **Upgraded `/about` (`AboutHero`, `AboutHowItWorksSection`, `AboutPackagesSection`):** Added `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` to `AboutHero`, replaced orange RFQ badges with Monochrome/Sapphire `Managed Event Firm RFQs`, upgraded `AboutHowItWorksSection` to an animated `.flow-dash` 3-tab `AlponaRosette` timeline (`Attendees` | `Self-Serve Hosts` | `Managed Firm`), and combined the 4 Hosting Plans with the Unified Self-Serve vs. Managed Pricing Matrix on `/about#pricing`.
- **Streamlined `/services` (`Host`):** Removed the duplicate `#pricing-matrix` table from `EventManagementPage.tsx` and linked straight to `/about#pricing`, keeping `/services` focused on the Parallel Host Gateway, Dual Workflows, Live RFQ System, and Supply Partner modal.

### 2026-12-22 — Page 4 Upgraded to Parallel `Host` Hub (`d5bffdd`)
- **1-Word Navbar Rename (`Navbar.tsx`):** Renamed `"Event Management"` to `"Host"` for cleaner navigation and broader clarity across both self-serve organizers and managed event requests.
- **Parallel Architecture (`EventManagementPage.tsx`):** Replaced the hidden tab switcher with side-by-side `Apply as an Organizer` and `Request Managed Event` cards, added an animated 5-stage Dual-Workflow Visualizer (`.flow-dash`), persisted Live RFQ Tracker (`AYJ-RFQ-...` in `localStorage`), full Pricing Comparison Matrix, and a secondary Supply Partner modal strip (Venue Owners / Managers / Brokers / AV Crews).

### 2026-12-22 — Page 4 Finalized: Compact `/services` Hub & Integrated Preset Calculator (`80d9e9c`)
- **Compact Hero (`EventManagementPage.tsx`):** Upgraded the mode switcher to the unified `AlponaRosette` pill rail, added a 3-metric trust strip, `CornerQuarterMandalas` (**A1**), and `JamdaniBorderStrip`.
- **Streamlined Managed Flow:** Tightened the 6 Pillars into a compact 3×2 bento, folded the 3 Package Presets into interactive selector cards directly above `#quote-builder`, added `DiagonalCornerBlooms` (**A3**) to the sticky BDT Breakdown card, and added `SideEdgeFloralRosette` (**A2**) to the Hosts-mode upgrade banner.

### 2026-12-22 — Page 3 Finalized: Split `4:5` Hero, Alpona Pill Tabs & Live-Subtotal `BookingPanel` (`dfccd35`)
- **Split 2-Column Hero (`EventDetailPage.tsx`):** `4:5` poster left (Month/Day + countdown overlay) + Title, Date/Venue cards, `.btn-aurora` `Select Tickets`, `Share`, and `Favorite` right, framed by `CornerQuarterMandalas` (**A1**) and `JamdaniBorderStrip`.
- **Interactive Alpona Pill Tabs + Horizontal Organizer Card:** Replaced long single-scroll sections with `Overview`, `Schedule`, `Venue & Map`, and `Policy` tabs, placing the horizontal `Hosted By` trust card inside `Overview` so the sticky right rail is 100% `BookingPanel`.
- **Live Subtotal `BookingPanel` (`BookingPanel.tsx`):** Added remaining-seats count per tier, `৳0 Attendee Fee` badge, and live total inside the `.btn-aurora` CTA.

### 2026-12-22 — Unified 3-Block Homepage Hub (`3139a6f`)
- **Combined Campus Hub + Gathering CTA (`HomePage.tsx`):** Merged the Campus Fest Hub and `Power Your Next Gathering with Ayojon` into one compact Block 3 with `CornerQuarterMandalas` (**A1**), an integrated Campus Utshob strip (`SideEdgeFloralRosette` **A2**), and tightened 2-column Host & Managed Event Firm cards (no `bg-dot-matrix`, no eyebrow subtitle).

### 2026-12-22 — Page 3 Redesign (`EventDetailPage`) & Clean Aurora Backdrop (`6594877`)
- **Removed Full-Page Background Pattern:** Removed the repeating `#ayojon-jamdani-b2` SVG tile from `AuroraBackdrop.tsx` and `.bg-alpona-tile` from `brand.css`, leaving only the clean Sapphire Aurora orbs over Pure Monochrome (`#FFFFFF` / `#09090B`) while keeping the side/corner **A-Mix** card motifs (`CornerQuarterMandalas`, `SideEdgeFloralRosette`, `DiagonalCornerBlooms`).
- **Wide Cinematic `21:9` Hero:** Replaced the small left-rail square poster with a full-width `21:9` cover poster stage featuring top-left Month/Day overlay, category/featured pills, countdown badge, and `JamdaniBorderStrip` base.
- **Sticky Right `BookingPanel` Rail:** Moved `BookingPanel` + `Hosted By` card into a sticky 5-col right rail with `DiagonalCornerBlooms` (**A3**), `.btn-aurora` primary CTA, and Dark/Light adaptive bKash/Nagad/Rocket/Cards trust strip; removed amber partner badges in favor of Monochrome + Sapphire.

### 2026-12-22 — Page 2 Redesign: `EventsPage` (`/events`) (`d899d40`)
- **Header:** Compact header with `CornerQuarterMandalas` (**A1**), `EventSearch`, and `JamdaniBorderStrip` over `AuroraBackdrop` (zero hero eyebrow).
- **Single-Line Filter Rail:** Replaced multi-row `CategoryStrip` + City/Price rows with a single-line horizontally scrollable Alpona category rail matching `HomePage` + compact City select, Price segmented pill, Cards/List toggle, and Sort select.
- **Poster-First List View:** Upgraded list rows to match `EventCard` with poster date overlays, detached Sapphire booking bars, `RoyalSunburstMedallion` corner watermarks, and `.btn-aurora` CTAs.

### 2026-12-22 — Approved A-Mix Side/Corner Motifs & Enhanced B2 Global Backdrop (`5f8fdcb`)
- **Global Backdrop (`AuroraBackdrop.tsx`):** Replaced `.bg-alpona-tile` with the approved **Enhanced B2** (`ayojon-jamdani-b2` 96×96 seamless SVG tile featuring interlocking octagonal *nakshi* bevels, 8-point Jamdani star-flowers with inner veins, and 4-petal *phul* corner rosettes at `8%` Light / `14%` Dark opacity).
- **Side & Corner A-Mix (`AlponaPattern.tsx`):** Added `CornerQuarterMandalas` (**A1 Enhanced** — Hero & Managed Firm cards), `SideEdgeFloralRosette` (**A2 Enhanced** — Campus Fest Hub & wide banners), and `DiagonalCornerBlooms` (**A3 Enhanced** — Login showcase & About CTA panels), with zero centered patterns behind headings.

### 2026-12-22 — Dark Mode Luminous Sapphire `.btn-aurora` & Pattern Contrast Upgrade (`72abed5`)
- **Highlighted `.btn-aurora` in Dark Mode:** Upgraded dark-mode `.btn-aurora` (`brand.css`) from muted `#0f172a` to a luminous Sapphire gradient (`#60A5FA → #3B82F6 → #1D4ED8`) with crisp `#BFDBFE` rim highlight and Sapphire glow so `Get tickets`, `Book now →`, and primary CTAs pop vividly on dark surfaces.
- **Boosted Dark Mode Patterns & Cards:** Brightened `.bg-alpona-tile` (`#93C5FD` at `0.14` backdrop opacity), `JamdaniBorderStrip`, `FolkCampusBlooms`, `RoyalSunburstMedallion`, `FramingAlponaStage`, `JaliVerticalPanel`, and Homepage card/pill borders in Dark Mode.

### 2026-12-22 — Site-Wide `.btn-aurora`, Light-Adaptive Login & Transparent Backdrop Rollout (`2610560`)
- **Updated:** Propagated `.btn-aurora` to primary CTAs across `EventsPage`, `EventDetailPage`, `BookingPanel`, `EventManagementPage`, `AboutPackagesSection`, `AboutCTA`, and `LoginPage`.
- **Fixed:** Replaced the hardcoded dark `bg-sapphire-dark` showcase card on `LoginPage` with a Light/Dark adaptive Sapphire gradient surface, removed its `"Ayojon · আয়োজন"` eyebrow, and updated copy to reflect the Managed Event Firm pivot.
- **Backdrop Consistency:** Switched root wrappers on `EventsPage`, `EventDetailPage`, `AboutPage`, `LoginPage`, `CheckoutPage`, `AttendeeWalletPage`, and `ProfilePage` to `bg-transparent` so `AuroraBackdrop` shows cleanly site-wide.

### 2026-12-22 — Single-Line Filter Bar & Intricate Pure Monochrome Patterns (`7643fbe`)
- **Fixed Responsiveness:** Converted the `Trending & Campus Gatherings` filter pills to a single-line horizontally scrollable pill rail (`38px` height across `390px`, `796px`, and `1440px`) with `View all →` aligned cleanly on the heading row.
- **Removed Gold & Upgraded Patterns:** Removed all `#F59E0B` gold accents in favor of Pure Monochrome + Sapphire, and upgraded `AlponaRosette`, `JaliVerticalPanel`, `FramingAlponaStage`, `RoyalSunburstMedallion`, `FolkCampusBlooms`, and `CampusAlponaPattern` to denser, finer, compact filigree geometry.

### 2026-12-22 — Unified `/services` Hub & Campus Pill Removal (`5b9049e`)
- **Combined:** Merged `/partners` (`HostVendorsLandingPage`) and `/services` (`EventManagementPage`) into one unified **Hosts & Event Management** hub at `/services` with an interactive `Managed Event Firm` | `Self-Serve Hosts` switcher (`?role=hosts`). `/partners`, `/host`, `/venues`, `/venues/:slug`, and `/event-management` all redirect cleanly to `/services`.
- **Removed:** Removed the `✦ Campus Utshob & University Clubs` eyebrow pill above `<h2>` in the Campus Fest Hub on `HomePage.tsx`.
- **Fixed:** Synced `.dark` class in `src/lib/theme.ts` and made `Host & Publish Your Event` + `Quotation Breakdown` cards Light-adaptive (`ae6602f`).

### 2026-12-21 — 6-Pattern Bangla Festival System, Unified `.btn-aurora`, Dark Mode Fix & 4-Block Homepage (`485abb0`)
- **Added 6 Shape-Matched Patterns (`src/components/ui/AlponaPattern.tsx`):** `JamdaniBorderStrip` (horizontal rails), `JaliVerticalPanel` (vertical card rails), `FramingAlponaStage` (open-center showcase framing), `RoyalSunburstMedallion` (square/round focal accents with subtle Festival Gold `#F59E0B`), `FolkCampusBlooms` (opposite diagonal corner blooms), and `AlponaRosette` (compact pills & badges).
- **Unified `.btn-aurora` & Fixed Dark Mode:** Added `@custom-variant dark` in `src/styles/theme.css` so all `dark:` utilities follow the theme toggle, made page sections translucent over `AuroraBackdrop`, and applied `.btn-aurora` across Navbar, Hero, Search, EventCard, Campus Hub, Services, Partners, and About CTAs.
- **4-Block Homepage:** Integrated category pills (`Campus & Uni`, `Tech & AI`, `Cultural & Music`) into `Trending & Campus Gatherings` and removed the redundant `Browse by Category` row.

### 2026-12-21 — Remove Hero Eyebrow Pill Subtitles (`1015d69`)
- **Removed:** Eyebrow pill subtitles above `<h1>` in Hero sections (`"New · Ayojon Managed Event Firm"` on `/services`, `"Live Discovery · আয়োজন"` on `/events`, `"Ayojon for Hosts & Partners · আয়োজন"` on `/partners`).
- **Rule Recorded:** Added **Hero & Footer Cleanliness Rule** to `BRAND_GUIDELINES.md` — never place eyebrow pill subtitles in Hero or Footer sections.

### 2026-12-21 — Bangla Alpona Pattern System, Campus Fest Hub & Homepage Declutter (`1fb5088`)
- **Added:** `src/components/ui/AlponaPattern.tsx` (`AlponaMandala`, `AlponaDivider`, `CampusAlponaPattern`) and `.bg-alpona-tile` in `AuroraBackdrop`.
- **Updated:** Applied *alpona* motifs to `Navbar`, `CategoryCard`, `EventCard`, `PublicFooter`, and `/services` Hero.
- **Decluttered `HomePage.tsx`:** Removed duplicate `Happening Soon` 6-card wall, `NearYou` GPS radar, and redundant Hero Quick Hubs + live Dhaka clock; merged into an 8-card `Trending & Campus Gatherings` grid with Alpona filter pills (`All`, `Campus & Uni`, `Happening Soon`, `Free Entry`, `Online`, `Dhaka`) and added the **University & Campus Fest Hub**.

### 2026-12-21 — Bangla Alpona Active Navbar Pill (`e76d4f2`)
- **Removed:** Semicircular ticket-stub cutout notches from the active navigation button.
- **Added:** Rounded Sapphire pill with an 8-petal Bangladeshi *alpona* lotus watermark and `✦` festive accent.

### 2026-12-21 — Managed Event Firm Pivot & Restored Footer (`5b3b2a0`)
- **Withdrawn:** Standalone Venue Booking flow (`/venues`, `/venues/:slug` now redirect to `/services`).
- **Added:** `src/pages/EventManagementPage.tsx` (`/services`) with 6 managed production pillars, 3 tiered packages, interactive itemized BDT Quotation Builder, extra charges (`Overtime`, `Urgent <48h`, `Out-of-Dhaka`), and `30% / 50% / 20%` deposit milestones.
- **Restored:** Original `PublicFooter` with `/ssl.png` SSLCommerz banner and `/city1.png` Bangladesh City Skyline (removing the copied Tickify ticket-stub layout).
- **Updated:** `Navbar`, `HomePage`, `HostVendorsLandingPage`, `OrganizerWorkspaceView`, `AboutHero`, and `AboutPackagesSection` to announce the Managed Event Firm and locked `5%` / `10%` + `12%` / `8%` pricing.

### 2026-12-21 — Site-Wide Sapphire Aurora & Reference-Inspired Navbar (`26cdd56`)
- **Added:** `AuroraBackdrop.tsx` and `.ayojon-aurora-orb` animations in `brand.css` mounted globally in `App.tsx`, plus translucent glass `Navbar` with minimal icon dock, frosted utility pill, and glossy Aurora CTA.

### 2026-12-21 — Poster-First Event Cards (`61b1527`) & Responsive Live Search (`6000ae8`)
- **Redesigned:** `EventCard.tsx` to poster-first floating cards with `aspect-[4/4.1]` media, top-left date overlay, and detached Sapphire gradient booking bar.
- **Upgraded:** `EventSearch.tsx` with SPA `useNavigate()`, live `usePublicCatalog()` suggestions, keyboard navigation, and zero-overflow `390px` mobile layout.

### 2026-12-18 — MagicPath Sapphire Design Kit v1.0 & Cleanup (`57d265b` – `38429ed`)
- **Adopted:** MagicPath Sapphire Edition v1.0 (`Plus Jakarta Sans`, official `Ayojon` letterized logo suite in `public/` and `public/branding/`, `DashboardShell`, `SapphireTrendChart`, `/partners` landing page).
- **Removed:** Lab report / `/present*` pages, `CategoryStrip`, `MoodPlannerBar`, `Explore Local Hubs`, and UI footer/hero attribution text (retaining sole developer **Sameul Hasan** & parent company **PipraLab** in `README.md` and `BRAND_GUIDELINES.md`).

---

## Visual Verification Snapshots

| Surface | Light Mode | Dark Mode |
| :--- | :---: | :---: |
| **Homepage** | ![Home Light](./visuals/home-light.png) | ![Home Dark](./visuals/home-dark.png) |
| **Event Management (`/services`)** | ![Services Light](./visuals/services-light.png) | ![Services Dark](./visuals/services-dark.png) |

---

## Template for Future Journal Entries

```markdown
### YYYY-MM-DD — Short Title (`<commit-hash>`)
- **Added / Updated:** ...
- **Removed / Withdrawn:** ...
- **Visuals:** `./visuals/<screenshot>.png`
```
