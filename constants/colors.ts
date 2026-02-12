const palette = {
  teal: "#0D9488",
  tealLight: "#14B8A6",
  tealDark: "#0F766E",
  coral: "#F97066",
  coralLight: "#FCA5A1",
  navy: "#0F172A",
  navyLight: "#1E293B",
  slate: "#64748B",
  slateLight: "#94A3B8",
  slatePale: "#CBD5E1",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceHover: "#F1F5F9",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default {
  light: {
    ...palette,
    tint: palette.teal,
    tabIconDefault: palette.slateLight,
    tabIconSelected: palette.teal,
  },
};
