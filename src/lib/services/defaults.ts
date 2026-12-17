import {
  ABOUT_PARAGRAPHS,
  ACHIEVEMENTS,
  AVAILABILITY_CTA,
  EDUCATION_RECORDS,
  PORTFOLIO_PROFILE,
  SKILL_GROUPS,
  SOCIAL_LINKS,
} from "@/data/portfolio";
import { PROJECT_RECORDS } from "@/data/projects";
import type {
  CertificateRecord,
  ProfileSettingsRecord,
  SkillCategory,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettingsRecord,
} from "@/types/admin";
import type { ProjectRecord } from "@/types/project";

export function getDefaultProfile(): ProfileSettingsRecord {
  const edu = EDUCATION_RECORDS[0];
  return {
    id: "default",
    name: PORTFOLIO_PROFILE.name,
    positioning: PORTFOLIO_PROFILE.positioning,
    headline: PORTFOLIO_PROFILE.headline,
    heroIntro: PORTFOLIO_PROFILE.heroIntro,
    aboutParagraphs: [...ABOUT_PARAGRAPHS],
    location: "Gorakhpur, Uttar Pradesh, India",
    email: PORTFOLIO_PROFILE.email,
    educationDegree: edu.degree,
    educationField: edu.field,
    educationInstitution: edu.institution,
    educationAffiliation: edu.affiliation,
    educationStage: edu.stage,
    expectedGraduation: edu.expectedGraduation,
    photoUrl: null,
    photoStoragePath: null,
  };
}

export function getDefaultSkills(): SkillRecord[] {
  const categoryMap: Record<string, SkillCategory> = {
    "Programming Languages": "Programming Languages",
    Frontend: "Frontend",
    "Tools and Platforms": "Tools",
  };

  const rows: SkillRecord[] = [];
  let order = 1;

  for (const group of SKILL_GROUPS) {
    const mappedCategory = categoryMap[group.category] ?? "Tools";
    for (const skill of group.skills) {
      rows.push({
        id: `seed-skill-${order}`,
        name: skill,
        category: mappedCategory,
        sortOrder: order,
      });
      order += 1;
    }
  }

  return rows;
}

export function getDefaultCertificates(): CertificateRecord[] {
  return ACHIEVEMENTS.map((item, idx) => {
    const detailsMap = Object.fromEntries(
      item.details.map((d) => [d.label.toLowerCase(), d.value])
    );

    return {
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      issuer:
        detailsMap.institution ??
        (item.id.includes("nptel")
          ? "NPTEL"
          : "Buddha Institute of Technology, Gorakhpur"),
      issueDate: detailsMap.period ?? detailsMap.date ?? "",
      duration: detailsMap.duration ?? "",
      description:
        detailsMap.result ?? detailsMap.course ?? item.subtitle,
      imageUrl: null,
      storagePath: null,
      sortOrder: idx + 1,
    };
  });
}

export function getDefaultSocialLinks(): SocialLinkRecord[] {
  return SOCIAL_LINKS.map((item, idx) => ({
    id: item.id,
    platform: item.id,
    label: item.label,
    handle: item.handle,
    url: item.href,
    sortOrder: idx + 1,
    visible: true,
  }));
}

export function getDefaultWebsiteSettings(): WebsiteSettingsRecord {
  return {
    id: "default",
    hireMeAvailable: AVAILABILITY_CTA.isOpen,
    hireMeBadge: AVAILABILITY_CTA.badgeText,
    hireMeHeading: AVAILABILITY_CTA.heading,
    hireMeDescription: AVAILABILITY_CTA.description,
    publicContactNote:
      "Whether you want to discuss software engineering, internships, project feedback, or learning collaborations, feel free to write directly.",
    siteTitle: `${PORTFOLIO_PROFILE.name} — ${PORTFOLIO_PROFILE.positioning}`,
    siteTagline: PORTFOLIO_PROFILE.footerSummary,
  };
}

export function getDefaultProjects(): ProjectRecord[] {
  return [...PROJECT_RECORDS];
}
