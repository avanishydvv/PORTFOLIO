import { Container } from "@/components/layout/Container";
import { Surface } from "@/components/layout/Surface";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDUCATION_RECORDS } from "@/data/portfolio";
import styles from "./EducationSection.module.css";

export interface EducationSectionProps {
  degree?: string;
  field?: string;
  institution?: string;
  affiliation?: string;
  stage?: string;
  expectedGraduation?: string;
}

/**
 * Education ledger clearly distinguishing current undergraduate study from completed credentials.
 */
export function EducationSection({
  degree = EDUCATION_RECORDS[0].degree,
  field = EDUCATION_RECORDS[0].field,
  institution = EDUCATION_RECORDS[0].institution,
  affiliation = EDUCATION_RECORDS[0].affiliation,
  stage = EDUCATION_RECORDS[0].stage,
  expectedGraduation = EDUCATION_RECORDS[0].expectedGraduation,
}: EducationSectionProps) {
  return (
    <section
      id="education"
      className={styles.section}
      aria-labelledby="education-heading"
    >
      <Container size="default">
        <div className={styles.stack}>
          <Reveal>
            <SectionHeading
              id="education-heading"
              eyebrow="04 / EDUCATION"
              title="Academic Background"
              description="Current undergraduate coursework in Computer Science and Engineering."
            />
          </Reveal>

          <div className={styles.ledger}>
            <Reveal delayMs={40}>
              <Surface level={1} padding="lg">
                <div className={styles.cardHeader}>
                  <span className={styles.statusPill}>
                    <span className={styles.statusDot} aria-hidden="true" />
                    <span>Currently Pursuing</span>
                  </span>
                  <span className={styles.timelineTag}>
                    {expectedGraduation}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <div>
                    <h3 className={styles.degreeTitle}>
                      {degree} in {field}
                    </h3>
                    <p className={styles.institution}>{institution}</p>
                  </div>

                  <div className={styles.metaGrid}>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>STAGE</span>
                      <span className={styles.metaValue}>{stage}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>AFFILIATION</span>
                      <span className={styles.metaValue}>{affiliation}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>GRADUATION</span>
                      <span className={styles.metaValue}>
                        {expectedGraduation.replace(/Expected Graduation:\s*/i, "")} (Expected)
                      </span>
                    </div>
                  </div>
                </div>
              </Surface>
            </Reveal>

            <Reveal delayMs={90}>
              <Surface level={2} padding="lg" className={styles.completedCard}>
                <div className={styles.stack} style={{ gap: "var(--space-3)" }}>
                  <span className={styles.completedHeading}>
                    COMPLETED QUALIFICATIONS
                  </span>
                  <h3 className={styles.completedTitle}>
                    Undergraduate Degree In Progress
                  </h3>
                  <p className={styles.completedNote}>
                    Formal degree qualification is currently underway at{" "}
                    {institution}. Verified academic certifications and technical
                    competition milestones are listed in the Achievements section
                    below.
                  </p>
                </div>
              </Surface>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
