"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { isTheme, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

interface ThemeContextValue {
  theme: Theme;
  mounted: boolean;
  setTheme: (nextTheme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyThemeToDocument(theme: Theme, withTransition: boolean): void {
  const root = document.documentElement;

  if (withTransition) {
    root.classList.add("theme-transitioning");
    window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 240);
  }

  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

function resolveInitialTheme(): Theme {
  if (typeof document !== "undefined") {
    const attrTheme = document.documentElement.dataset.theme;
    if (isTheme(attrTheme)) {
      return attrTheme;
    }
  }
  return "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(resolveInitialTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const resolved = resolveInitialTheme();
    setThemeState(resolved);
    setMounted(true);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");

    const handleSystemChange = (event: MediaQueryListEvent) => {
      try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (isTheme(saved)) {
          return;
        }
      } catch {
        // Ignore storage errors in restricted environments
      }
      const next: Theme = event.matches ? "light" : "dark";
      applyThemeToDocument(next, true);
      setThemeState(next);
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) {
        applyThemeToDocument(event.newValue, true);
        setThemeState(event.newValue);
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    applyThemeToDocument(nextTheme, true);
    setThemeState(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, mounted, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
}
