import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import type { AvailabilityConfig } from "@/data/portfolio";
import styles from "./ConnectBand.module.css";

export interface ConnectBandProps {
  availability: AvailabilityConfig;
  email: string;
}

/**
 * Tasteful Hire Me / Let's Connect CTA band structured for future admin configurability.
 */
export function ConnectBand({ availability, email }: ConnectBandProps) {
  if (!availability.isOpen) {
    return null;
  }

  return (
    <section className={styles.section} aria-label="Availability and collaboration">
      <Container size="default">
        <Reveal>
          <div className={styles.panel}>
            <div className={styles.content}>
              <span className={styles.badge}>
                <span className={styles.badgeDot} aria-hidden="true" />
                <span>{availability.badgeText}</span>
              </span>
              <h2 className={styles.heading}>{availability.heading}</h2>
              <p className={styles.description}>{availability.description}</p>
            </div>

            <div className={styles.actions}>
              <ButtonLink href="#contact" variant="primary" size="md">
                {availability.primaryActionLabel}
              </ButtonLink>
              <ButtonLink href={`mailto:${email}`} variant="outline" size="md">
                Email Directly
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
