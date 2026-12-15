"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { setTheme } = useTheme();
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
    >
      <span className="hidden dark:block">
        <Sun size={19} />
        <span className="sr-only">Switch to light theme</span>
      </span>
      <span className="dark:hidden">
        <Moon size={19} />
        <span className="sr-only">Switch to dark theme</span>
      </span>
    </button>
  );
}
