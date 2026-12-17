import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ABOUT_PARAGRAPHS } from "@/data/portfolio";
import { cn } from "@/lib/cn";
import styles from "./AboutSection.module.css";

export interface AboutSectionProps {
  paragraphs?: string[];
  academicStatus?: string;
  careerDirection?: string;
}

/**
 * Editorial About section presenting Avanish Yadav's biography and engineering focus.
 */
export function AboutSection({
  paragraphs = [...ABOUT_PARAGRAPHS],
  academicStatus = "B.Tech CSE, 2nd Year",
  careerDirection = "Software Development Engineer",
}: AboutSectionProps) {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <Container size="default">
        <div className={styles.layout}>
          <div className={styles.headingColumn}>
            <Reveal>
              <SectionHeading
                id="about-heading"
                eyebrow="01 / ABOUT"
                title="Learning by building, grounded in fundamentals."
                description="Undergraduate Computer Science student focused on practical web engineering and problem solving."
              />
            </Reveal>
          </div>

          <Reveal delayMs={70} className={styles.proseColumn}>
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={cn(
                  styles.paragraph,
                  index === 0 && styles.paragraphLead
                )}
              >
                {paragraph}
              </p>
            ))}

            <div className={styles.specsRow}>
              <div className={styles.specBlock}>
                <span className={styles.specLabel}>ACADEMIC STATUS</span>
                <span className={styles.specValue}>{academicStatus}</span>
              </div>
              <div className={styles.specBlock}>
                <span className={styles.specLabel}>CURRENT FOCUS</span>
                <span className={styles.specValue}>Web Apps &amp; DSA in Java</span>
              </div>
              <div className={styles.specBlock}>
                <span className={styles.specLabel}>CAREER DIRECTION</span>
                <span className={styles.specValue}>{careerDirection}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
