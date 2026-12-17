import React from "react";
import { cn } from "@/lib/cn";
import styles from "./Surface.module.css";

export interface SurfaceProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article" | "aside";
  level?: 1 | 2;
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
}

const PADDING_CLASS = {
  none: styles.paddingNone,
  sm: styles.paddingSm,
  md: styles.paddingMd,
  lg: styles.paddingLg,
} as const;

/**
 * Elevated architectural surface container with crisp hairline borders.
 */
export function Surface({
  as: Component = "div",
  level = 1,
  padding = "md",
  interactive = false,
  className,
  children,
  ...rest
}: SurfaceProps) {
  return (
    <Component
      className={cn(
        styles.surface,
        level === 1 ? styles.level1 : styles.level2,
        PADDING_CLASS[padding],
        interactive && styles.interactive,
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
