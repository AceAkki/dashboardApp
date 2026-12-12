import Storage from "expo-sqlite/kv-store";

// Which colour theme the app uses. The choice is saved with a SYNCHRONOUS store (expo-sqlite kv-store),
// because constants/Colors.ts needs it the moment the app starts, before any async load could finish.
// Changing the theme takes effect the next time the app starts.
// This file must not import Colors.ts (Colors.ts imports this one).

export const THEME_IDS = ["ctos", "matrix", "amber", "neon", "light", "ghost"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const THEME_LABELS: Record<ThemeId, string> = {
  ctos: "CTOS",
  matrix: "MATRIX",
  amber: "AMBER",
  neon: "NEON",
  light: "LIGHT",
  ghost: "GHOST",
};

const KEY = "terminaldeck-theme";

// the saved theme; CTOS when nothing is saved, the value is unknown, or the store can't be read
export function readTheme(): ThemeId {
  try {
    const v = Storage.getItemSync(KEY);
    return THEME_IDS.find((id) => id === v) ?? "ctos";
  } catch {
    return "ctos";
  }
}

export function saveTheme(id: ThemeId): void {
  try {
    Storage.setItemSync(KEY, id);
  } catch {
    // not saved: the app simply keeps the current theme
  }
}
