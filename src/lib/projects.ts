import { PROJECT_RECORDS } from "@/data/projects";
import { discoverExtraProjectImages, resolvePublicAsset } from "@/lib/assets";
import type { ProjectRecord, ResolvedProject } from "@/types/project";

function hydrateProject(record: ProjectRecord): ResolvedProject {
  const thumbnailSrc = resolvePublicAsset(record.thumbnailStem);

  const screenshots = record.screenshotSlots.map((slot) => ({
    ...slot,
    src: resolvePublicAsset(slot.assetStem),
  }));

  const knownStems = [
    record.thumbnailStem,
    ...record.screenshotSlots.map((s) => s.assetStem),
  ];

  const extraImages = discoverExtraProjectImages(record.slug, knownStems);
  extraImages.forEach((src, idx) => {
    screenshots.push({
      id: `${record.slug}-extra-${idx + 1}`,
      caption: `${record.title} Screenshot ${screenshots.length + 1}`,
      expectedPath: `public${src}`,
      assetStem: src.replace(/^\/+/, "").replace(/\.[^.]+$/, ""),
      src,
    });
  });

  return {
    ...record,
    thumbnailSrc,
    screenshots,
  };
}

/**
 * Returns visible projects ordered by `order` ascending, with resolved public assets.
 */
export function getVisibleProjects(): ResolvedProject[] {
  return [...PROJECT_RECORDS]
    .filter((project) => project.visible)
    .sort((a, b) => a.order - b.order)
    .map(hydrateProject);
}

/**
 * Returns a single visible project by slug, or null if not found / hidden.
 */
export function getProjectBySlug(slug: string): ResolvedProject | null {
  const found = PROJECT_RECORDS.find(
    (project) => project.visible && project.slug === slug
  );
  return found ? hydrateProject(found) : null;
}

/**
 * Returns other visible projects for cross-navigation on case-study pages.
 */
export function getRelatedProjects(currentSlug: string): ResolvedProject[] {
  return getVisibleProjects().filter((project) => project.slug !== currentSlug);
}
