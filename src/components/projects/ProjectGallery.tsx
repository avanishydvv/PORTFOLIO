"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import type { ResolvedProjectScreenshot } from "@/types/project";
import styles from "./ProjectGallery.module.css";

export interface ProjectGalleryProps {
  projectTitle: string;
  screenshots: ResolvedProjectScreenshot[];
}

/**
 * Responsive project screenshot gallery with accessible lightbox viewer.
 * Shows clean documented asset slots when repository screenshots are not yet supplied.
 */
export function ProjectGallery({
  projectTitle,
  screenshots,
}: ProjectGalleryProps) {
  const availableImages = screenshots.filter(
    (item): item is ResolvedProjectScreenshot & { src: string } =>
      Boolean(item.src)
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const activeItem =
    activeIndex !== null ? availableImages[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight" && availableImages.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % availableImages.length
        );
      } else if (event.key === "ArrowLeft" && availableImages.length > 1) {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + availableImages.length) % availableImages.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [activeIndex, availableImages.length]);

  return (
    <>
      <div className={styles.grid}>
        {screenshots.map((slot, idx) => {
          const availableIdx = availableImages.findIndex(
            (img) => img.id === slot.id
          );

          return (
            <figure key={slot.id} className={styles.slotCard}>
              {slot.src ? (
                <button
                  type="button"
                  className={styles.imageButton}
                  onClick={() => setActiveIndex(availableIdx)}
                  aria-label={`Open ${slot.caption} in lightbox`}
                >
                  <Image
                    src={slot.src}
                    alt={`${projectTitle} — ${slot.caption}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 767px) 100vw, 560px"
                    className={styles.image}
                  />
                  <span className={styles.zoomHint}>Expand</span>
                </button>
              ) : (
                <div className={styles.pendingFrame}>
                  <div className={styles.pendingTop}>
                    <span>SLOT 0{idx + 1}</span>
                    <span className={styles.pendingBadge}>SCREENSHOT PENDING</span>
                  </div>
                  <span className={styles.pendingPath}>
                    Expected: {slot.expectedPath}
                  </span>
                </div>
              )}

              <figcaption className={styles.caption}>{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      {activeItem ? (
        <div
          className={styles.backdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveIndex(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            className={styles.dialog}
          >
            <div className={styles.dialogHeader}>
              <h3 id="gallery-lightbox-title" className={styles.dialogTitle}>
                {projectTitle} — {activeItem.caption}
              </h3>

              <div className={styles.dialogActions}>
                {availableImages.length > 1 ? (
                  <>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() =>
                        setActiveIndex(
                          (prev) =>
                            ((prev ?? 0) - 1 + availableImages.length) %
                            availableImages.length
                        )
                      }
                      aria-label="Previous screenshot"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() =>
                        setActiveIndex(
                          (prev) => ((prev ?? 0) + 1) % availableImages.length
                        )
                      }
                      aria-label="Next screenshot"
                    >
                      Next
                    </button>
                  </>
                ) : null}

                <button
                  ref={closeButtonRef}
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close screenshot lightbox"
                >
                  Close
                </button>
              </div>
            </div>

            <div className={styles.dialogBody}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.src}
                alt={`${projectTitle} — ${activeItem.caption}`}
                className={styles.lightboxImage}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
