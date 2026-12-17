import Image from "next/image";
import NextLink from "next/link";
import { Container } from "@/components/layout/Container";
import { Surface } from "@/components/layout/Surface";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { ProjectMotif } from "@/components/projects/ProjectMotif";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowUpRightIcon, SocialIcon } from "@/components/ui/SocialIcons";
import type { ResolvedProject } from "@/types/project";
import styles from "./ProjectDetailView.module.css";

export interface ProjectDetailViewProps {
  project: ResolvedProject;
  relatedProjects: ResolvedProject[];
}

/**
 * Dedicated project case-study layout with editorial sections, technical accuracy
 * disclosures, screenshot lightbox gallery, and related project navigation.
 */
export function ProjectDetailView({
  project,
  relatedProjects,
}: ProjectDetailViewProps) {
  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Container size="default">
          <NextLink href="/#projects" className={styles.backLink}>
            <span aria-hidden="true">&larr;</span>
            <span>Back to Projects</span>
          </NextLink>
        </Container>
      </div>

      {/* 1. PROJECT HERO */}
      <section className={styles.heroSection} aria-labelledby="project-hero-title">
        <Container size="default">
          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <div className={styles.metaRow}>
                <span className={styles.categoryTag}>
                  {project.index} / {project.category}
                </span>
                <span className={styles.statusBadge}>
                  {project.liveDemoUrl ? (
                    <span className={styles.statusDot} aria-hidden="true" />
                  ) : null}
                  <span>{project.statusLabel}</span>
                </span>
              </div>

              <div>
                <h1 id="project-hero-title" className={styles.title}>
                  {project.title}
                </h1>
                <p className={styles.fullTitle}>{project.fullTitle}</p>
              </div>

              <p className={styles.summary}>{project.shortDescription}</p>

              <div className={styles.heroActions}>
                <ButtonLink
                  href={project.githubUrl}
                  variant="outline"
                  size="md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialIcon id="github" size={16} />
                  <span>GitHub Repository</span>
                  <ArrowUpRightIcon size={14} />
                </ButtonLink>

                {project.liveDemoUrl ? (
                  <ButtonLink
                    href={project.liveDemoUrl}
                    variant="primary"
                    size="md"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRightIcon size={14} />
                  </ButtonLink>
                ) : (
                  <span className={styles.notDeployedTag}>
                    Live Demo: Not deployed yet
                  </span>
                )}
              </div>
            </div>

            <div className={styles.heroVisual}>
              <div className={styles.heroMedia}>
                {project.thumbnailSrc ? (
                  <Image
                    src={project.thumbnailSrc}
                    alt={`${project.title} — ${project.fullTitle} cover`}
                    fill
                    priority
                    sizes="(max-width: 959px) 100vw, 480px"
                    className={styles.heroImage}
                  />
                ) : (
                  <div className={styles.heroPlaceholder}>
                    <span className={styles.heroPlaceholderLabel}>
                      COVER SCREENSHOT SLOT
                    </span>
                    <div className={styles.heroMotifWrap}>
                      <ProjectMotif motif={project.visualMotif} />
                    </div>
                    <span className={styles.heroExpectedPath}>
                      Expected: {project.expectedThumbnailPath}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={styles.specsStrip}>
            {project.contextSpecs.map((spec) => (
              <div key={spec.label} className={styles.specCell}>
                <span className={styles.specLabel}>{spec.label}</span>
                <span className={styles.specValue}>{spec.value}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* TECHNICAL ACCURACY & DISCLAIMER */}
      <div className={styles.noticeStrip}>
        <Container size="default">
          <div className={styles.noticeGrid}>
            <p className={styles.noticeText}>
              <strong>Implementation Note:</strong> {project.technicalAccuracyNote}
            </p>
            {project.disclaimer ? (
              <p className={styles.disclaimerText}>{project.disclaimer}</p>
            ) : null}
          </div>
        </Container>
      </div>

      {/* 2, 3, 4. OVERVIEW, PROBLEM STATEMENT & SOLUTION */}
      <section className={styles.section} aria-labelledby="case-study-narrative">
        <Container size="default">
          <div className={styles.narrativeGrid}>
            <div className={styles.stickyColumn}>
              <Reveal>
                <SectionHeading
                  id="case-study-narrative"
                  eyebrow="01 / CONTEXT & ARCHITECTURE"
                  title="Overview, Problem & Solution"
                  description="Why this project was built, the workflow gap it targets, and the engineering choices behind it."
                />
              </Reveal>
            </div>

            <Reveal delayMs={60} className={styles.proseColumn}>
              <div className={styles.narrativeBlock}>
                <span className={styles.blockHeading}>OVERVIEW</span>
                <p className={styles.prose}>{project.overview}</p>
              </div>

              <div className={styles.narrativeBlock}>
                <span className={styles.blockHeading}>PROBLEM STATEMENT</span>
                <p className={styles.prose}>{project.problemStatement}</p>
              </div>

              <div className={styles.narrativeBlock}>
                <span className={styles.blockHeading}>SOLUTION &amp; DESIGN DECISIONS</span>
                <p className={styles.prose}>{project.solution}</p>
                <ul className={styles.decisionList}>
                  {project.solutionDecisions.map((decision) => (
                    <li key={decision} className={styles.decisionItem}>
                      {decision}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. KEY FEATURES */}
      <section className={styles.section} aria-labelledby="project-features-heading">
        <Container size="default">
          <div className={styles.sectionStack}>
            <Reveal>
              <SectionHeading
                id="project-features-heading"
                eyebrow="02 / KEY FEATURES"
                title="Functional Modules"
                description="Implemented capabilities verified from project architecture and documentation."
              />
            </Reveal>

            <div className={styles.moduleList}>
              {project.featureGroups.map((group, idx) => (
                <Reveal key={group.moduleName} delayMs={idx * 45}>
                  <div className={styles.moduleRow}>
                    <h3 className={styles.moduleName}>{group.moduleName}</h3>
                    <ul className={styles.decisionList}>
                      {group.items.map((item) => (
                        <li key={item} className={styles.decisionItem}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 6. TECHNOLOGY STACK */}
      <section className={styles.section} aria-labelledby="project-stack-heading">
        <Container size="default">
          <div className={styles.sectionStack}>
            <Reveal>
              <SectionHeading
                id="project-stack-heading"
                eyebrow="03 / TECHNOLOGY STACK"
                title={
                  project.plannedStack
                    ? "Current Prototype vs. Planned Stack"
                    : "Verified Technology Stack"
                }
                description={
                  project.plannedStack
                    ? "Implemented client-side prototype dependencies separated explicitly from planned backend integrations."
                    : "Technologies and tools powering this project."
                }
              />
            </Reveal>

            <div className={styles.stackColumns}>
              <Reveal delayMs={40}>
                <Surface level={1} padding="lg">
                  <p className={styles.stackGroupTitle}>CURRENT IMPLEMENTATION</p>
                  <div className={styles.stackLayers}>
                    {project.currentStack.map((layer) => (
                      <div key={layer.layer} className={styles.stackLayerRow}>
                        <span className={styles.layerName}>{layer.layer}</span>
                        <ul className={styles.tagRow}>
                          {layer.technologies.map((tech) => (
                            <li key={tech} className={styles.tag}>
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </Surface>
              </Reveal>

              {project.plannedStack ? (
                <Reveal delayMs={90}>
                  <Surface level={2} padding="lg">
                    <p className={styles.stackGroupTitle}>
                      PLANNED INTEGRATIONS (NOT YET IMPLEMENTED)
                    </p>
                    <div className={styles.stackLayers}>
                      {project.plannedStack.map((layer) => (
                        <div key={layer.layer} className={styles.stackLayerRow}>
                          <span className={styles.layerName}>{layer.layer}</span>
                          <ul className={styles.tagRow}>
                            {layer.technologies.map((tech) => (
                              <li key={tech} className={styles.tag}>
                                {tech}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </Surface>
                </Reveal>
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      {/* 7. SCREENSHOTS / VISUAL GALLERY */}
      <section className={styles.section} aria-labelledby="project-gallery-heading">
        <Container size="default">
          <div className={styles.sectionStack}>
            <Reveal>
              <SectionHeading
                id="project-gallery-heading"
                eyebrow="04 / VISUAL GALLERY"
                title="Application Screenshots"
                description="Authentic application views. Select any uploaded screenshot to inspect it in full view."
              />
            </Reveal>

            <Reveal delayMs={50}>
              <ProjectGallery
                projectTitle={project.title}
                screenshots={project.screenshots}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 8. MY LEARNING & CONTRIBUTION */}
      <section className={styles.section} aria-labelledby="project-learning-heading">
        <Container size="default">
          <div className={styles.narrativeGrid}>
            <Reveal className={styles.stickyColumn}>
              <SectionHeading
                id="project-learning-heading"
                eyebrow="05 / LEARNING & CONTRIBUTION"
                title="Engineering Takeaways"
                description="Practical lessons applied while building and structuring this application."
              />
            </Reveal>

            <Reveal delayMs={60}>
              <Surface level={1} padding="lg">
                <ul className={styles.decisionList} style={{ marginTop: 0 }}>
                  {project.learningAndContribution.map((item) => (
                    <li key={item} className={styles.decisionItem}>
                      {item}
                    </li>
                  ))}
                </ul>
              </Surface>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 9 & 10. PROJECT LINKS + RELATED PROJECTS */}
      <section className={styles.section} aria-labelledby="related-projects-heading">
        <Container size="default">
          <div className={styles.sectionStack}>
            <Reveal>
              <div className={styles.linksBar}>
                <div>
                  <span className={styles.blockHeading}>PROJECT LINKS</span>
                  <p className={styles.relatedTitle} style={{ marginTop: 4 }}>
                    {project.title}
                  </p>
                </div>

                <div className={styles.heroActions}>
                  <ButtonLink
                    href={project.githubUrl}
                    variant="outline"
                    size="md"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SocialIcon id="github" size={16} />
                    <span>View Source on GitHub</span>
                    <ArrowUpRightIcon size={14} />
                  </ButtonLink>

                  {project.liveDemoUrl ? (
                    <ButtonLink
                      href={project.liveDemoUrl}
                      variant="primary"
                      size="md"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open Live Demo</span>
                      <ArrowUpRightIcon size={14} />
                    </ButtonLink>
                  ) : null}
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={40}>
              <SectionHeading
                id="related-projects-heading"
                eyebrow="06 / MORE WORK"
                title="Related Projects"
              />
            </Reveal>

            <div className={styles.relatedGrid}>
              {relatedProjects.map((related, idx) => (
                <Reveal key={related.id} delayMs={idx * 60}>
                  <NextLink
                    href={`/projects/${related.slug}`}
                    className={styles.relatedCard}
                  >
                    <div>
                      <span className={styles.relatedMeta}>
                        {related.index} · {related.category}
                      </span>
                      <h3 className={styles.relatedTitle}>{related.title}</h3>
                      <p className={styles.relatedDesc}>
                        {related.shortDescription}
                      </p>
                    </div>
                    <span className={styles.relatedCue}>
                      <span>Read Case Study</span>
                      <ArrowUpRightIcon size={14} />
                    </span>
                  </NextLink>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
