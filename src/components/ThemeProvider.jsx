"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  dark: false,
  theme: "light",
  toggle: () => {},
  toggleTheme: () => {},
});

const KEY = "padma_theme_mode";

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = localStorage.getItem(KEY) === "dark";
    } catch {
      saved = false;
    }
    document.documentElement.classList.toggle("dark", saved);
    document.documentElement.style.colorScheme = saved ? "dark" : "light";
    Promise.resolve().then(() => setDark(saved));
  }, []);

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      document.documentElement.style.colorScheme = next ? "dark" : "light";
      try {
        localStorage.setItem(KEY, next ? "dark" : "light");
      } catch {
        /* noop */
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        dark,
        theme: dark ? "dark" : "light",
        toggle,
        toggleTheme: toggle,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
