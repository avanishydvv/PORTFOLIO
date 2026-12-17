import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getDefaultCertificates,
  getDefaultProfile,
  getDefaultProjects,
  getDefaultSkills,
  getDefaultSocialLinks,
  getDefaultWebsiteSettings,
} from "@/lib/services/defaults";
import { classifySupabaseError, failResult } from "@/lib/services/errors";
import {
  SUPABASE_BUCKETS,
  type PortfolioBucket,
} from "@/lib/supabase/config";
import type {
  AdminOverviewStats,
  CertificateRecord,
  ContactMessageRecord,
  ProfileSettingsRecord,
  ResumeRecord,
  ServiceResult,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettingsRecord,
} from "@/types/admin";
import type { ProjectRecord } from "@/types/project";

export interface AdminProjectRow extends ProjectRecord {
  thumbnailUrl: string | null;
  thumbnailStoragePath: string | null;
  screenshots: Array<{
    id: string;
    caption: string;
    url: string;
    storagePath?: string;
  }>;
}

/* ============================================================================
   SAFE STORAGE CLEANUP (avoids deleting files referenced by other rows)
   ============================================================================ */

export async function deleteStorageObjectIfUnreferenced(
  supabase: SupabaseClient,
  bucket: PortfolioBucket,
  storagePath: string | null | undefined
): Promise<void> {
  if (!storagePath) return;

  try {
    if (bucket === SUPABASE_BUCKETS.profileImages) {
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("profile_image_path", storagePath);
      if ((count ?? 0) > 0) return;
    } else if (bucket === SUPABASE_BUCKETS.certificates) {
      const { count } = await supabase
        .from("certificates")
        .select("id", { count: "exact", head: true })
        .eq("storage_path", storagePath);
      if ((count ?? 0) > 0) return;
    } else if (bucket === SUPABASE_BUCKETS.projectImages) {
      const { data } = await supabase
        .from("projects")
        .select("thumbnail_path, screenshots");
      const stillUsed = (data ?? []).some((row) => {
        if (row.thumbnail_path === storagePath) return true;
        if (Array.isArray(row.screenshots)) {
          return row.screenshots.some(
            (s: { storagePath?: string }) => s?.storagePath === storagePath
          );
        }
        return false;
      });
      if (stillUsed) return;
    } else if (bucket === SUPABASE_BUCKETS.resumes) {
      const { count } = await supabase
        .from("resumes")
        .select("id", { count: "exact", head: true })
        .eq("storage_path", storagePath);
      if ((count ?? 0) > 0) return;
    }

    await supabase.storage.from(bucket).remove([storagePath]);
  } catch {
    // Non-fatal cleanup error; never mask primary operation success
  }
}

/* ============================================================================
   OVERVIEW
   ============================================================================ */

export async function fetchAdminOverview(
  supabase: SupabaseClient
): Promise<ServiceResult<AdminOverviewStats>> {
  const defaultSettings = getDefaultWebsiteSettings();

  const [projectsRes, skillsRes, certsRes, resumeRes, settingsRes, msgsRes] =
    await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("skills").select("id", { count: "exact", head: true }),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase.from("resumes").select("id").eq("id", "default").maybeSingle(),
      supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "hire_me_available")
        .maybeSingle(),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const tableMissing = [projectsRes, skillsRes, certsRes, msgsRes].some(
    (r) => r.error && classifySupabaseError(r.error).code === "TABLE_MISSING"
  );

  if (tableMissing) {
    return {
      ok: true,
      data: {
        totalProjects: getDefaultProjects().length,
        totalSkills: getDefaultSkills().length,
        totalCertificates: getDefaultCertificates().length,
        totalMessages: 0,
        unreadMessages: 0,
        hireMeAvailable: defaultSettings.hireMeAvailable,
        resumeUploaded: false,
        recentMessages: [],
        supabaseConfigured: true,
        schemaReady: false,
      },
    };
  }

  const [allMsgsCount, unreadCount] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false),
  ]);

  const recentMessages: ContactMessageRecord[] = (msgsRes.data ?? []).map(
    (m) => ({
      id: m.id,
      senderName: m.sender_name,
      senderEmail: m.sender_email,
      subject: m.subject ?? "",
      message: m.message,
      isRead: Boolean(m.is_read),
      createdAt: m.created_at,
    })
  );

  const hireMeSetting = settingsRes.data?.setting_value;

  return {
    ok: true,
    data: {
      totalProjects:
        projectsRes.count && projectsRes.count > 0
          ? projectsRes.count
          : getDefaultProjects().length,
      totalSkills:
        skillsRes.count && skillsRes.count > 0
          ? skillsRes.count
          : getDefaultSkills().length,
      totalCertificates:
        certsRes.count && certsRes.count > 0
          ? certsRes.count
          : getDefaultCertificates().length,
      totalMessages: allMsgsCount.count ?? 0,
      unreadMessages: unreadCount.count ?? 0,
      hireMeAvailable:
        typeof hireMeSetting === "boolean"
          ? hireMeSetting
          : defaultSettings.hireMeAvailable,
      resumeUploaded: Boolean(resumeRes.data),
      recentMessages,
      supabaseConfigured: true,
      schemaReady: true,
    },
  };
}

/* ============================================================================
   PROFILE & ABOUT (`profiles` table)
   ============================================================================ */

export async function fetchAdminProfile(
  supabase: SupabaseClient
): Promise<
  ServiceResult<{ profile: ProfileSettingsRecord; fromDatabase: boolean }>
> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return {
        ok: true,
        data: { profile: getDefaultProfile(), fromDatabase: false },
      };
    }
    return failResult(classified.code, classified.message);
  }

  if (!data) {
    return {
      ok: true,
      data: { profile: getDefaultProfile(), fromDatabase: false },
    };
  }

  const aboutParagraphs = String(data.about ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    ok: true,
    data: {
      fromDatabase: true,
      profile: {
        id: data.id,
        name: data.full_name,
        positioning: data.professional_title,
        headline: data.headline ?? "Building. Learning. Improving.",
        heroIntro: data.hero_intro ?? "",
        aboutParagraphs,
        location: data.location ?? "",
        email: data.contact_email,
        educationDegree: data.degree,
        educationField: data.branch,
        educationInstitution: data.college,
        educationAffiliation: data.affiliation ?? "Affiliated with AKTU",
        educationStage: data.current_year,
        expectedGraduation: data.graduation_year,
        photoUrl: data.profile_image_url ?? null,
        photoStoragePath: data.profile_image_path ?? null,
      },
    },
  };
}

export async function saveAdminProfile(
  supabase: SupabaseClient,
  input: ProfileSettingsRecord
): Promise<ServiceResult<ProfileSettingsRecord>> {
  const { data: existing } = await supabase
    .from("profiles")
    .select("profile_image_path")
    .eq("id", "default")
    .maybeSingle();

  const oldPath = existing?.profile_image_path ?? null;

  const payload = {
    id: "default",
    full_name: input.name.trim(),
    professional_title: input.positioning.trim(),
    headline: input.headline.trim(),
    hero_intro: input.heroIntro.trim(),
    about: input.aboutParagraphs
      .map((p) => p.trim())
      .filter(Boolean)
      .join("\n\n"),
    location: input.location.trim(),
    contact_email: input.email.trim(),
    degree: input.educationDegree.trim(),
    branch: input.educationField.trim(),
    college: input.educationInstitution.trim(),
    affiliation: input.educationAffiliation.trim(),
    current_year: input.educationStage.trim(),
    graduation_year: input.expectedGraduation.trim(),
    profile_image_url: input.photoUrl,
    profile_image_path: input.photoStoragePath,
  };

  const { error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (oldPath && oldPath !== input.photoStoragePath) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.profileImages,
      oldPath
    );
  }

  return { ok: true, data: input };
}

/* ============================================================================
   SKILLS CRUD (`skills` table)
   ============================================================================ */

export async function fetchAdminSkills(
  supabase: SupabaseClient
): Promise<ServiceResult<{ skills: SkillRecord[]; fromDatabase: boolean }>> {
  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return {
        ok: true,
        data: { skills: getDefaultSkills(), fromDatabase: false },
      };
    }
    return failResult(classified.code, classified.message);
  }

  if (!data || data.length === 0) {
    return {
      ok: true,
      data: { skills: getDefaultSkills(), fromDatabase: false },
    };
  }

  return {
    ok: true,
    data: {
      fromDatabase: true,
      skills: data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        sortOrder: row.display_order,
      })),
    },
  };
}

export async function syncSeedSkillsIfNeeded(
  supabase: SupabaseClient
): Promise<ServiceResult<SkillRecord[]>> {
  const defaults = getDefaultSkills();
  const { data: existing, error: readErr } = await supabase
    .from("skills")
    .select("id")
    .limit(1);

  if (readErr) {
    const classified = classifySupabaseError(readErr);
    return failResult(classified.code, classified.message);
  }

  if (existing && existing.length > 0) {
    const listRes = await fetchAdminSkills(supabase);
    return listRes.ok ? { ok: true, data: listRes.data.skills } : listRes;
  }

  const { data, error } = await supabase
    .from("skills")
    .insert(
      defaults.map((s) => ({
        name: s.name,
        category: s.category,
        display_order: s.sortOrder,
      }))
    )
    .select("*");

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return {
    ok: true,
    data: (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      sortOrder: row.display_order,
    })),
  };
}

export async function createSkillRecord(
  supabase: SupabaseClient,
  input: Omit<SkillRecord, "id">
): Promise<ServiceResult<SkillRecord>> {
  const { data, error } = await supabase
    .from("skills")
    .insert({
      name: input.name.trim(),
      category: input.category,
      display_order: input.sortOrder,
    })
    .select("*")
    .single();

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return {
    ok: true,
    data: {
      id: data.id,
      name: data.name,
      category: data.category,
      sortOrder: data.display_order,
    },
  };
}

export async function updateSkillRecord(
  supabase: SupabaseClient,
  input: SkillRecord
): Promise<ServiceResult<SkillRecord>> {
  const { data, error } = await supabase
    .from("skills")
    .update({
      name: input.name.trim(),
      category: input.category,
      display_order: input.sortOrder,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return {
    ok: true,
    data: {
      id: data.id,
      name: data.name,
      category: data.category,
      sortOrder: data.display_order,
    },
  };
}

export async function deleteSkillRecord(
  supabase: SupabaseClient,
  id: string
): Promise<ServiceResult<{ id: string }>> {
  const { error } = await supabase.from("skills").delete().eq("id", id);

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return { ok: true, data: { id } };
}

/* ============================================================================
   PROJECTS CRUD (`projects` table)
   ============================================================================ */

function mapDefaultProjectsToAdmin(): AdminProjectRow[] {
  return getDefaultProjects().map((p) => ({
    ...p,
    thumbnailUrl: null,
    thumbnailStoragePath: null,
    screenshots: [],
  }));
}

export async function fetchAdminProjects(
  supabase: SupabaseClient
): Promise<ServiceResult<{ projects: AdminProjectRow[]; fromDatabase: boolean }>> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return {
        ok: true,
        data: { projects: mapDefaultProjectsToAdmin(), fromDatabase: false },
      };
    }
    return failResult(classified.code, classified.message);
  }

  if (!data || data.length === 0) {
    return {
      ok: true,
      data: { projects: mapDefaultProjectsToAdmin(), fromDatabase: false },
    };
  }

  return {
    ok: true,
    data: {
      fromDatabase: true,
      projects: data.map((row) => ({
        id: row.id,
        slug: row.slug,
        order: row.display_order,
        featured: Boolean(row.featured),
        visible: Boolean(row.visible),
        index: String(row.display_order).padStart(2, "0"),
        title: row.title,
        fullTitle: row.subtitle,
        category: row.category,
        statusLabel: row.status_label,
        visualMotif: row.visual_motif ?? "organ-grid",
        shortDescription: row.short_description,
        overview: row.full_description,
        problemStatement: row.problem_statement ?? "",
        solution: row.solution ?? "",
        solutionDecisions: Array.isArray(row.solution_decisions)
          ? row.solution_decisions
          : [],
        frontHighlights: Array.isArray(row.technologies)
          ? row.technologies.slice(0, 4)
          : [],
        backFeatures: Array.isArray(row.features) ? row.features : [],
        featureGroups: Array.isArray(row.feature_groups)
          ? row.feature_groups
          : [],
        currentStack:
          Array.isArray(row.current_stack) && row.current_stack.length > 0
            ? row.current_stack
            : [
                {
                  layer: "Technologies",
                  technologies: Array.isArray(row.technologies)
                    ? row.technologies
                    : [],
                },
              ],
        plannedStack: Array.isArray(row.planned_stack)
          ? row.planned_stack
          : undefined,
        technicalAccuracyNote: row.technical_accuracy_note ?? "",
        disclaimer: row.disclaimer ?? undefined,
        contextSpecs: Array.isArray(row.context_specs)
          ? row.context_specs
          : [],
        learningAndContribution: Array.isArray(row.learning_and_contribution)
          ? row.learning_and_contribution
          : [],
        githubUrl: row.github_url,
        liveDemoUrl: row.live_url ?? null,
        thumbnailStem: `assets/projects/${row.slug}/cover`,
        expectedThumbnailPath: `public/assets/projects/${row.slug}/cover.png`,
        screenshotSlots: [],
        thumbnailUrl: row.thumbnail_url ?? null,
        thumbnailStoragePath: row.thumbnail_path ?? null,
        screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
      })),
    },
  };
}

export async function upsertAdminProject(
  supabase: SupabaseClient,
  input: AdminProjectRow
): Promise<ServiceResult<AdminProjectRow>> {
  const { data: existing } = await supabase
    .from("projects")
    .select("thumbnail_path, screenshots")
    .eq("slug", input.slug.trim())
    .maybeSingle();

  const oldThumb = existing?.thumbnail_path ?? null;
  const oldShots: Array<{ storagePath?: string }> = Array.isArray(
    existing?.screenshots
  )
    ? existing.screenshots
    : [];

  const allTechs = input.currentStack.flatMap((l) => l.technologies);

  const payload = {
    slug: input.slug.trim(),
    title: input.title.trim(),
    subtitle: input.fullTitle.trim(),
    category: input.category.trim(),
    status_label: input.statusLabel.trim(),
    visual_motif: input.visualMotif,
    short_description: input.shortDescription.trim(),
    full_description: input.overview.trim(),
    problem_statement: input.problemStatement.trim(),
    solution: input.solution.trim(),
    solution_decisions: input.solutionDecisions,
    features: input.backFeatures,
    feature_groups: input.featureGroups,
    technologies: allTechs,
    current_stack: input.currentStack,
    planned_stack: input.plannedStack ?? null,
    context_specs: input.contextSpecs,
    learning_and_contribution: input.learningAndContribution,
    technical_accuracy_note: input.technicalAccuracyNote,
    disclaimer: input.disclaimer ?? null,
    github_url: input.githubUrl.trim(),
    live_url: input.liveDemoUrl ? input.liveDemoUrl.trim() : null,
    thumbnail_url: input.thumbnailUrl,
    thumbnail_path: input.thumbnailStoragePath,
    screenshots: input.screenshots,
    featured: input.featured,
    visible: input.visible,
    display_order: input.order,
  };

  const { data, error } = await supabase
    .from("projects")
    .upsert(payload, { onConflict: "slug" })
    .select("*")
    .single();

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (oldThumb && oldThumb !== input.thumbnailStoragePath) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.projectImages,
      oldThumb
    );
  }

  const nextShotPaths = new Set(
    input.screenshots.map((s) => s.storagePath).filter(Boolean)
  );
  for (const oldShot of oldShots) {
    if (oldShot.storagePath && !nextShotPaths.has(oldShot.storagePath)) {
      await deleteStorageObjectIfUnreferenced(
        supabase,
        SUPABASE_BUCKETS.projectImages,
        oldShot.storagePath
      );
    }
  }

  return {
    ok: true,
    data: { ...input, id: data.id },
  };
}

export async function deleteAdminProject(
  supabase: SupabaseClient,
  id: string
): Promise<ServiceResult<{ id: string }>> {
  const { data: existing } = await supabase
    .from("projects")
    .select("thumbnail_path, screenshots")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (existing?.thumbnail_path) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.projectImages,
      existing.thumbnail_path
    );
  }
  if (Array.isArray(existing?.screenshots)) {
    for (const s of existing.screenshots) {
      if (s?.storagePath) {
        await deleteStorageObjectIfUnreferenced(
          supabase,
          SUPABASE_BUCKETS.projectImages,
          s.storagePath
        );
      }
    }
  }

  return { ok: true, data: { id } };
}

/* ============================================================================
   CERTIFICATES (`certificates` table)
   ============================================================================ */

export async function fetchAdminCertificates(
  supabase: SupabaseClient
): Promise<
  ServiceResult<{ certificates: CertificateRecord[]; fromDatabase: boolean }>
> {
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return {
        ok: true,
        data: { certificates: getDefaultCertificates(), fromDatabase: false },
      };
    }
    return failResult(classified.code, classified.message);
  }

  if (!data || data.length === 0) {
    return {
      ok: true,
      data: { certificates: getDefaultCertificates(), fromDatabase: false },
    };
  }

  return {
    ok: true,
    data: {
      fromDatabase: true,
      certificates: data.map((row) => ({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle ?? "",
        issuer: row.issuer,
        issueDate: row.issue_date,
        duration: row.duration ?? "",
        description: row.description ?? "",
        imageUrl: row.image_url ?? null,
        storagePath: row.storage_path ?? null,
        sortOrder: row.display_order,
      })),
    },
  };
}

export async function saveCertificateRecord(
  supabase: SupabaseClient,
  input: Omit<CertificateRecord, "id"> & { id?: string }
): Promise<ServiceResult<CertificateRecord>> {
  const isUuid =
    Boolean(input.id) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      input.id ?? ""
    );

  let oldPath: string | null = null;
  if (isUuid) {
    const { data: existing } = await supabase
      .from("certificates")
      .select("storage_path")
      .eq("id", input.id!)
      .maybeSingle();
    oldPath = existing?.storage_path ?? null;
  }

  const payload = {
    title: input.title.trim(),
    subtitle: input.subtitle.trim(),
    issuer: input.issuer.trim(),
    issue_date: input.issueDate.trim(),
    duration: input.duration.trim(),
    description: input.description.trim(),
    image_url: input.imageUrl,
    storage_path: input.storagePath,
    display_order: input.sortOrder,
  };

  const query = isUuid
    ? supabase
        .from("certificates")
        .update(payload)
        .eq("id", input.id!)
        .select("*")
        .single()
    : supabase.from("certificates").insert(payload).select("*").single();

  const { data, error } = await query;

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (oldPath && oldPath !== input.storagePath) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.certificates,
      oldPath
    );
  }

  return {
    ok: true,
    data: {
      id: data.id,
      title: data.title,
      subtitle: data.subtitle ?? "",
      issuer: data.issuer,
      issueDate: data.issue_date,
      duration: data.duration ?? "",
      description: data.description ?? "",
      imageUrl: data.image_url ?? null,
      storagePath: data.storage_path ?? null,
      sortOrder: data.display_order,
    },
  };
}

export async function deleteCertificateRecord(
  supabase: SupabaseClient,
  id: string
): Promise<ServiceResult<{ id: string }>> {
  const { data: existing } = await supabase
    .from("certificates")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("certificates").delete().eq("id", id);

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (existing?.storage_path) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.certificates,
      existing.storage_path
    );
  }

  return { ok: true, data: { id } };
}

/* ============================================================================
   RESUME (`resumes` table)
   ============================================================================ */

export async function fetchAdminResume(
  supabase: SupabaseClient
): Promise<ServiceResult<ResumeRecord | null>> {
  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return { ok: true, data: null };
    }
    return failResult(classified.code, classified.message);
  }

  if (!data) {
    return { ok: true, data: null };
  }

  return {
    ok: true,
    data: {
      id: data.id,
      fileName: data.file_name,
      fileUrl: data.file_url,
      storagePath: data.storage_path,
      fileSizeBytes: data.file_size_bytes,
      uploadedAt: data.uploaded_at,
    },
  };
}

export async function saveResumeRecord(
  supabase: SupabaseClient,
  input: Omit<ResumeRecord, "id" | "uploadedAt">
): Promise<ServiceResult<ResumeRecord>> {
  const { data: existing } = await supabase
    .from("resumes")
    .select("storage_path")
    .eq("id", "default")
    .maybeSingle();

  const oldPath = existing?.storage_path ?? null;

  const payload = {
    id: "default",
    file_name: input.fileName,
    file_url: input.fileUrl,
    storage_path: input.storagePath,
    file_size_bytes: input.fileSizeBytes,
    uploaded_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("resumes")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  if (oldPath && oldPath !== input.storagePath) {
    await deleteStorageObjectIfUnreferenced(
      supabase,
      SUPABASE_BUCKETS.resumes,
      oldPath
    );
  }

  return {
    ok: true,
    data: {
      id: data.id,
      fileName: data.file_name,
      fileUrl: data.file_url,
      storagePath: data.storage_path,
      fileSizeBytes: data.file_size_bytes,
      uploadedAt: data.uploaded_at,
    },
  };
}

export async function removeResumeRecord(
  supabase: SupabaseClient,
  storagePath: string | null
): Promise<ServiceResult<{ removed: boolean }>> {
  const { error } = await supabase.from("resumes").delete().eq("id", "default");

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  await deleteStorageObjectIfUnreferenced(
    supabase,
    SUPABASE_BUCKETS.resumes,
    storagePath
  );

  return { ok: true, data: { removed: true } };
}

/* ============================================================================
   SOCIAL LINKS & SITE SETTINGS (`social_links` + `site_settings` tables)
   ============================================================================ */

function settingsRowsToRecord(
  rows: Array<{ setting_key: string; setting_value: unknown }>
): WebsiteSettingsRecord {
  const defaults = getDefaultWebsiteSettings();
  const map = new Map(rows.map((r) => [r.setting_key, r.setting_value]));

  return {
    id: "default",
    hireMeAvailable:
      typeof map.get("hire_me_available") === "boolean"
        ? (map.get("hire_me_available") as boolean)
        : defaults.hireMeAvailable,
    hireMeBadge:
      typeof map.get("hire_me_badge") === "string"
        ? (map.get("hire_me_badge") as string)
        : defaults.hireMeBadge,
    hireMeHeading:
      typeof map.get("hire_me_heading") === "string"
        ? (map.get("hire_me_heading") as string)
        : defaults.hireMeHeading,
    hireMeDescription:
      typeof map.get("hire_me_description") === "string"
        ? (map.get("hire_me_description") as string)
        : defaults.hireMeDescription,
    publicContactNote:
      typeof map.get("public_contact_note") === "string"
        ? (map.get("public_contact_note") as string)
        : defaults.publicContactNote,
    siteTitle:
      typeof map.get("site_title") === "string"
        ? (map.get("site_title") as string)
        : defaults.siteTitle,
    siteTagline:
      typeof map.get("site_tagline") === "string"
        ? (map.get("site_tagline") as string)
        : defaults.siteTagline,
  };
}

export async function fetchSocialLinksAndSettings(supabase: SupabaseClient): Promise<
  ServiceResult<{
    socialLinks: SocialLinkRecord[];
    settings: WebsiteSettingsRecord;
    fromDatabase: boolean;
  }>
> {
  const [socialsRes, settingsRes] = await Promise.all([
    supabase
      .from("social_links")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase.from("site_settings").select("setting_key, setting_value"),
  ]);

  if (
    socialsRes.error &&
    classifySupabaseError(socialsRes.error).code === "TABLE_MISSING"
  ) {
    return {
      ok: true,
      data: {
        socialLinks: getDefaultSocialLinks(),
        settings: getDefaultWebsiteSettings(),
        fromDatabase: false,
      },
    };
  }

  const socialLinks: SocialLinkRecord[] =
    socialsRes.data && socialsRes.data.length > 0
      ? socialsRes.data.map((s) => ({
          id: s.id,
          platform: s.platform,
          label: s.label,
          handle: s.handle ?? "",
          url: s.url,
          sortOrder: s.display_order,
          visible: Boolean(s.visible),
        }))
      : getDefaultSocialLinks();

  const settingsRows = settingsRes.data ?? [];
  const settings =
    settingsRows.length > 0
      ? settingsRowsToRecord(settingsRows)
      : getDefaultWebsiteSettings();

  return {
    ok: true,
    data: {
      socialLinks,
      settings,
      fromDatabase: settingsRows.length > 0 || (socialsRes.data?.length ?? 0) > 0,
    },
  };
}

export async function saveSocialLinksAndSettings(
  supabase: SupabaseClient,
  socialLinks: SocialLinkRecord[],
  settings: WebsiteSettingsRecord
): Promise<ServiceResult<{ saved: boolean }>> {
  const kvPairs = [
    { setting_key: "hire_me_available", setting_value: settings.hireMeAvailable },
    { setting_key: "hire_me_badge", setting_value: settings.hireMeBadge.trim() },
    { setting_key: "hire_me_heading", setting_value: settings.hireMeHeading.trim() },
    {
      setting_key: "hire_me_description",
      setting_value: settings.hireMeDescription.trim(),
    },
    {
      setting_key: "public_contact_note",
      setting_value: settings.publicContactNote.trim(),
    },
    { setting_key: "site_title", setting_value: settings.siteTitle.trim() },
    { setting_key: "site_tagline", setting_value: settings.siteTagline.trim() },
  ];

  const { error: settingsErr } = await supabase
    .from("site_settings")
    .upsert(kvPairs, { onConflict: "setting_key" });

  if (settingsErr) {
    const classified = classifySupabaseError(settingsErr);
    return failResult(classified.code, classified.message);
  }

  const { error: socialsErr } = await supabase.from("social_links").upsert(
    socialLinks.map((item, idx) => ({
      platform: item.platform,
      label: item.label.trim(),
      handle: item.handle.trim(),
      url: item.url.trim(),
      display_order: idx + 1,
      visible: item.visible !== false,
    })),
    { onConflict: "platform" }
  );

  if (socialsErr) {
    const classified = classifySupabaseError(socialsErr);
    return failResult(classified.code, classified.message);
  }

  return { ok: true, data: { saved: true } };
}

/* ============================================================================
   CONTACT MESSAGES
   ============================================================================ */

export async function fetchContactMessages(
  supabase: SupabaseClient
): Promise<
  ServiceResult<{ messages: ContactMessageRecord[]; schemaReady: boolean }>
> {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    const classified = classifySupabaseError(error);
    if (classified.code === "TABLE_MISSING") {
      return { ok: true, data: { messages: [], schemaReady: false } };
    }
    return failResult(classified.code, classified.message);
  }

  return {
    ok: true,
    data: {
      schemaReady: true,
      messages: (data ?? []).map((m) => ({
        id: m.id,
        senderName: m.sender_name,
        senderEmail: m.sender_email,
        subject: m.subject ?? "",
        message: m.message,
        isRead: Boolean(m.is_read),
        createdAt: m.created_at,
      })),
    },
  };
}

export async function toggleMessageReadStatus(
  supabase: SupabaseClient,
  id: string,
  isRead: boolean
): Promise<ServiceResult<{ id: string; isRead: boolean }>> {
  const { error } = await supabase
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", id);

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return { ok: true, data: { id, isRead } };
}

export async function deleteContactMessage(
  supabase: SupabaseClient,
  id: string
): Promise<ServiceResult<{ id: string }>> {
  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) {
    const classified = classifySupabaseError(error);
    return failResult(classified.code, classified.message);
  }

  return { ok: true, data: { id } };
}

/* ============================================================================
   STORAGE UPLOAD HELPER
   ============================================================================ */

export async function uploadFileToBucket(
  supabase: SupabaseClient,
  options: {
    bucket: PortfolioBucket;
    path: string;
    file: File;
  }
): Promise<ServiceResult<{ publicUrl: string; storagePath: string }>> {
  const arrayBuffer = await options.file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from(options.bucket)
    .upload(options.path, buffer, {
      contentType: options.file.type,
      upsert: true,
    });

  if (uploadError) {
    const classified = classifySupabaseError(uploadError);
    return failResult(classified.code, classified.message);
  }

  const { data } = supabase.storage
    .from(options.bucket)
    .getPublicUrl(options.path);

  return {
    ok: true,
    data: {
      publicUrl: data.publicUrl,
      storagePath: options.path,
    },
  };
}
