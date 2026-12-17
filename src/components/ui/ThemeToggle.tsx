"use client";

import React from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import styles from "./ThemeToggle.module.css";

export interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Accessible dark/light theme switch with zero initial-render icon mismatch.
 */
export function ThemeToggle({ className, showLabel = true }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();

  const ariaLabel = mounted
    ? theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(styles.toggle, className)}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.iconSlot} aria-hidden="true">
        {/* Sun icon shown in dark mode (action: switch to light) */}
        <svg
          className={styles.iconSun}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        {/* Moon icon shown in light mode (action: switch to dark) */}
        <svg
          className={styles.iconMoon}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </span>
      {showLabel ? (
        <>
          <span className={styles.labelDark}>Dark</span>
          <span className={styles.labelLight}>Light</span>
        </>
      ) : null}
    </button>
  );
}
