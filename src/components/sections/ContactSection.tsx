import { ContactForm } from "@/components/contact/ContactForm";
import { Container } from "@/components/layout/Container";
import { Surface } from "@/components/layout/Surface";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowUpRightIcon, SocialIcon } from "@/components/ui/SocialIcons";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/data/portfolio";
import type { SocialLinkRecord } from "@/types/admin";
import styles from "./ContactSection.module.css";

export interface ContactSectionProps {
  email?: string;
  contactNote?: string;
  socialLinks?: SocialLinkRecord[];
}

/**
 * Contact section featuring direct email, verified social links, and reusable contact form UI.
 */
export function ContactSection({
  email = PORTFOLIO_PROFILE.email,
  contactNote = "Whether you want to discuss software engineering, internships, project feedback, or learning collaborations, feel free to write directly.",
  socialLinks,
}: ContactSectionProps) {
  const renderedSocials = socialLinks
    ? socialLinks.map((s) => ({
        id: s.platform,
        label: s.label,
        href: s.url,
      }))
    : SOCIAL_LINKS;

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading">
      <Container size="default">
        <div className={styles.layout}>
          <Reveal className={styles.infoColumn}>
            <SectionHeading
              id="contact-heading"
              eyebrow="06 / CONTACT"
              title="Get in Touch"
              description={contactNote}
            />

            <div className={styles.directBlock}>
              <span className={styles.blockLabel}>DIRECT EMAIL</span>
              <a href={`mailto:${email}`} className={styles.emailLink}>
                {email}
              </a>
            </div>

            <div className={styles.directBlock}>
              <span className={styles.blockLabel}>ELSEWHERE ON THE WEB</span>
              <div className={styles.socialGrid}>
                {renderedSocials.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialItem}
                  >
                    <span className={styles.socialLeft}>
                      <SocialIcon id={item.id} size={15} />
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <Surface level={1} padding="lg">
              <ContactForm recipientEmail={email} />
            </Surface>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
