"use client";

import React, { useEffect, useRef, useState } from "react";

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Delay before starting transition, in milliseconds */
  delayMs?: number;
  /** Vertical travel distance in pixels */
  distancePx?: number;
  /** Whether to trigger only on first entry into viewport */
  once?: boolean;
  /** IntersectionObserver threshold */
  threshold?: number;
  /** Render immediately visible without hiding above-the-fold content on initial paint */
  immediate?: boolean;
}

/**
 * Lightweight, reduced-motion-safe entrance animation wrapper.
 * Falls back cleanly to static visibility if prefers-reduced-motion is active.
 */
export function Reveal({
  children,
  className,
  delayMs = 0,
  distancePx = 12,
  once = true,
  threshold = 0.12,
  immediate = false,
  style,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(node);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, once, threshold]);

  const motionVars = {
    "--reveal-delay": `${delayMs}ms`,
    "--reveal-distance": `${distancePx}px`,
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      data-reveal={visible ? "visible" : "hidden"}
      className={className}
      style={motionVars}
      {...rest}
    >
      {children}
    </div>
  );
}
