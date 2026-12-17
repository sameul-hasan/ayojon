# Aayojon (আয়োজন) — Fresh-Start Bangladeshi UI Redesign & Product Ideation

**Branch:** `redesign/mobbin-bd-ui`

## 1. Mobbin Reference Grounding
Every structural move in this redesign is grounded in inspected Mobbin references:
- **Meetup Discovery ([Mobbin Screen](https://mobbin.com/screens/723561f9-6812-4ec6-969c-fa4c244f7e2f?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp)):** Horizontal scrollable category icon strip with active bottom indicator, compact city/price/sort filter bar, and clean event cards with single status badge + favorite control on the media.
- **Posh Event Hero ([Mobbin Screen](https://mobbin.com/screens/3a4ed956-cc52-4c78-b21e-11b8a5d2fa2c?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp)) & Eventbrite Marketplace Hero ([Mobbin Section](https://mobbin.com/sites/sections/80a5c575-8700-48d1-bad2-63ff87f2cea0?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp)):** Asymmetric 2-column hero pairing clear positioning + search with a live visual event spotlight card above the fold.
- **Eventbrite Checkout & Confirmation ([Mobbin Screen](https://mobbin.com/screens/b73f4809-ee7e-4854-a752-8b56219a45b3?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) & [Mobbin Flow](https://mobbin.com/flows/2cd43d7d-47ab-4634-99a7-632733cc5a74?tab=screens&utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp)):** Two-column ticket stepper + sticky order summary, followed by instant pass access and organizer follow.

## 2. Implemented UI Redesign Moves (`redesign/mobbin-bd-ui`)
1. **Asymmetric Hero + Live Spotlight (`src/pages/HomePage.tsx`):**
   - Replaced text-only centered hero with a 2-column layout showcasing Dhaka/Chattogram/Sylhet/Campus identity (`ঢাকা · চট্টগ্রাম · সিলেট · ক্যাম্পাস · আয়োজন`), compact search bar, Bangladeshi hub quick-chips (`Dhaka`, `Chattogram`, `Sylhet`, `Campus Fest`, `Free Entry`), and a live Spotlight Event Card.
2. **Horizontal Category Icon Strip (`src/components/marketplace/CategoryStrip.tsx`):**
   - Added a Meetup-style scrollable category bar on both `HomePage` and `EventsPage` with active underline and touch-friendly `overscroll-x-contain`.
3. **Decluttered Event Cards (`src/components/marketplace/EventCard.tsx`):**
   - Reduced image overlay clutter from 4 competing badges to a single top-left signal pill + top-right favorite button, using `aspect-[16/10]` media, category eyebrow, `tabular-nums` BDT pricing & `Asia/Dhaka` date formatting, and verified organizer indicator.
4. **Bangladeshi City Hub Quick Filters (`src/pages/EventsPage.tsx`):**
   - Added one-tap city chips (`All`, `Dhaka`, `Chattogram`, `Sylhet`, `Rajshahi`) integrated with URL query parameters.

## 3. Bangladeshi-First Feature Ideation (Next Releases & Future Roadmap)
- **`.edu.bd` University Club Verification & Campus Pass Tier:** Automatic student discount tiers (DIU, DU, BUET, NSU, BRACU, IUT) unlocked via `.edu.bd` email or student ID verification.
- **Squad / Group Ticket Split via bKash & Nagad:** Let 3–5 friends split a group table or concert pass in one link instead of one person paying and collecting manually.
- **Offline-First Gate Scanner Mode:** Pre-cached HMAC QR pass verification for crowded Dhaka auditoriums and university grounds where mobile data drops.
- **Neighborhood & Metro Transit Hints:** Show nearest Dhaka Metro Rail (MRT Line-6) station, rickshaw/bus landmarks (e.g., *Opposite Dhanmondi 27*, *Near TSC*), and parking availability directly on event detail cards.
- **Bilingual Bangla–English Event Cards & AI Concierge:** Toggleable `বাংলা / EN` event summaries and voice/text discovery for local cultural fairs (*Boishakh*, *Boi Mela* side events, folk concerts).
- **Verified Venue & Production Escrow:** Transparent BDT package breakdowns (AC capacity, generator backup kVA, sound/lighting specs) with milestone escrow for organizers.
