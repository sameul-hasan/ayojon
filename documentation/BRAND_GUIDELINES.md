# Ayojon — Brand Identity & UI Design Kit

**MagicPath Sapphire Edition · Version 1.0**  
**Website:** `ayojon.select` · **Sole Developer:** Sameul Hasan · **Parent Company:** [PipraLab](https://pipralab.com) (`pipralab.com`)

---

## 01. Brand Foundation
- **Brand Name:** Ayojon
- **Positioning:** A modern event technology platform that makes discovering, planning, organizing, promoting, and attending events easier.
- **Principles:** Simplicity over complexity · Experience over decoration · Accessibility over unnecessary effects · Consistency across all interfaces · Functionality before visual trends.
- **Logo Rule:** No tagline in the logo. Only the Ayojon symbol and Ayojon wordmark.

## 02. Logo Design System
All official logo assets live in `public/` and `public/branding/`:
- **Primary Horizontal (Light):** `public/logo.png`, `public/logo.webp`, `public/branding/ayojon-logo.png`, `public/branding/ayojon-logo.svg`
- **Dark Mode Horizontal:** `public/logo-dark.png`, `public/logo-dark.webp`, `public/branding/ayojon-logo-dark.png`, `public/branding/ayojon-logo-dark.svg`
- **Monochrome Black (Print/Docs):** `public/logo-mono-dark.png`, `public/branding/ayojon-logo-mono-dark.png`
- **Monochrome White (Dark Overlays):** `public/logo-mono-light.png`, `public/branding/ayojon-logo-mono-light.png`
- **Symbol Only & App Icons:** `public/logo-symbol.png`, `public/branding/ayojon-symbol.png`, `public/logo-icon.png` (dark tile), `public/logo-icon-light.png` (light tile), `public/logo-icon-sapphire.png` (Sapphire gradient tile), `public/logo-icon-192.png`, `public/apple-touch-icon.png`, `public/favicon-32x32.png`, `public/favicon.ico`.

## 03. Color System & Design Tokens
- **Primary Sapphire Gradient:** `linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #1E40AF 100%)`
- **Light Mode:** Background `#FFFFFF`, Surface `#FFFFFF`, Secondary `#FAFAFA`, Text `#09090B`, Muted `#71717A`, Border `#E4E4E7`
- **Dark Mode:** Background `#09090B`, Surface `#18181B`, Secondary `#27272A`, Text `#FFFFFF`, Muted `#A1A1AA`, Border `#27272A`, Brand `#60A5FA`
- **Semantic:** Success `#16A34A`, Warning `#F59E0B`, Error `#DC2626`, Info `#3B82F6`
- **Code Tokens:** `src/styles/theme.css`, `src/styles/brand.css`, and `src/design-system/` (`colors.ts`, `typography.ts`, `spacing.ts`, `shadows.ts`, `radius.ts`).

## 04. Typography & Layout
- **Primary Font:** `Plus Jakarta Sans` (400, 500, 600, 700, 800) with `Hind Siliguri` for Bangla and `JetBrains Mono` for tabular/code telemetry.
- **Spacing:** 4px base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`).
- **Radius:** Small button `8px`, Standard button `12px`, Input `10px`, Card `16px`, Large card `20px`, Modal `24px`, Pill `999px`.
- **Event Cards:** Exact `16:9` (`aspect-video`) image ratio, `16px` card radius, minimal shadows.
