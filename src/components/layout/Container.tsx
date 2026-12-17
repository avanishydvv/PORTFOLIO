import React from "react";
import { cn } from "@/lib/cn";
import styles from "./Container.module.css";

export type ContainerSize = "narrow" | "default" | "wide";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "main" | "header" | "footer" | "article";
  size?: ContainerSize;
}

/**
 * Centered layout container enforcing consistent max-widths and responsive gutters.
 */
export function Container({
  as: Component = "div",
  size = "default",
  className,
  children,
  ...rest
}: ContainerProps) {
  return (
    <Component className={cn(styles.container, styles[size], className)} {...rest}>
      {children}
    </Component>
  );
}
