"use client";

import { flushSync } from "react-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/context/ThemeContext";
import type { ThemePreference } from "@/lib/theme";

// Shared lock covers both desktop and mobile navigation.
let transitioning = false;

export default function ThemeToggle() {
  const { theme, resolved, setTheme, toggle } = useTheme();
  const label = resolved === "dark" ? "Switch to light theme" : "Switch to dark theme";

  async function changeTheme(button: HTMLButtonElement, preference?: ThemePreference) {
    if (transitioning) return;
    const update = () => preference ? setTheme(preference) : toggle();
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }
    const root = document.documentElement;
    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 1;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);
    root.classList.add("theme-reveal");
    transitioning = true;
    let changed = false;
    const apply = () => {
      if (changed) return;
      changed = true;
      flushSync(update);
    };
    try {
      const transition = document.startViewTransition(apply);
      // A skipped transition can reject ready; the callback still updates the theme.
      void transition.ready.catch(() => {});
      await transition.finished;
    } catch {
      apply();
    } finally {
      root.classList.remove("theme-reveal");
      for (const property of ["--theme-x", "--theme-y", "--theme-radius"]) root.style.removeProperty(property);
      transitioning = false;
    }
  }

  return (
    <div className="theme-controls" role="group" aria-label="Color theme">
      <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={event => void changeTheme(event.currentTarget)}>
        <Moon aria-hidden="true" className="theme-moon h-5 w-5" />
        <Sun aria-hidden="true" className="theme-sun h-5 w-5" />
      </button>
      <button type="button" className="theme-system" aria-label="Use system theme" title="Use system theme" aria-pressed={theme === "system"} onClick={event => {
        if (theme !== "system") void changeTheme(event.currentTarget, "system");
      }}>
        <Monitor aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
