"use client";

import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/context/ThemeContext";

// Shared lock covers both the desktop and mobile controls.
let transitioning = false;

export default function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const label = resolved === "dark" ? "Switch to light theme" : "Switch to dark theme";

  async function changeTheme(button: HTMLButtonElement) {
    if (transitioning) return;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      toggle();
      return;
    }
    const root = document.documentElement;
    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);
    root.classList.add("theme-reveal");
    transitioning = true;
    let changed = false;
    const apply = () => {
      if (changed) return;
      changed = true;
      flushSync(toggle);
    };
    try {
      const transition = document.startViewTransition(apply);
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
    <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={event => void changeTheme(event.currentTarget)}>
      <Moon aria-hidden="true" className="theme-moon h-5 w-5" />
      <Sun aria-hidden="true" className="theme-sun h-5 w-5" />
    </button>
  );
}
