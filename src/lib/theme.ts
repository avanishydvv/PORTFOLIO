export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "portfolio-theme";

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

/**
 * Blocking inline script executed in <head> before first paint
 * to prevent theme flicker and respect saved or OS preferences.
 */
export const THEME_INIT_SCRIPT = `(function() {
  try {
    var key = "${THEME_STORAGE_KEY}";
    var saved = window.localStorage.getItem(key);
    var theme = saved === "dark" || saved === "light"
      ? saved
      : (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.style.colorScheme = "dark";
  }
})();`;
