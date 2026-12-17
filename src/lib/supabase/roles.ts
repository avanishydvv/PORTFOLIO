import type { User } from "@supabase/supabase-js";

/**
 * Checks strictly against server-controlled `app_metadata.role === "admin"`.
 * Never trusts user-editable `user_metadata`.
 */
export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return user.app_metadata?.role === "admin";
}
