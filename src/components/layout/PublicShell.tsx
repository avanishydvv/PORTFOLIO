"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type { SocialLinkRecord } from "@/types/admin";

export interface PublicShellProps {
  children: React.ReactNode;
  brandName?: string;
  positioning?: string;
  summary?: string;
  email?: string;
  socialLinks?: SocialLinkRecord[];
}

/**
 * Wraps pages with the public portfolio header and footer while keeping /admin
 * routes isolated inside their own dedicated dashboard shell.
 */
export function PublicShell({
  children,
  brandName,
  positioning,
  summary,
  email,
  socialLinks,
}: PublicShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <main id="main-content">{children}</main>;
  }

  return (
    <>
      <SiteHeader brandName={brandName} />
      <main id="main-content">{children}</main>
      <SiteFooter
        name={brandName}
        positioning={positioning}
        summary={summary}
        email={email}
        socialLinks={socialLinks}
      />
    </>
  );
}
