import { Platform } from "react-native";

const primaryColor = "#00D9FF";
const primaryColorDark = "#00D9FF";
const accentPurple = "#A855F7";
const accentMagenta = "#EC4899";

export const Colors = {
  light: {
    text: "#F0F4F8",
    textSecondary: "#94A3B8",
    buttonText: "#0A0E14",
    tabIconDefault: "#64748B",
    tabIconSelected: primaryColor,
    link: primaryColor,
    backgroundRoot: "#0A0E14",
    backgroundDefault: "#111827",
    backgroundSecondary: "#1E293B",
    backgroundTertiary: "#334155",
    border: "#1E293B",
    success: "#10B981",
    error: "#EF4444",
    hostAlex: accentPurple,
    hostSam: primaryColor,
    userBubble: accentPurple,
    aiBubble: "#1E293B",
    accent: accentMagenta,
    glow: primaryColor,
  },
  dark: {
    text: "#F0F4F8",
    textSecondary: "#94A3B8",
    buttonText: "#0A0E14",
    tabIconDefault: "#64748B",
    tabIconSelected: primaryColor,
    link: primaryColor,
    backgroundRoot: "#0A0E14",
    backgroundDefault: "#111827",
    backgroundSecondary: "#1E293B",
    backgroundTertiary: "#334155",
    border: "#1E293B",
    success: "#10B981",
    error: "#EF4444",
    hostAlex: accentPurple,
    hostSam: primaryColor,
    userBubble: accentPurple,
    aiBubble: "#1E293B",
    accent: accentMagenta,
    glow: primaryColor,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
  chatBubble: 20,
};

export const Typography = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h1: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
