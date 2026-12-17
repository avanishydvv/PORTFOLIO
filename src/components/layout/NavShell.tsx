"use client";

import React, { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { Container } from "@/components/layout/Container";
import { StyledLink } from "@/components/ui/Link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import styles from "./NavShell.module.css";

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavShellProps {
  brandLabel: string;
  brandHref?: string;
  items?: NavItem[];
  rightSlot?: React.ReactNode;
}

/**
 * Sticky architectural navigation bar with responsive mobile drawer and theme toggle.
 */
export function NavShell({
  brandLabel,
  brandHref = "/",
  items = [],
  rightSlot,
}: NavShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <Container size="default" className={styles.inner}>
        <NextLink href={brandHref} className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          <span>{brandLabel}</span>
        </NextLink>

        {items.length > 0 ? (
          <nav className={styles.desktopNav} aria-label="Primary navigation">
            {items.map((item) => (
              <StyledLink
                key={item.href}
                href={item.href}
                variant="nav"
                active={item.active}
              >
                {item.label}
              </StyledLink>
            ))}
          </nav>
        ) : null}

        <div className={styles.actions}>
          {rightSlot}
          <ThemeToggle />
          {items.length > 0 ? (
            <button
              ref={menuBtnRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              >
                {menuOpen ? (
                  <path d="M18 6 6 18M6 6l12 12" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          ) : null}
        </div>
      </Container>

      {items.length > 0 && menuOpen ? (
        <div id="mobile-nav-panel" className={styles.mobilePanel}>
          <Container size="default">
            <nav className={styles.mobileList} aria-label="Mobile navigation">
              {items.map((item) => (
                <NextLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    styles.mobileLink,
                    item.active && styles.mobileLinkActive
                  )}
                >
                  <span>{item.label}</span>
                  {item.active ? (
                    <span className={styles.mobileDot} aria-hidden="true" />
                  ) : null}
                </NextLink>
              ))}
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
