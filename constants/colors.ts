const shared = {
  teal: "#0D9488",
  tealLight: "#14B8A6",
  tealDark: "#0F766E",
  coral: "#F97066",
  coralLight: "#FCA5A1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

const light = {
  ...shared,
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceHover: "#F1F5F9",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  slate: "#64748B",
  slateLight: "#94A3B8",
  slatePale: "#CBD5E1",
  headerGradient: ["#E0F2F1", "#F0FDFA", "#F8FAFC"] as string[],
  tint: shared.teal,
  tabIconDefault: "#94A3B8",
  tabIconSelected: shared.teal,
  headerBtnBg: "rgba(13,148,136,0.08)",
  progressTrackBg: "rgba(13,148,136,0.12)",
  searchBg: "#F1F5F9",
  backdropBg: "rgba(0,0,0,0.35)",
  statusBarStyle: "dark" as const,
};

const dark = {
  ...shared,
  background: "#0B0F19",
  surface: "#151B2B",
  surfaceHover: "#1C2438",
  textPrimary: "#E8ECF4",
  textSecondary: "#8C96AB",
  textMuted: "#505B70",
  border: "#232D42",
  borderLight: "#1C2438",
  slate: "#64748B",
  slateLight: "#505B70",
  slatePale: "#2A3550",
  headerGradient: ["#0D1A1A", "#0F1620", "#0B0F19"] as string[],
  tint: shared.tealLight,
  tabIconDefault: "#505B70",
  tabIconSelected: shared.tealLight,
  headerBtnBg: "rgba(20,184,166,0.12)",
  progressTrackBg: "rgba(20,184,166,0.15)",
  searchBg: "#1C2438",
  backdropBg: "rgba(0,0,0,0.55)",
  statusBarStyle: "light" as const,
};

export type Theme = typeof light;

export default { light, dark };
