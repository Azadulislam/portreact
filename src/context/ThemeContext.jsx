/**
 * Light/dark theme, persisted in `localStorage`.
 *
 * Order of precedence:
 *   1. an explicit choice the visitor already made (`devfolio.theme`);
 *   2. the OS preference on the first visit (`prefers-color-scheme`).
 *
 * `index.html` stamps the same decision onto `<html>` before React mounts, so
 * there is no flash of the wrong theme during hydration (FT-1). This provider
 * keeps `data-theme`, `localStorage` and the `theme-color` meta tag in sync
 * from then on.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { STORAGE_KEYS, readItem, writeItem } from "../utils/storage";

const ThemeContext = createContext(null);

const MEDIA_QUERY = "(prefers-color-scheme: dark)";

function systemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light";
}

function initialTheme() {
  const stored = readItem(STORAGE_KEYS.theme);
  return stored === "light" || stored === "dark" ? stored : systemTheme();
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  // Reflect the choice on <html>, persist it and tint the browser chrome.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    writeItem(STORAGE_KEYS.theme, theme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#100f0e" : "#fbfaf8");
  }, [theme]);

  // Follow the OS while the visitor has not made an explicit choice.
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia(MEDIA_QUERY);
    const onChange = (event) => {
      const stored = readItem(STORAGE_KEYS.theme);
      if (stored !== "light" && stored !== "dark") {
        setTheme(event.matches ? "dark" : "light");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      setTheme,
      toggleTheme,
    }),
    [theme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside <ThemeProvider>.");
  }
  return context;
}
