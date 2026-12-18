/**
 * Ayojon Typography System — MagicPath Sapphire Edition v1.0
 */
export const typography = {
  fonts: {
    sans: "'Plus Jakarta Sans', 'Hind Siliguri', ui-sans-serif, system-ui, sans-serif",
    bangla: "'Hind Siliguri', 'Plus Jakarta Sans', sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  scale: {
    display: { size: "56px", weight: 800, lineHeight: 1.08 },
    h1: { size: "40px", weight: 700, lineHeight: 1.15 },
    h2: { size: "32px", weight: 700, lineHeight: 1.2 },
    h3: { size: "24px", weight: 700, lineHeight: 1.25 },
    h4: { size: "20px", weight: 600, lineHeight: 1.3 },
    bodyLarge: { size: "18px", weight: 400, lineHeight: 1.6 },
    body: { size: "16px", weight: 400, lineHeight: 1.55 },
    bodySmall: { size: "14px", weight: 400, lineHeight: 1.5 },
    caption: { size: "12px", weight: 500, lineHeight: 1.4 },
    button: { size: "14px", weight: 600, lineHeight: 1.2 },
  },
} as const;
