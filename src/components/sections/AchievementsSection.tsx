"use client";

import Image from "next/image";
import React, { useState } from "react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { CertificateModal } from "@/components/ui/CertificateModal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AchievementItem } from "@/data/portfolio";
import type { CertificateRecord } from "@/types/admin";
import styles from "./AchievementsSection.module.css";

export interface AchievementWithAsset {
  achievement: AchievementItem;
  imageSrc: string | null;
}

export interface AchievementsSectionProps {
  items?: AchievementWithAsset[];
  certificates?: CertificateRecord[];
}

function toAchievementItem(cert: CertificateRecord, idx: number): AchievementWithAsset {
  const details: Array<{ label: string; value: string }> = [
    { label: "Issuer", value: cert.issuer },
  ];
  if (cert.duration) {
    details.push({ label: "Duration", value: cert.duration });
  }
  if (cert.issueDate) {
    details.push({ label: "Date / Period", value: cert.issueDate });
  }
  if (cert.description) {
    details.push({ label: "Details", value: cert.description });
  }

  return {
    achievement: {
      id: cert.id,
      index: String(idx + 1).padStart(2, "0"),
      title: cert.title,
      subtitle: cert.subtitle || cert.issuer,
      details,
      assetStem: `assets/certificates/${cert.id}`,
      expectedPathLabel: `public/assets/certificates/${cert.id}.jpg`,
    },
    imageSrc: cert.imageUrl,
  };
}

/**
 * Achievements and certifications showcase with interactive accessible certificate modal.
 */
export function AchievementsSection({
  items,
  certificates,
}: AchievementsSectionProps) {
  const resolvedItems: AchievementWithAsset[] = certificates
    ? certificates.map(toAchievementItem)
    : items ?? [];

  const [selected, setSelected] = useState<AchievementWithAsset | null>(null);

  return (
    <section
      id="achievements"
      className={styles.section}
      aria-labelledby="achievements-heading"
    >
      <Container size="default">
        <div className={styles.stack}>
          <Reveal>
            <SectionHeading
              id="achievements-heading"
              eyebrow="05 / ACHIEVEMENTS & CERTIFICATIONS"
              title="Verified Milestones"
              description="Academic certifications and technical competition recognitions. Select any entry to inspect the full certificate view."
            />
          </Reveal>

          <div className={styles.grid}>
            {resolvedItems.map((entry, idx) => {
              const { achievement, imageSrc } = entry;
              return (
                <Reveal key={achievement.id} delayMs={idx * 60}>
                  <article className={styles.card}>
                    <button
                      type="button"
                      className={styles.previewButton}
                      onClick={() => setSelected(entry)}
                      aria-label={`View full certificate for ${achievement.title}`}
                    >
                      {imageSrc ? (
                        <>
                          <Image
                            src={imageSrc}
                            alt={`${achievement.title} — ${achievement.subtitle} thumbnail`}
                            fill
                            loading="lazy"
                            sizes="(max-width: 767px) 100vw, 560px"
                            className={styles.previewImage}
                          />
                          <span className={styles.previewOverlay}>
                            Inspect Certificate
                          </span>
                        </>
                      ) : (
                        <div className={styles.placeholderPreview}>
                          <div className={styles.placeholderTop}>
                            <span>CERTIFICATE {achievement.index}</span>
                            <span className={styles.placeholderTag}>
                              ASSET PENDING
                            </span>
                          </div>
                          <div>
                            <p className={styles.placeholderTitle}>
                              {achievement.title}
                            </p>
                            <span className={styles.placeholderPath}>
                              Expected: {achievement.expectedPathLabel}
                            </span>
                          </div>
                        </div>
                      )}
                    </button>

                    <div className={styles.content}>
                      <div>
                        <h3 className={styles.title}>{achievement.title}</h3>
                        <p className={styles.subtitle}>{achievement.subtitle}</p>
                      </div>

                      <dl className={styles.detailList}>
                        {achievement.details.map((detail) => (
                          <div key={detail.label} className={styles.detailRow}>
                            <dt className={styles.detailLabel}>{detail.label}</dt>
                            <dd className={styles.detailValue}>{detail.value}</dd>
                          </div>
                        ))}
                      </dl>

                      <div className={styles.cardActions}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(entry)}
                        >
                          View Certificate
                        </Button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Container>

      <CertificateModal
        achievement={selected?.achievement ?? null}
        imageSrc={selected?.imageSrc ?? null}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
