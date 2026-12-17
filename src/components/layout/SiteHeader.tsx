"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NavShell } from "@/components/layout/NavShell";
import { NAV_ITEMS, PORTFOLIO_PROFILE } from "@/data/portfolio";

/**
 * Portfolio navigation header with route awareness and homepage section scroll-spy.
 */
export function SiteHeader({
  brandName = PORTFOLIO_PROFILE.name,
}: {
  brandName?: string;
}) {
  const pathname = usePathname();
  const isProjectRoute = pathname.startsWith("/projects");
  const [activeId, setActiveId] = useState<string>(
    isProjectRoute ? "projects" : "home"
  );

  useEffect(() => {
    if (pathname.startsWith("/projects")) {
      setActiveId("projects");
      return;
    }

    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, [pathname]);

  const navItems = NAV_ITEMS.map((item) => ({
    label: item.label,
    href: item.href,
    active: activeId === item.id,
  }));

  return (
    <NavShell
      brandLabel={brandName}
      brandHref="/#home"
      items={navItems}
    />
  );
}
