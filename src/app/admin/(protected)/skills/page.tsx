import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchAdminSkills } from "@/lib/services/adminRepositories";
import { getDefaultSkills } from "@/lib/services/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SkillsManager } from "./SkillsManager";

export default async function AdminSkillsPage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchAdminSkills(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  const data = res?.ok
    ? res.data
    : { skills: getDefaultSkills(), fromDatabase: false };

  return (
    <SkillsManager
      initialSkills={data.skills}
      fromDatabase={data.fromDatabase}
    />
  );
}
