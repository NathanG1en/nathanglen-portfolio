"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";
export type AccentMode = "forest" | "clay";

interface ThemeContextValue {
  theme: ThemeMode;
  accent: AccentMode;
  toggleTheme: () => void;
  setAccent: (accent: AccentMode) => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  accent: "forest",
  toggleTheme: () => {},
  setAccent: () => {},
  mounted: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [accent, setAccentState] = useState<AccentMode>("forest");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("portfolio-theme") as ThemeMode | null;
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initialTheme: ThemeMode =
        savedTheme === "dark" || savedTheme === "light"
          ? savedTheme
          : prefersDark
            ? "dark"
            : "light";

      const savedAccent = localStorage.getItem("portfolio-accent") as AccentMode | null;
      const initialAccent: AccentMode =
        savedAccent === "clay" || savedAccent === "forest" ? savedAccent : "forest";

      setTheme(initialTheme);
      setAccentState(initialAccent);
      document.documentElement.classList.toggle("dark", initialTheme === "dark");
      document.documentElement.setAttribute("data-accent", initialAccent);
    } catch {
      // Ignore storage errors in restricted environments
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const setAccent = (next: AccentMode) => {
    setAccentState(next);
    document.documentElement.setAttribute("data-accent", next);
    try {
      localStorage.setItem("portfolio-accent", next);
    } catch {
      // ignore
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, accent, toggleTheme, setAccent, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
