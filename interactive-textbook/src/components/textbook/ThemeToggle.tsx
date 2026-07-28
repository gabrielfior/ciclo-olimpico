import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Toggles data-theme on <html>, overriding the OS preference. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    if (theme) document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const current: Theme =
    theme ??
    (window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light");

  return (
    <button
      className="theme-btn"
      type="button"
      onClick={() => setTheme(current === "dark" ? "light" : "dark")}
      aria-label="Toggle colour theme"
    >
      {current === "dark" ? "☀ Light" : "☾ Dark"}
    </button>
  );
}
