# Ayojon — Page-Wise Structure & Component Registry

**Version:** 2.0 (MagicPath Sapphire + Bangla Alpona Edition) · **Repository:** `sameul-hasan/ayojon-re` (`main`)

---

## 01. Page-Wise Architecture

| Route | Page Component | Purpose & Section Flow |
| :--- | :--- | :--- |
| `/` | `src/pages/HomePage.tsx` | **3-Block Concise Layout:**<br>1. `Hero` Carousel + Responsive `EventSearch` + `JamdaniBorderStrip`<br>2. `Trending & Campus Gatherings` (8-card 2×4 grid + single-line `AlponaRosette` filter rail)<br>3. **Unified Campus, Hosts & Managed Event Hub** (`CornerQuarterMandalas` A1 + integrated Campus Utshob strip with `SideEdgeFloralRosette` A2 + `Host & Publish Your Event` & `Full-Service Event Management` cards with `JaliVerticalPanel` and `.btn-aurora`) |
| `/events` | `src/pages/EventsPage.tsx` | Compact header with `CornerQuarterMandalas` (**A1**), `EventSearch`, and `JamdaniBorderStrip`; single-line scrollable Alpona category rail + compact City/Price/Sort/View toolbar; poster-first `EventCard` grid and matching Sapphire booking-bar List view over `AuroraBackdrop`. |
| `/events/:slug` | `src/pages/EventDetailPage.tsx` | Split 2-col `4:5` poster + summary hero with `CornerQuarterMandalas` (**A1**) & `JamdaniBorderStrip`; interactive `AlponaRosette` pill tabs (`Overview` \| `Schedule` \| `Venue & Map` \| `Policy`) + horizontal Organizer Trust card; 100% sticky `BookingPanel` rail (`DiagonalCornerBlooms` **A3**, live subtotal + `৳0 Attendee Fee` + `.btn-aurora` CTA). |
| `/services` (`Host`) | `src/pages/EventManagementPage.tsx` | **Parallel `Host` Landing & Live RFQ Hub (Navbar: `Host`):**<br>1. Parallel Split Gateway Hero (`Apply as an Organizer` \| `Request Managed Event` side-by-side) + `CornerQuarterMandalas` (**A1**) & `JamdaniBorderStrip`.<br>2. Animated Dual-Workflow Visualizer (`#workflows` with `.flow-dash` SVG connectors).<br>3. Compact 3×2 Production Pillars + Tracked Live RFQ System (`#quote-builder`, `localStorage`, `AYJ-RFQ-...` 4-stage tracker, `DiagonalCornerBlooms` **A3**).<br>4. Optional Supply Partner Strip (`SideEdgeFloralRosette` **A2**) + modal for Venue Owners, Managers, Brokers & AV Crews. *(Detailed pricing tables live on `/about#pricing`.)* |
| `/about` | `src/pages/AboutPage.tsx` | **Story, Animated How-It-Works & Unified Pricing:**<br>`AboutHero` (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`) → `AboutMissionSection` → `AboutHowItWorksSection` (3-tab `AlponaRosette` pill switcher: `Attendees` \| `Self-Serve Hosts` \| `Managed Firm` with `.flow-dash` timeline) → `AboutPackagesSection` (`Basic`/`Promoted`/`Plus`/`Premium` + `+৳500` Spotlight + Unified Self-Serve vs. Managed Pricing Matrix) → `AboutCTA` (`DiagonalCornerBlooms` **A3**). |
| `/login` | `src/pages/LoginPage.tsx` | Split auth screen over `AuroraBackdrop` with live festival stage photography (desktop showcase + mobile banner), `DiagonalCornerBlooms` (**A3**) & `JamdaniBorderStrip`, `AlponaRosette` Sign In / Create Account pill switcher, prominent Google auth, and `.btn-aurora` primary submit CTA. |
| `/ai-event-assistant` | `src/pages/AiAssistantPage.tsx` | Centered conversational AI Event & RFQ Architect (`AIAssistantWidget`) over `AuroraBackdrop` with `CornerQuarterMandalas` (**A1**) welcome card, 4 Bangladesh starter prompts, `.btn-aurora` Send button, and 1-click `Send Plan to Live RFQ →` handoff to `/services#quote-builder`. |
| `/wallet`, `/tickets/:id` | `AttendeeWalletPage`, `TicketDetailPage` | **Digital Ticket Wallet & Admission Passes:**<br>Unified Wallet Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, 3 inline KPI tiles) + single-line 5-tab `AlponaRosette` pill rail (`Passes` \| `Saved` \| `Orders` \| `Profile` \| `Security`) + boarding-pass `TicketCard` (`DiagonalCornerBlooms` **A3**, perforated pure-white QR stub, `.btn-aurora` `Full Pass` & `TicketQrModal`) + MagicPath Sapphire `TicketDetailPage` (`/tickets/:id`) with `CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, and transfer modal. |
| `/events/:slug/checkout` | `CheckoutPage`, `CheckoutFlow` | **3-Step Express Checkout:**<br>Header with `CornerQuarterMandalas` (**A1**), `JamdaniBorderStrip`, live `15:00` seat-hold countdown pill, and 3-step indicator (`1. Tickets & Details` → `2. Payment` → `3. Confirmed Pass`) + bKash/Nagad/SSLCommerz tiles, 1-tap copy & TrxID proof, preview/dev `Instant Test Confirm`, and sticky Order Summary (`DiagonalCornerBlooms` **A3**, collapsible `Have a promo code?`). |
| `/organizer` | `OrganizerWorkspacePage`, `OrganizerWorkspaceView` | **Organizer Studio (`DashboardShell`):**<br>Dark `#09090B` sidebar with `JamdaniBorderStrip` hairline + `.btn-aurora` `AlponaRosette` active items (`Overview`, `My Events`, `Create Event`, `Attendees`, `Orders`, `Analytics & UTM`, `Managed RFQs`, `Domain & Team` + `Sponsors` shortcut). Overview leads with **4 tabular KPI cards** → **Studio Quick Actions** (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`) → **Sapphire Trend Chart + Pending Payment Verifications Queue** (`DiagonalCornerBlooms` **A3**). |
| `/scanner` | `CheckInScannerPage`, `CheckInScanner` | **Mobile-First Gate Check-In Terminal:**<br>Unified Gate Terminal Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, 3 `tabular-nums` KPIs, Event selector) + 3-tab `AlponaRosette` pill switcher (`Scanner` \| `Recent Check-Ins` \| `Door Payments`) + glowing Sapphire QR viewfinder (`DiagonalCornerBlooms` **A3**), `.btn-aurora` `Start Camera Scanner`, and high-contrast `ADMIT` / `DUPLICATE` / `DENIED` verdict banner. |
| `/profile` | `ProfilePage` | **Profile & Role Upgrades:**<br>Unified Profile Hero (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`, avatar, role badge, workspace links, Sign Out) + 3-tab `AlponaRosette` pill switcher (`Personal Info` \| `Payouts` \| `Role Upgrades`) + collapsible photo URL/presets toggle + Managed Firm-aligned role applications (`Organizer`, `Production / Supply Partner`, `Gate Staff`, `Sponsor`). |
| `/admin` | `SuperAdminConsolePage`, `AdminConsole` | **Super Admin Console (`DashboardShell`):**<br>Defaults to `Overview` (`Overview` \| `Role Applications` \| `Database Users` \| `Moderation & Payments` \| `Permissions Matrix` \| `Audit Logs`) with **4 clickable frosted KPI cards** → **Platform Governance Overview** (`CornerQuarterMandalas` **A1**, `JamdaniBorderStrip`) → **Sapphire Activity Snapshot + Live Pending Actions Queue** (`DiagonalCornerBlooms` **A3**). |
| `/provider` | `ProviderWorkspacePage`, `ProviderWorkspaceView` | **Production & Supply Studio (`DashboardShell`):**<br>`Supply Partner` sidebar (`Overview`, `Incoming RFQs`, `Quotation Builder`, `Sent Quotes`, `Bookings`, `Space & Services`, `Inquiries & Chat`) + `Managed Firm Hub` (`/services`) shortcut, frosted `tabular-nums` KPIs, and `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` RFQ callout. |
| `/sponsor` | `SponsorMarketplacePage`, `SponsorMarketplace` | **Sponsor Hub (`DashboardShell`):**<br>`Sponsor Portal` workspace with `CornerQuarterMandalas` (**A1**) + `JamdaniBorderStrip` Hero, single-line `AlponaRosette` 8-tab pill rail (`Overview` \| `Discover Events` \| `Opportunities` \| `My Proposals` \| `Proposal History` \| `Messages` \| `Sponsor Profile` \| `Settings`), and Light/Dark-safe notices. |

---

## 02. Core Component Registry

| Component | Path | Key Features & Visual Behavior |
| :--- | :--- | :--- |
| **`AuroraBackdrop`** | `src/components/layout/AuroraBackdrop.tsx` | Root fixed `z-0` ambient backdrop rendering 3 drifting Sapphire radial orbs over a clean monochrome canvas (no full-page repeating background pattern). |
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
