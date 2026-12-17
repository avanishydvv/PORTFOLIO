export type ServiceErrorCode =
  | "NOT_CONFIGURED"
  | "TABLE_MISSING"
  | "BUCKET_MISSING"
  | "UNAUTHORIZED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "UNKNOWN";

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code: ServiceErrorCode };

export type SkillCategory = "Programming Languages" | "Frontend" | "Tools";

export interface ProfileSettingsRecord {
  id: string;
  name: string;
  positioning: string;
  headline: string;
  heroIntro: string;
  aboutParagraphs: string[];
  location: string;
  email: string;
  educationDegree: string;
  educationField: string;
  educationInstitution: string;
  educationAffiliation: string;
  educationStage: string;
  expectedGraduation: string;
  photoUrl: string | null;
  photoStoragePath: string | null;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: SkillCategory;
  sortOrder: number;
}

export interface CertificateRecord {
  id: string;
  title: string;
  subtitle: string;
  issuer: string;
  issueDate: string;
  duration: string;
  description: string;
  imageUrl: string | null;
  storagePath: string | null;
  sortOrder: number;
}

export interface ResumeRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  storagePath: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  sortOrder: number;
  visible?: boolean;
}

export interface WebsiteSettingsRecord {
  id: string;
  hireMeAvailable: boolean;
  hireMeBadge: string;
  hireMeHeading: string;
  hireMeDescription: string;
  publicContactNote: string;
  siteTitle: string;
  siteTagline: string;
}

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalProjects: number;
  totalSkills: number;
  totalCertificates: number;
  totalMessages: number;
  unreadMessages: number;
  hireMeAvailable: boolean;
  resumeUploaded: boolean;
  recentMessages: ContactMessageRecord[];
  supabaseConfigured: boolean;
  schemaReady: boolean;
}
