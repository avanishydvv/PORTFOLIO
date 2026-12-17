export type ProjectVisualMotif = "organ-grid" | "focus-rings" | "clinical-triage";

export interface ProjectFeatureGroup {
  moduleName: string;
  items: string[];
}

export interface ProjectStackLayer {
  layer: string;
  technologies: string[];
}

export interface ProjectScreenshotSlot {
  id: string;
  caption: string;
  expectedPath: string;
  assetStem: string;
}

/**
 * Admin-compatible project schema designed for future CRUD, ordering, visibility,
 * featured toggling, and multi-screenshot uploads.
 */
export interface ProjectRecord {
  id: string;
  slug: string;
  order: number;
  featured: boolean;
  visible: boolean;
  index: string;
  title: string;
  fullTitle: string;
  category: string;
  statusLabel: string;
  visualMotif: ProjectVisualMotif;
  shortDescription: string;
  overview: string;
  problemStatement: string;
  solution: string;
  solutionDecisions: string[];
  frontHighlights: string[];
  backFeatures: string[];
  featureGroups: ProjectFeatureGroup[];
  currentStack: ProjectStackLayer[];
  plannedStack?: ProjectStackLayer[];
  technicalAccuracyNote: string;
  disclaimer?: string;
  contextSpecs: Array<{ label: string; value: string }>;
  learningAndContribution: string[];
  githubUrl: string;
  liveDemoUrl: string | null;
  thumbnailStem: string;
  expectedThumbnailPath: string;
  screenshotSlots: ProjectScreenshotSlot[];
}

export interface ResolvedProjectScreenshot extends ProjectScreenshotSlot {
  src: string | null;
}

export interface ResolvedProject extends ProjectRecord {
  thumbnailSrc: string | null;
  screenshots: ResolvedProjectScreenshot[];
}
