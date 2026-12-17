import { Container } from "@/components/layout/Container";
import { StyledLink } from "@/components/ui/Link";
import { ArrowUpRightIcon } from "@/components/ui/SocialIcons";
import { NAV_ITEMS, PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/data/portfolio";
import type { SocialLinkRecord } from "@/types/admin";
import styles from "./SiteFooter.module.css";

export interface SiteFooterProps {
  name?: string;
  positioning?: string;
  summary?: string;
  email?: string;
  socialLinks?: SocialLinkRecord[];
}

/**
 * Restrained portfolio footer with dynamic year, navigation, social links, and contact email.
 */
export function SiteFooter({
  name = PORTFOLIO_PROFILE.name,
  positioning = PORTFOLIO_PROFILE.positioning,
  summary = PORTFOLIO_PROFILE.footerSummary,
  email = PORTFOLIO_PROFILE.email,
  socialLinks,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();
  const renderedSocials = socialLinks
    ? socialLinks.map((s) => ({ id: s.platform, label: s.label, href: s.url }))
    : SOCIAL_LINKS;

  return (
    <footer className={styles.footer}>
      <Container size="default">
        <div className={styles.topGrid}>
          <div className={styles.identity}>
            <div className={styles.brandRow}>
              <span className={styles.brandDot} aria-hidden="true" />
              <span>{name}</span>
            </div>
            <p className={styles.summary}>{summary}</p>
            <a href={`mailto:${email}`} className={styles.emailLink}>
              {email}
            </a>
          </div>

          <div className={styles.columns}>
            <div>
              <p className={styles.colHeading}>SECTIONS</p>
              <ul className={styles.linkList}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <StyledLink href={item.href} variant="muted">
                      {item.label}
                    </StyledLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className={styles.colHeading}>PROFILES</p>
              <ul className={styles.linkList}>
                {renderedSocials.map((item) => (
                  <li key={item.id}>
                    <StyledLink href={item.href} variant="muted" external>
                      <span>{item.label}</span>
                      <ArrowUpRightIcon size={13} />
                    </StyledLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span>
            &copy; {currentYear} {name}. All rights reserved.
          </span>
          <span>{positioning}</span>
        </div>
      </Container>
    </footer>
  );
}
