import { PORTFOLIO_PROFILE } from "@/data/portfolio";
import { resolvePublicAsset } from "@/lib/assets";
import { getProjectBySlug, getVisibleProjects } from "@/lib/projects";
import {
  getDefaultCertificates,
  getDefaultProfile,
  getDefaultSkills,
  getDefaultSocialLinks,
  getDefaultWebsiteSettings,
} from "@/lib/services/defaults";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CertificateRecord,
  ProfileSettingsRecord,
  ResumeRecord,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettingsRecord,
} from "@/types/admin";
import type { ResolvedProject } from "@/types/project";

export interface PublicPortfolioBundle {
  profile: ProfileSettingsRecord;
  skills: SkillRecord[];
  projects: ResolvedProject[];
  certificates: CertificateRecord[];
  resume: ResumeRecord | null;
  socialLinks: SocialLinkRecord[];
  settings: WebsiteSettingsRecord;
  source: "supabase" | "defaults";
}

function mapSupabaseProjectRow(row: Record<string, unknown>): ResolvedProject {
  const slug = String(row.slug ?? "");
  const displayOrder = Number(row.display_order ?? 1);
  const rawScreenshots = Array.isArray(row.screenshots)
    ? (row.screenshots as Array<{ id?: string; caption?: string; url?: string }>)
    : [];

  const screenshots = rawScreenshots
    .filter((s) => Boolean(s?.url))
    .map((s, idx) => ({
      id: s.id ?? `${slug}-shot-${idx + 1}`,
      caption: s.caption ?? `${String(row.title ?? "Project")} Screenshot ${idx + 1}`,
      expectedPath: "",
      assetStem: "",
      src: String(s.url),
    }));

  const localFallbackCover = resolvePublicAsset(`assets/projects/${slug}/cover`);
  const thumbnailSrc =
    typeof row.thumbnail_url === "string" && row.thumbnail_url
      ? row.thumbnail_url
      : localFallbackCover;

  const techs = Array.isArray(row.technologies)
    ? (row.technologies as string[])
    : [];

  const currentStack =
    Array.isArray(row.current_stack) && row.current_stack.length > 0
      ? (row.current_stack as ResolvedProject["currentStack"])
      : [{ layer: "Technologies", technologies: techs }];

  return {
    id: String(row.id ?? slug),
    slug,
    order: displayOrder,
    featured: Boolean(row.featured),
    visible: Boolean(row.visible),
    index: String(displayOrder).padStart(2, "0"),
    title: String(row.title ?? ""),
    fullTitle: String(row.subtitle ?? ""),
    category: String(row.category ?? "Web Application"),
    statusLabel: String(row.status_label ?? "Live Demo Available"),
    visualMotif:
      (row.visual_motif as ResolvedProject["visualMotif"]) ?? "organ-grid",
    shortDescription: String(row.short_description ?? ""),
    overview: String(row.full_description ?? ""),
    problemStatement: String(row.problem_statement ?? ""),
    solution: String(row.solution ?? ""),
    solutionDecisions: Array.isArray(row.solution_decisions)
      ? (row.solution_decisions as string[])
      : [],
    frontHighlights: techs.slice(0, 4),
    backFeatures: Array.isArray(row.features) ? (row.features as string[]) : [],
    featureGroups: Array.isArray(row.feature_groups)
      ? (row.feature_groups as ResolvedProject["featureGroups"])
      : [],
    currentStack,
    plannedStack: Array.isArray(row.planned_stack)
      ? (row.planned_stack as ResolvedProject["plannedStack"])
      : undefined,
    technicalAccuracyNote: String(row.technical_accuracy_note ?? ""),
    disclaimer:
      typeof row.disclaimer === "string" && row.disclaimer
        ? row.disclaimer
        : undefined,
    contextSpecs: Array.isArray(row.context_specs)
      ? (row.context_specs as ResolvedProject["contextSpecs"])
      : [],
    learningAndContribution: Array.isArray(row.learning_and_contribution)
      ? (row.learning_and_contribution as string[])
      : [],
    githubUrl: String(row.github_url ?? ""),
    liveDemoUrl:
      typeof row.live_url === "string" && row.live_url ? row.live_url : null,
    thumbnailStem: `assets/projects/${slug}/cover`,
    expectedThumbnailPath: `public/assets/projects/${slug}/cover.png`,
    screenshotSlots: [],
    thumbnailSrc,
    screenshots:
      screenshots.length > 0
        ? screenshots
        : getProjectBySlug(slug)?.screenshots ?? [],
  };
}

/**
 * Loads full public portfolio content from Supabase when configured and populated,
 * falling back cleanly to verified static Part 2/3 data when unconfigured.
 */
export async function getPublicPortfolioBundle(): Promise<PublicPortfolioBundle> {
  const defaultProfile = getDefaultProfile();
  const localPhoto = resolvePublicAsset(PORTFOLIO_PROFILE.photoStem);
  if (localPhoto) {
    defaultProfile.photoUrl = localPhoto;
  }

  const defaultCerts = getDefaultCertificates().map((cert) => {
    const localImg = resolvePublicAsset(`assets/certificates/${cert.id}`);
    return localImg ? { ...cert, imageUrl: localImg } : cert;
  });

  const bundle: PublicPortfolioBundle = {
    profile: defaultProfile,
    skills: getDefaultSkills(),
    projects: getVisibleProjects(),
    certificates: defaultCerts,
    resume: null,
    socialLinks: getDefaultSocialLinks(),
    settings: getDefaultWebsiteSettings(),
    source: "defaults",
  };

  if (!isSupabaseConfigured()) {
    return bundle;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return bundle;

    const [
      profileRes,
      skillsRes,
      projectsRes,
      certsRes,
      resumeRes,
      socialsRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", "default").maybeSingle(),
      supabase
        .from("skills")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("projects")
        .select("*")
        .eq("visible", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("certificates")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase.from("resumes").select("*").eq("id", "default").maybeSingle(),
      supabase
        .from("social_links")
        .select("*")
        .eq("visible", true)
        .order("display_order", { ascending: true }),
      supabase.from("site_settings").select("setting_key, setting_value"),
    ]);

    let hasDbData = false;

    if (profileRes.data) {
      hasDbData = true;
      const p = profileRes.data;
      const paragraphs = String(p.about ?? "")
        .split(/\n{2,}/)
        .map((item) => item.trim())
        .filter(Boolean);

      bundle.profile = {
        id: p.id,
        name: p.full_name,
        positioning: p.professional_title,
        headline: p.headline ?? bundle.profile.headline,
        heroIntro: p.hero_intro || bundle.profile.heroIntro,
        aboutParagraphs:
          paragraphs.length > 0 ? paragraphs : bundle.profile.aboutParagraphs,
        location: p.location ?? "",
        email: p.contact_email,
        educationDegree: p.degree,
        educationField: p.branch,
        educationInstitution: p.college,
        educationAffiliation: p.affiliation ?? bundle.profile.educationAffiliation,
        educationStage: p.current_year,
        expectedGraduation: p.graduation_year,
        photoUrl: p.profile_image_url ?? bundle.profile.photoUrl,
        photoStoragePath: p.profile_image_path ?? null,
      };
    }

    if (!skillsRes.error && skillsRes.data && skillsRes.data.length > 0) {
      hasDbData = true;
      bundle.skills = skillsRes.data.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        sortOrder: s.display_order,
      }));
    }

    if (!projectsRes.error && projectsRes.data) {
      // Only override defaults if the projects table has been seeded or intentionally managed
      const { count } = await supabase
        .from("projects")
        .select("id", { count: "exact", head: true });
      if ((count ?? 0) > 0) {
        hasDbData = true;
        bundle.projects = projectsRes.data.map((row) =>
          mapSupabaseProjectRow(row as Record<string, unknown>)
        );
      }
    }

    if (!certsRes.error && certsRes.data && certsRes.data.length > 0) {
      hasDbData = true;
      bundle.certificates = certsRes.data.map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.subtitle ?? "",
        issuer: c.issuer,
        issueDate: c.issue_date,
        duration: c.duration ?? "",
        description: c.description ?? "",
        imageUrl: c.image_url ?? null,
        storagePath: c.storage_path ?? null,
        sortOrder: c.display_order,
      }));
    }

    if (!resumeRes.error && resumeRes.data) {
      hasDbData = true;
      const r = resumeRes.data;
      bundle.resume = {
        id: r.id,
        fileName: r.file_name,
        fileUrl: r.file_url,
        storagePath: r.storage_path,
        fileSizeBytes: r.file_size_bytes,
        uploadedAt: r.uploaded_at,
      };
    }

    if (!socialsRes.error && socialsRes.data && socialsRes.data.length > 0) {
      hasDbData = true;
      bundle.socialLinks = socialsRes.data.map((s) => ({
        id: s.id,
        platform: s.platform,
        label: s.label,
        handle: s.handle ?? "",
        url: s.url,
        sortOrder: s.display_order,
        visible: Boolean(s.visible),
      }));
    }

    if (!settingsRes.error && settingsRes.data && settingsRes.data.length > 0) {
      hasDbData = true;
      const map = new Map(
        settingsRes.data.map((r) => [r.setting_key, r.setting_value])
      );
      bundle.settings = {
        ...bundle.settings,
        hireMeAvailable:
          typeof map.get("hire_me_available") === "boolean"
            ? (map.get("hire_me_available") as boolean)
            : bundle.settings.hireMeAvailable,
        hireMeBadge:
          typeof map.get("hire_me_badge") === "string"
            ? (map.get("hire_me_badge") as string)
            : bundle.settings.hireMeBadge,
        hireMeHeading:
          typeof map.get("hire_me_heading") === "string"
            ? (map.get("hire_me_heading") as string)
            : bundle.settings.hireMeHeading,
        hireMeDescription:
          typeof map.get("hire_me_description") === "string"
            ? (map.get("hire_me_description") as string)
            : bundle.settings.hireMeDescription,
        publicContactNote:
          typeof map.get("public_contact_note") === "string"
            ? (map.get("public_contact_note") as string)
            : bundle.settings.publicContactNote,
        siteTitle:
          typeof map.get("site_title") === "string"
            ? (map.get("site_title") as string)
            : bundle.settings.siteTitle,
        siteTagline:
          typeof map.get("site_tagline") === "string"
            ? (map.get("site_tagline") as string)
            : bundle.settings.siteTagline,
      };
    }

    if (hasDbData) {
      bundle.source = "supabase";
    }
  } catch {
    // Graceful read fallback when schema isn't initialized yet
  }

  return bundle;
}

/**
 * Resolves a single visible project for `/projects/[slug]`.
 * Respects `visible = true` when backed by Supabase; returns null if hidden or deleted.
 */
export async function getPublicProjectBySlug(slug: string): Promise<{
  project: ResolvedProject | null;
  related: ResolvedProject[];
}> {
  const bundle = await getPublicPortfolioBundle();
  const found = bundle.projects.find((p) => p.slug === slug) ?? null;

  if (!found) {
    return { project: null, related: [] };
  }

  return {
    project: found,
    related: bundle.projects.filter((p) => p.slug !== slug).slice(0, 2),
  };
}
