import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchAdminProfile } from "@/lib/services/adminRepositories";
import { getDefaultProfile } from "@/lib/services/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfileManager } from "./ProfileManager";

export default async function AdminProfilePage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchAdminProfile(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  const data = res?.ok
    ? res.data
    : { profile: getDefaultProfile(), fromDatabase: false };

  return (
    <ProfileManager
      initialProfile={data.profile}
      fromDatabase={data.fromDatabase}
    />
  );
}
