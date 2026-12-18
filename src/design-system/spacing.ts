/**
 * Ayojon Spacing & Layout System (4px base grid)
 */
export const spacing = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
} as const;

export const containers = {
  desktop: "1200px",
  contentMax: "1280px",
  wideDesktop: "1440px",
} as const;

export const breakpoints = {
  mobile: "0px",
  tablet: "640px",
  desktop: "1024px",
  large: "1280px",
  extraLarge: "1536px",
} as const;
