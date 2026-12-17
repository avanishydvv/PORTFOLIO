import React from "react";
import { cn } from "@/lib/cn";
import styles from "./SectionHeading.module.css";

export interface SectionHeadingProps {
  as?: "h1" | "h2" | "h3";
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
}

/**
 * Editorial section header with monospace index/eyebrow, balanced title, and optional summary.
 */
export function SectionHeading({
  as: Heading = "h2",
  eyebrow,
  title,
  description,
  align = "left",
  className,
  id,
}: SectionHeadingProps) {
  return (
    <header
      className={cn(styles.root, align === "center" && styles.centered, className)}
    >
      {eyebrow ? (
        <div className={styles.eyebrowRow}>
          <span className={styles.indicator} aria-hidden="true" />
          <span className={styles.eyebrow}>{eyebrow}</span>
        </div>
      ) : null}
      <Heading id={id} className={cn(styles.title, styles[Heading])}>
        {title}
      </Heading>
      {description ? <p className={styles.description}>{description}</p> : null}
    </header>
  );
}
