import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isAdminUser } from "@/lib/supabase/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export { isAdminUser };

/**
 * Server-side guard for protected admin pages.
 * Redirects unauthenticated or non-admin users to /admin/login.
 */
export async function requireAdminSession(): Promise<{
  user: User;
}> {
  if (!isSupabaseConfigured()) {
    redirect("/admin/login?error=unconfigured");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/admin/login?error=unconfigured");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  if (!isAdminUser(user)) {
    redirect("/admin/login?error=forbidden");
  }

  return { user };
}

/**
 * Non-redirecting admin verifier for API routes and server actions.
 */
export async function verifyAdminRequest(): Promise<
  | { ok: true; user: User; supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>> }
  | { ok: false; status: 401 | 403 | 503; error: string }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Supabase environment variables are not configured.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Unable to initialize Supabase server client.",
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required.",
    };
  }

  if (!isAdminUser(user)) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: account does not have server-assigned admin role.",
    };
  }

  return { ok: true, user, supabase };
}
