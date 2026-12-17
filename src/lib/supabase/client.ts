import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "@/lib/supabase/config";

/**
 * Creates a browser Supabase client when public environment variables are configured.
 * Returns null if Supabase has not been configured yet.
 */
export function createSupabaseBrowserClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    return null;
  }

  return createBrowserClient(env.url, env.anonKey);
}
