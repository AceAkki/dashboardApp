import { readTheme, type ThemeId } from "@/global/theme";

// Every colour in the app comes from here. There are six palettes; the one saved in Settings -> System -> Theme
// is picked ONCE when the app starts (so a new theme applies after a restart).
// Every palette must have the same keys: `ColorSet` is taken from the first one and the others are checked against it.
// `primary` must stay a 6-digit #RRGGBB: the app adds alpha digits to it ("80", "33", "B3").
//
// Beyond the usual names, these are for the "HUD" bars and buttons:
//   chrome / onChrome / onChromeDim  the nav bar and the status strip: background, active colour, inactive colour
//   action / actionHover / textOnAction  the filled primary button: fill, pressed fill, label colour
//   focusFill  the tint of a focused text field      line  a thin row divider (widgets)
// On the dark themes chrome is the screen colour and action is the accent, so nothing looks different there.

const ctos = {
  // 1. NEUTRALS (ctOS Dark UI Canvas & Tactical Wireframes)
  background: "#04080B", // ctOS Deep Navy/Black Canvas
  surface: "#0A1318", // ctOS Surveillance Panel & Window Fill
  border: "#12313A", // Tactical Grid Line & HUD Border Outline

  // Text Hierarchy
  textPrimary: "#D7F6FB", // Clear White for Profiler Headers & Target Names
  textSecondary: "#6C8F97", // ctOS Metadata Gray (IP Address, Threat Level labels)
  textMuted: "#3B5A63", // Encrypted Stream & Inactive Logs
  textOnPrimary: "#000000", // Dark Text for High-Visibility Buttons

  // 2. BRAND & ACTIONS (DedSec Cyan & ctOS Interactive Signals)
  primary: "#00E5FF", // DedSec / Profiler Glitch Cyan (Main Interactive Focus)
  primaryHover: "#5CF0FF", // Active Pulse / Hover Cyan
  primarySoft: "#00E5FF1F", // Subtle Signal Glow Wash (10% Opacity)

  secondary: "#12313A", // Tactical Gunmetal Gray for Secondary Controls
  secondarySoft: "#0B1C22", // Sub-panel & Inactive Node Container

  tertiary: "#FF0055", // DedSec Magenta/Pink (Glitch Effects & Rogue Nodes)

  // 3. SEMANTIC / FUNCTIONAL (ctOS Threat Engine & System Alerts)
  success: "#3DFFA0", // Node Compromised / System Breach Success
  successSoft: "#00FF661A", // Authorized Access Glow

  warning: "#FFB800", // ctOS Search Zone / Suspicious Activity (Amber Yellow)
  warningSoft: "#FFB8001A", // Search Radius Overlay

  danger: "#FF3B5C", // Threat Level High / CTOS Enforcer Alert (Vibrant Crimson)
  dangerSoft: "#FF00001A", // High Alert Zone Wash

  info: "#00A3FF", // Surveillance Feed & Data Stream Stream
  infoSoft: "#00A3FF1A", // Data Feed Highlight Tint

  // 4. DATA VISUALIZATION (ctOS Network Topology & Profiler Graphs)
  chart1: "#00F0FF", // Signal Cyan (Primary Network Node)
  chart2: "#FF0055", // DedSec Rogue Traffic
  chart3: "#FFB800", // Threat Radius / Search Overlay
  chart4: "#6366F1", // ctOS Infrastructure / Blume Server
  chart5: "#00FF66", // Compromised Sub-routine

  // 5. HUD BARS & BUTTONS (nav bar, status strip, filled primary button, focus tint, divider)
  chrome: "#04080B", // Nav bar and status strip fill
  onChrome: "#00E5FF", // Active icon / label on the bar
  onChromeDim: "#6C8F97", // Inactive icon / label on the bar
  action: "#00E5FF", // Filled primary button
  actionHover: "#5CF0FF", // Filled primary button while pressed
  textOnAction: "#000000", // Label on the filled primary button
  focusFill: "#0A282F", // Text field tint while focused
  line: "#0E2028", // Thin row divider (widgets)
};
// ^ CTOS is the original look: ctOS deep navy canvas, DedSec cyan accent.

export type ColorSet = { [K in keyof typeof ctos]: string };

export const PALETTES: Record<ThemeId, ColorSet> = {
  ctos,
  matrix: {
    background: "#010401",
    surface: "#020D04",
    border: "#005A12",
    textPrimary: "#8CFFA6",
    textSecondary: "#1FB43C",
    textMuted: "#0C6A1E",
    textOnPrimary: "#000000",
    primary: "#00FF41",
    primaryHover: "#5CFF84",
    primarySoft: "#00FF411F",
    secondary: "#003B0C",
    secondarySoft: "#03140A",
    tertiary: "#9DFF00",
    success: "#5CFF9D",
    successSoft: "#00FF661A",
    warning: "#FFB800",
    warningSoft: "#FFB8001A",
    danger: "#FF3B5C",
    dangerSoft: "#FF00001A",
    info: "#2DE0C0",
    infoSoft: "#2DE0C01A",
    chart1: "#00FF41",
    chart2: "#FF3B5C",
    chart3: "#FFB800",
    chart4: "#2DE0C0",
    chart5: "#9DFF00",
    chrome: "#010401",
    onChrome: "#00FF41",
    onChromeDim: "#1FB43C",
    action: "#00FF41",
    actionHover: "#5CFF84",
    textOnAction: "#000000",
    focusFill: "#032A0F",
    line: "#052A10",
  },
  amber: {
    background: "#0B0804",
    surface: "#141008",
    border: "#3A2A12",
    textPrimary: "#FBEBD7",
    textSecondary: "#97836C",
    textMuted: "#63503B",
    textOnPrimary: "#000000",
    primary: "#FFB000",
    primaryHover: "#FFC94D",
    primarySoft: "#FFB0001F",
    secondary: "#3A2A12",
    secondarySoft: "#1E1608",
    tertiary: "#FF5A1F",
    success: "#3DFFA0",
    successSoft: "#00FF661A",
    warning: "#FF7A00",
    warningSoft: "#FF7A001A",
    danger: "#FF3B5C",
    dangerSoft: "#FF00001A",
    info: "#4DA3FF",
    infoSoft: "#4DA3FF1A",
    chart1: "#FFB000",
    chart2: "#FF5A1F",
    chart3: "#FF7A00",
    chart4: "#4DA3FF",
    chart5: "#3DFFA0",
    chrome: "#0B0804",
    onChrome: "#FFB000",
    onChromeDim: "#97836C",
    action: "#FFB000",
    actionHover: "#FFC94D",
    textOnAction: "#000000",
    focusFill: "#2E2008",
    line: "#2A1E0C",
  },
  neon: {
    background: "#0A0409",
    surface: "#130A11",
    border: "#3A1230",
    textPrimary: "#FBD7F0",
    textSecondary: "#A87A9D",
    textMuted: "#633B58",
    textOnPrimary: "#000000",
    primary: "#FF2BD6",
    primaryHover: "#FF6BE6",
    primarySoft: "#FF2BD61F",
    secondary: "#3A1230",
    secondarySoft: "#200B1B",
    tertiary: "#00E5FF",
    success: "#3DFFA0",
    successSoft: "#00FF661A",
    warning: "#FFB800",
    warningSoft: "#FFB8001A",
    danger: "#FF4D4D",
    dangerSoft: "#FF00001A",
    info: "#00A3FF",
    infoSoft: "#00A3FF1A",
    chart1: "#FF2BD6",
    chart2: "#00E5FF",
    chart3: "#FFB800",
    chart4: "#8B5CF6",
    chart5: "#3DFFA0",
    chrome: "#0A0409",
    onChrome: "#FF2BD6",
    onChromeDim: "#A87A9D",
    action: "#FF2BD6",
    actionHover: "#FF6BE6",
    textOnAction: "#000000",
    focusFill: "#33102B",
    line: "#2A0E24",
  },
  light: {
    background: "#E9EFF1",
    surface: "#FFFFFF",
    border: "#9FB5BC",
    textPrimary: "#04141A",
    textSecondary: "#3D5861",
    textMuted: "#7A949C",
    textOnPrimary: "#FFFFFF",
    primary: "#007B90",
    primaryHover: "#0094AB",
    primarySoft: "#007B901F",
    secondary: "#C9D8DC",
    secondarySoft: "#DDE7EA",
    tertiary: "#C4004A",
    success: "#08894E",
    successSoft: "#08894E1A",
    warning: "#B36B00",
    warningSoft: "#B36B001A",
    danger: "#C8102E",
    dangerSoft: "#C8102E1A",
    info: "#0069B8",
    infoSoft: "#0069B81A",
    chart1: "#007B90",
    chart2: "#C4004A",
    chart3: "#B36B00",
    chart4: "#4F46E5",
    chart5: "#08894E",
    chrome: "#06171D",
    onChrome: "#00E5FF",
    onChromeDim: "#6FA3AF",
    action: "#06171D",
    actionHover: "#0B2C36",
    textOnAction: "#00E5FF",
    focusFill: "#D4EEF3",
    line: "#CBD9DD",
  },
  ghost: {
    background: "#000000",
    surface: "#0A0A0A",
    border: "#2B2B2B",
    textPrimary: "#FFFFFF",
    textSecondary: "#9A9A9A",
    textMuted: "#555555",
    textOnPrimary: "#000000",
    primary: "#FFFFFF",
    primaryHover: "#D9D9D9",
    primarySoft: "#FFFFFF1F",
    secondary: "#2B2B2B",
    secondarySoft: "#141414",
    tertiary: "#BDBDBD",
    success: "#5FD39A",
    successSoft: "#00FF661A",
    warning: "#FFB800",
    warningSoft: "#FFB8001A",
    danger: "#FF5470",
    dangerSoft: "#FF00001A",
    info: "#6EA8FF",
    infoSoft: "#6EA8FF1A",
    chart1: "#FFFFFF",
    chart2: "#FF5470",
    chart3: "#FFB800",
    chart4: "#6EA8FF",
    chart5: "#5FD39A",
    chrome: "#000000",
    onChrome: "#FFFFFF",
    onChromeDim: "#9A9A9A",
    action: "#FFFFFF",
    actionHover: "#D9D9D9",
    textOnAction: "#000000",
    focusFill: "#1E1E1E",
    line: "#1E1E1E",
  },
};

// the theme this launch is running with (does not change until the app restarts)
export const ACTIVE_THEME: ThemeId = readTheme();
export const Colors: ColorSet = PALETTES[ACTIVE_THEME];
