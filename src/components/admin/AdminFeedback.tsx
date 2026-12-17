import React from "react";
import { cn } from "@/lib/cn";
import styles from "./AdminUI.module.css";

export interface FeedbackMessage {
  type: "success" | "error" | "info";
  title?: string;
  text: string;
}

export function AdminBanner({ message }: { message: FeedbackMessage | null }) {
  if (!message) return null;

  const variantClass =
    message.type === "success"
      ? styles.bannerSuccess
      : message.type === "error"
      ? styles.bannerError
      : styles.bannerInfo;

  return (
    <div
      role={message.type === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(styles.banner, variantClass)}
    >
      {message.title ? (
        <span className={styles.bannerTitle}>{message.title}</span>
      ) : null}
      <span>{message.text}</span>
    </div>
  );
}
