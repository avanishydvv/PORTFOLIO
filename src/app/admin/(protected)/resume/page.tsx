import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchAdminResume } from "@/lib/services/adminRepositories";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ResumeManager } from "./ResumeManager";

export default async function AdminResumePage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchAdminResume(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  return <ResumeManager initialResume={res?.ok ? res.data : null} />;
}
