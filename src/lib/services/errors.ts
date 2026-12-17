import type { ServiceErrorCode, ServiceResult } from "@/types/admin";

interface SupabaseLikeError {
  code?: string;
  message?: string;
  statusCode?: string | number;
}

export function classifySupabaseError(err: unknown): {
  code: ServiceErrorCode;
  message: string;
} {
  if (!err || typeof err !== "object") {
    return { code: "UNKNOWN", message: "Unexpected database error occurred." };
  }

  const e = err as SupabaseLikeError;
  const msg = e.message ?? "Database operation failed.";
  const pgCode = e.code ?? "";

  if (
    pgCode === "42P01" ||
    pgCode === "PGRST205" ||
    msg.toLowerCase().includes("could not find the table") ||
    msg.toLowerCase().includes("does not exist")
  ) {
    return {
      code: "TABLE_MISSING",
      message:
        "Supabase tables are not initialized yet. Run supabase/schema.sql in your Supabase SQL Editor first.",
    };
  }

  if (
    msg.toLowerCase().includes("bucket") &&
    msg.toLowerCase().includes("not found")
  ) {
    return {
      code: "BUCKET_MISSING",
      message:
        "Supabase Storage bucket is missing. Run supabase/schema.sql to create portfolio-media and portfolio-resumes buckets.",
    };
  }

  if (pgCode === "42501" || msg.toLowerCase().includes("row-level security")) {
    return {
      code: "UNAUTHORIZED",
      message:
        "Permission denied by Row Level Security. Ensure this user has app_metadata.role = 'admin'.",
    };
  }

  return { code: "UNKNOWN", message: msg };
}

export function failResult<T>(
  code: ServiceErrorCode,
  error: string
): ServiceResult<T> {
  return { ok: false, code, error };
}
