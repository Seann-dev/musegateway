import { useLayoutEffect, useState } from "react";

export type Theme = "system" | "light" | "dark";
const themeKey = "muse2gate_theme";
const legacyThemeKey = "muse_connect_theme";

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage may be blocked. Keep the selection for this session.
  }
}

/** Single Arsip palette with light / dark / system modes. */
export function useTheme() {
  const [theme, updateTheme] = useState<Theme>(() => {
    const saved = readPreference(themeKey) ?? readPreference(legacyThemeKey);
    return saved === "light" || saved === "dark" ? saved : "system";
  });
  const [scheme] = useState(() => matchMedia("(prefers-color-scheme: dark)"));
  const [systemDark, setSystemDark] = useState(scheme.matches);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useLayoutEffect(() => {
    const onChange = () => setSystemDark(scheme.matches);
    scheme.addEventListener("change", onChange);
    return () => scheme.removeEventListener("change", onChange);
  }, [scheme]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  function setTheme(next: Theme) {
    updateTheme(next);
    savePreference(themeKey, next);
  }

  return {
    theme, setTheme, resolvedTheme,
    toggleDarkMode: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
  };
}
