"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./AdminShell.module.css";

interface AdminNavItem {
  label: string;
  href: string;
}

const ADMIN_NAV: AdminNavItem[] = [
  { label: "Overview", href: "/admin" },
  { label: "Profile & About", href: "/admin/profile" },
  { label: "Skills", href: "/admin/skills" },
  { label: "Projects", href: "/admin/projects" },
  { label: "Certificates", href: "/admin/certificates" },
  { label: "Resume", href: "/admin/resume" },
  { label: "Social & Settings", href: "/admin/settings" },
  { label: "Contact Messages", href: "/admin/messages" },
];

export interface AdminShellProps {
  userEmail: string;
  children: React.ReactNode;
}

/**
 * Responsive Admin Dashboard shell with persistent desktop sidebar,
 * mobile navigation drawer, theme toggle, and real Supabase logout.
 */
export function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/admin/login");
    router.refresh();
  };

  const currentItem =
    ADMIN_NAV.find((item) => item.href === pathname) ?? ADMIN_NAV[0];

  const renderNavLinks = (closeOnSelect: boolean) => (
    <nav className={styles.navList} aria-label="Admin sections">
      {ADMIN_NAV.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <NextLink
            key={item.href}
            href={item.href}
            onClick={() => {
              if (closeOnSelect) setDrawerOpen(false);
            }}
            className={cn(styles.navLink, active && styles.navLinkActive)}
          >
            <span>{item.label}</span>
            {active ? (
              <span className={styles.activeDot} aria-hidden="true" />
            ) : null}
          </NextLink>
        );
      })}
    </nav>
  );

  return (
    <div className={styles.shell}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar}>
        <div>
          <div className={styles.sidebarHeader}>
            <NextLink href="/admin" className={styles.brand}>
              <span className={styles.brandDot} aria-hidden="true" />
              <span>Portfolio Admin</span>
            </NextLink>
            <span className={styles.roleSub}>ROLE: ADMIN · SUPABASE</span>
          </div>
          {renderNavLinks(false)}
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.userEmail}>{userEmail}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Signing out..." : "Logout"}
          </Button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className={styles.workspace}>
        <header className={styles.topBar}>
          <div className={styles.topLeft}>
            <button
              ref={menuBtnRef}
              type="button"
              className={styles.menuButton}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <span className={styles.topLabel}>ADMIN / {currentItem.label}</span>
          </div>

          <div className={styles.topRight}>
            <ButtonLink href="/" variant="outline" size="sm">
              View Portfolio
            </ButtonLink>
            <ThemeToggle showLabel={false} />
          </div>
        </header>

        <div className={styles.content}>{children}</div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawerPanel} role="dialog" aria-modal="true" aria-label="Admin navigation">
            <div>
              <div className={styles.drawerTop}>
                <span className={styles.brand}>
                  <span className={styles.brandDot} aria-hidden="true" />
                  <span>Portfolio Admin</span>
                </span>
                <button
                  type="button"
                  className={styles.menuButton}
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close admin menu"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {renderNavLinks(true)}
            </div>

            <div className={styles.sidebarFooter}>
              <span className={styles.userEmail}>{userEmail}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Signing out..." : "Logout"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
