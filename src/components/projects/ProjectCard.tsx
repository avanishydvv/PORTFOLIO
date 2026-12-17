"use client";

import Image from "next/image";
import React, { useState } from "react";
import { ProjectMotif } from "@/components/projects/ProjectMotif";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowUpRightIcon, SocialIcon } from "@/components/ui/SocialIcons";
import { cn } from "@/lib/cn";
import type { ResolvedProject } from "@/types/project";
import styles from "./ProjectCard.module.css";

export interface ProjectCardProps {
  project: ResolvedProject;
}

function FlipIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

/**
 * Interactive 3D flip card for portfolio projects with full keyboard, touch,
 * reduced-motion, and screen-reader accessibility.
 */
export function ProjectCard({ project }: ProjectCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const toggleFlip = () => setIsFlipped((prev) => !prev);

  const handleCardSurfaceClick = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) {
      return;
    }
    toggleFlip();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && isFlipped) {
      event.stopPropagation();
      setIsFlipped(false);
    }
  };

  return (
    <div className={styles.perspective} onKeyDown={handleKeyDown}>
      <div className={cn(styles.flipper, isFlipped && styles.flipped)}>
        {/* FRONT FACE */}
        <article
          className={cn(
            styles.face,
            styles.front,
            isFlipped && styles.faceInactive
          )}
          aria-hidden={isFlipped}
          onClick={handleCardSurfaceClick}
        >
          <div className={styles.mediaFrame}>
            {project.thumbnailSrc ? (
              <Image
                src={project.thumbnailSrc}
                alt={`${project.title} — ${project.fullTitle} thumbnail`}
                fill
                loading="lazy"
                sizes="(max-width: 767px) 100vw, (max-width: 1099px) 50vw, 380px"
                className={styles.mediaImage}
              />
            ) : (
              <div className={styles.blueprint}>
                <div className={styles.blueprintTop}>
                  <span className={styles.indexTag}>PROJECT {project.index}</span>
                  <span className={styles.statusTag}>
                    {project.liveDemoUrl ? (
                      <span className={styles.statusDotLive} aria-hidden="true" />
                    ) : null}
                    <span>{project.statusLabel}</span>
                  </span>
                </div>

                <div className={styles.motifCanvas}>
                  <ProjectMotif motif={project.visualMotif} />
                </div>

                <div className={styles.blueprintBottom}>
                  <span className={styles.blueprintHint}>
                    Cover slot: {project.expectedThumbnailPath}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className={styles.frontBody}>
            <div>
              <span className={styles.categoryLine}>{project.category}</span>
              <h3 className={styles.title}>{project.title}</h3>
              <p className={styles.fullName}>{project.fullTitle}</p>
            </div>

            <p className={styles.description}>{project.shortDescription}</p>

            <ul
              className={styles.techList}
              aria-label={`${project.title} key technologies`}
            >
              {project.frontHighlights.map((tech) => (
                <li key={tech} className={styles.techTag}>
                  {tech}
                </li>
              ))}
            </ul>

            <div className={styles.frontFooter}>
              <button
                type="button"
                className={styles.exploreCue}
                tabIndex={isFlipped ? -1 : 0}
                aria-expanded={isFlipped}
                aria-label={`Explore ${project.title} overview and links`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(true);
                }}
              >
                <span className={styles.exploreDot} aria-hidden="true" />
                <span>Explore Project</span>
                <FlipIcon />
              </button>
              <span className={styles.flipHint} aria-hidden="true">
                Tap card to flip
              </span>
            </div>
          </div>
        </article>

        {/* BACK FACE */}
        <article
          className={cn(
            styles.face,
            styles.back,
            !isFlipped && styles.faceInactive
          )}
          aria-hidden={!isFlipped}
          onClick={handleCardSurfaceClick}
        >
          <div className={styles.backBody}>
            <div className={styles.backHeader}>
              <div className={styles.backTitleGroup}>
                <span className={styles.backStatus}>
                  {project.index} · {project.statusLabel}
                </span>
                <h3 className={styles.backTitle}>{project.title}</h3>
              </div>

              <button
                type="button"
                className={styles.flipBackButton}
                tabIndex={isFlipped ? 0 : -1}
                aria-label={`Flip ${project.title} card back to front`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
              >
                <FlipIcon />
                <span>Front</span>
              </button>
            </div>

            <p className={styles.backOverview}>{project.overview}</p>

            <div className={styles.featureBlock}>
              <span className={styles.backLabel}>KEY CAPABILITIES</span>
              <ul className={styles.featureList}>
                {project.backFeatures.map((feature) => (
                  <li key={feature} className={styles.featureItem}>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.featureBlock}>
              <span className={styles.backLabel}>STACK</span>
              <ul className={styles.techList}>
                {project.currentStack
                  .flatMap((layer) => layer.technologies)
                  .slice(0, 6)
                  .map((tech) => (
                    <li key={tech} className={styles.techTag}>
                      {tech}
                    </li>
                  ))}
              </ul>
            </div>

            <div className={styles.backFooter}>
              <div className={styles.externalRow}>
                <ButtonLink
                  href={project.githubUrl}
                  variant="outline"
                  size="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={(e) => e.stopPropagation()}
                >
                  <SocialIcon id="github" size={14} />
                  <span>GitHub</span>
                  <ArrowUpRightIcon size={13} />
                </ButtonLink>

                {project.liveDemoUrl ? (
                  <ButtonLink
                    href={project.liveDemoUrl}
                    variant="secondary"
                    size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isFlipped ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>Live Demo</span>
                    <ArrowUpRightIcon size={13} />
                  </ButtonLink>
                ) : null}
              </div>

              <ButtonLink
                href={`/projects/${project.slug}`}
                variant="primary"
                size="md"
                tabIndex={isFlipped ? 0 : -1}
                onClick={(e) => e.stopPropagation()}
              >
                <span>More Details</span>
                <ArrowUpRightIcon size={14} />
              </ButtonLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
