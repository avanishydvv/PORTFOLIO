import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/data/portfolio";
import type { SocialLinkRecord } from "@/types/admin";
import styles from "./HeroSection.module.css";

export interface HeroSectionProps {
  photoSrc: string | null;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  name?: string;
  positioning?: string;
  headline?: string;
  heroIntro?: string;
  graduationYear?: string;
  socialLinks?: SocialLinkRecord[];
}

/**
 * Editorial hero section introducing Avanish Yadav, positioning, CTAs, social profiles, and photo slot.
 * Renders Download Resume button only when an actual PDF resume has been uploaded.
 */
export function HeroSection({
  photoSrc,
  resumeUrl = null,
  resumeFileName = null,
  name = PORTFOLIO_PROFILE.name,
  positioning = PORTFOLIO_PROFILE.positioning,
  headline = PORTFOLIO_PROFILE.headline,
  heroIntro = PORTFOLIO_PROFILE.heroIntro,
  graduationYear = "2029",
  socialLinks,
}: HeroSectionProps) {
  const renderedSocials = socialLinks
    ? socialLinks.map((s) => ({
        id: s.platform,
        label: s.label,
        handle: s.handle,
        href: s.url,
      }))
    : SOCIAL_LINKS;

  return (
    <section id="home" className={styles.section} aria-labelledby="hero-heading">
      <Container size="default">
        <div className={styles.grid}>
          <div className={styles.content}>
            <Reveal immediate>
              <div className={styles.statusBadge}>
                <span className={styles.statusDot} aria-hidden="true" />
                <span>{positioning}</span>
              </div>
            </Reveal>

            <Reveal immediate>
              <p className={styles.nameLine}>{name}</p>
            </Reveal>

            <Reveal immediate>
              <h1 id="hero-heading" className={styles.headline}>
                {headline}
              </h1>
            </Reveal>

            <Reveal immediate>
              <p className={styles.intro}>{heroIntro}</p>
            </Reveal>

            <Reveal immediate>
              <div className={styles.actions}>
                <ButtonLink href="#contact" variant="primary" size="md">
                  Get in Touch
                </ButtonLink>
                <ButtonLink href="#projects" variant="outline" size="md">
                  View Projects
                </ButtonLink>
                {resumeUrl ? (
                  <ButtonLink
                    href={resumeUrl}
                    variant="secondary"
                    size="md"
                    target="_blank"
                    rel="noopener noreferrer"
                    download={resumeFileName ?? undefined}
                  >
                    Download Resume
                  </ButtonLink>
                ) : null}
              </div>
            </Reveal>

            <Reveal immediate>
              <nav className={styles.socialRow} aria-label="Social profiles">
                {renderedSocials.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialLink}
                    aria-label={`${item.label} (${item.handle || item.href})`}
                    title={`${item.label}${item.handle ? ` — ${item.handle}` : ""}`}
                  >
                    <SocialIcon id={item.id} size={15} />
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </Reveal>
          </div>

          <Reveal immediate className={styles.mediaColumn}>
            <figure className={styles.portraitFrame}>
              <div className={styles.portraitInner}>
                {photoSrc ? (
                  <Image
                    src={photoSrc}
                    alt={`${name} — ${positioning}`}
                    fill
                    priority
                    sizes="(max-width: 959px) 100vw, 400px"
                    className={styles.portraitImage}
                  />
                ) : (
                  <div className={styles.portraitPlaceholder}>
                    <div className={styles.placeholderTop}>
                      <span>PORTRAIT SLOT</span>
                      <span className={styles.placeholderBadge}>ASSET PENDING</span>
                    </div>
                    <div className={styles.placeholderCenter}>
                      <span className={styles.monogram} aria-hidden="true">
                        AY.
                      </span>
                      <p className={styles.placeholderHint}>
                        Profile photograph has not been added to the repository yet.
                      </p>
                    </div>
                    <span className={styles.placeholderPath}>
                      Expected: {PORTFOLIO_PROFILE.photoExpectedPath}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className={styles.portraitCaption}>
                <span className={styles.captionStrong}>{name}</span>
                <span>B.Tech CSE · {graduationYear.replace(/Expected Graduation:\s*/i, "")}</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
