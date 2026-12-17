import React from "react";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import { cn } from "@/lib/cn";
import styles from "./Link.module.css";

export type LinkVariant = "inline" | "muted" | "nav";

export interface StyledLinkProps
  extends NextLinkProps,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof NextLinkProps> {
  variant?: LinkVariant;
  active?: boolean;
  external?: boolean;
}

/**
 * Consistent editorial and navigation link primitive.
 */
export function StyledLink({
  variant = "inline",
  active = false,
  external = false,
  className,
  children,
  ...rest
}: StyledLinkProps) {
  const classes = cn(
    styles.link,
    styles[variant],
    variant === "nav" && active && styles.navActive,
    className
  );

  if (external) {
    return (
      <a
        className={classes}
        target="_blank"
        rel="noopener noreferrer"
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <NextLink className={classes} {...rest}>
      {children}
    </NextLink>
  );
}
