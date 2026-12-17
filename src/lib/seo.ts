import type { ProfileSettingsRecord, SocialLinkRecord } from "@/types/admin";
import type { ResolvedProject } from "@/types/project";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://avanishyadav.vercel.app";

/**
 * Serializes JSON-LD safely by escaping '<' to prevent script-tag XSS injection.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildPersonJsonLd(
  profile: ProfileSettingsRecord,
  socialLinks: SocialLinkRecord[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    jobTitle: profile.positioning,
    description: profile.heroIntro,
    email: `mailto:${profile.email}`,
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: profile.educationInstitution,
    },
    sameAs: socialLinks
      .filter((s) => s.visible !== false && /^https?:\/\//i.test(s.url))
      .map((s) => s.url),
  };
}

export function buildProjectJsonLd(project: ResolvedProject) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    alternateName: project.fullTitle,
    description: project.shortDescription,
    applicationCategory: project.category,
    operatingSystem: "Web Browser",
    url: project.liveDemoUrl ?? `${SITE_URL}/projects/${project.slug}`,
    codeRepository: project.githubUrl,
    author: {
      "@type": "Person",
      name: "Avanish Yadav",
      url: SITE_URL,
    },
  };
}
