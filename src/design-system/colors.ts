/**
 * Ayojon Color System — MagicPath Sapphire Edition v1.0
 * Core identity: Sapphire Soft Gradient + Pure Monochrome.
 */
export const colors = {
  brand: {
    50: "#EFF6FF",
    100: "#DBEAFE",
    200: "#BFDBFE",
    300: "#60A5FA",
    400: "#60A5FA",
    500: "#3B82F6",
    600: "#2563EB",
    700: "#1D4ED8",
    800: "#1E40AF",
    900: "#1E3A8A",
  },
  neutral: {
    50: "#FAFAFA",
    100: "#F4F4F5",
    200: "#E4E4E7",
    300: "#D4D4D8",
    400: "#A1A1AA",
    500: "#71717A",
    600: "#52525B",
    700: "#3F3F46",
    800: "#27272A",
    900: "#18181B",
    950: "#09090B",
  },
  gradients: {
    primary: "linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #1E40AF 100%)",
    soft: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)",
    dark: "linear-gradient(135deg, #09090B 0%, #0F172A 55%, #1E3A8A 100%)",
  },
  semantic: {
    success: "#16A34A",
    warning: "#F59E0B",
    error: "#DC2626",
    info: "#3B82F6",
  },
  themes: {
    light: {
      background: "#FFFFFF",
      surface: "#FFFFFF",
      surfaceSecondary: "#FAFAFA",
      foreground: "#09090B",
      muted: "#71717A",
      border: "#E4E4E7",
    },
    dark: {
      background: "#09090B",
      surface: "#18181B",
      surfaceSecondary: "#27272A",
      foreground: "#FFFFFF",
      muted: "#A1A1AA",
      border: "#27272A",
      brandPrimary: "#60A5FA",
    },
  },
} as const;
