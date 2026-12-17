"use client";

import React, { useEffect, useRef } from "react";
import type { AchievementItem } from "@/data/portfolio";
import styles from "./CertificateModal.module.css";

export interface CertificateModalProps {
  achievement: AchievementItem | null;
  imageSrc: string | null;
  onClose: () => void;
}

/**
 * Accessible modal/lightbox for viewing full achievement certificates.
 */
export function CertificateModal({
  achievement,
  imageSrc,
  onClose,
}: CertificateModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!achievement) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [achievement, onClose]);

  if (!achievement) {
    return null;
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-modal-title"
        className={styles.dialog}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.eyebrow}>
              CERTIFICATE {achievement.index} — {achievement.subtitle}
            </span>
            <h3 id="certificate-modal-title" className={styles.title}>
              {achievement.title}
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close certificate preview"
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

        <div className={styles.body}>
          <div className={styles.imageWrap}>
            {imageSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={imageSrc}
                alt={`${achievement.title} — ${achievement.subtitle} certificate`}
                className={styles.image}
              />
            ) : (
              <div className={styles.missingBox}>
                <span className={styles.missingBadge}>CERTIFICATE IMAGE PENDING</span>
                <p className={styles.missingText}>
                  No replacement certificate has been generated. Place your verified
                  certificate image at the path below to display it here.
                </p>
                <span className={styles.missingPath}>
                  Expected: {achievement.expectedPathLabel}
                </span>
              </div>
            )}
          </div>

          <div className={styles.detailStrip}>
            {achievement.details.map((detail) => (
              <div key={detail.label} className={styles.detailItem}>
                <span className={styles.detailLabel}>{detail.label}</span>
                <span className={styles.detailValue}>{detail.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
