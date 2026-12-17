import fs from "node:fs";
import path from "node:path";

const SUPPORTED_EXTENSIONS = [".webp", ".png", ".jpg", ".jpeg"] as const;

/**
 * Resolves a public asset path (without or with extension) on the server.
 * Returns the public URL path if the file exists, or null to avoid 404 console errors.
 */
export function resolvePublicAsset(relativeStemOrFile: string): string | null {
  const normalized = relativeStemOrFile.replace(/^\/+/, "");
  const publicDir = path.join(process.cwd(), "public");
  const exactPath = path.join(publicDir, normalized);

  if (path.extname(normalized)) {
    return fs.existsSync(exactPath) ? `/${normalized}` : null;
  }

  for (const ext of SUPPORTED_EXTENSIONS) {
    const candidate = `${normalized}${ext}`;
    if (fs.existsSync(path.join(publicDir, candidate))) {
      return `/${candidate}`;
    }
  }

  return null;
}

/**
 * Discovers any additional screenshots placed inside `public/assets/projects/<slug>/`
 * beyond predefined slots so future uploads work seamlessly.
 */
export function discoverExtraProjectImages(
  slug: string,
  excludeStems: string[]
): string[] {
  const dir = path.join(process.cwd(), "public", "assets", "projects", slug);
  if (!fs.existsSync(dir)) {
    return [];
  }

  const excluded = new Set(excludeStems.map((s) => path.basename(s).toLowerCase()));
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const stem = path.basename(entry.name, ext).toLowerCase();
    if (
      SUPPORTED_EXTENSIONS.includes(ext as (typeof SUPPORTED_EXTENSIONS)[number]) &&
      !excluded.has(stem)
    ) {
      results.push(`/assets/projects/${slug}/${entry.name}`);
    }
  }

  return results.sort();
}
