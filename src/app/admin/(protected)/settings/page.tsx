import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchSocialLinksAndSettings } from "@/lib/services/adminRepositories";
import {
  getDefaultSocialLinks,
  getDefaultWebsiteSettings,
} from "@/lib/services/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SettingsManager } from "./SettingsManager";

export default async function AdminSettingsPage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchSocialLinksAndSettings(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  const data = res?.ok
    ? res.data
    : {
        socialLinks: getDefaultSocialLinks(),
        settings: getDefaultWebsiteSettings(),
        fromDatabase: false,
      };

  return (
    <SettingsManager
      initialSocialLinks={data.socialLinks}
      initialSettings={data.settings}
      fromDatabase={data.fromDatabase}
    />
  );
}
