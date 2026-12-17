export const SUPABASE_BUCKETS = {
  profileImages: "profile-images",
  projectImages: "project-images",
  certificates: "certificates",
  resumes: "resumes",
} as const;

export type PortfolioBucket =
  (typeof SUPABASE_BUCKETS)[keyof typeof SUPABASE_BUCKETS];

export function getSupabasePublicEnv(): {
  url: string;
  anonKey: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}
