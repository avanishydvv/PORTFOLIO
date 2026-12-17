import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchAdminProjects } from "@/lib/services/adminRepositories";
import { getDefaultProjects } from "@/lib/services/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProjectsManager } from "./ProjectsManager";

export default async function AdminProjectsPage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchAdminProjects(supabase) : null;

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
        projects: getDefaultProjects().map((p) => ({
          ...p,
          thumbnailUrl: null,
          thumbnailStoragePath: null,
          screenshots: [],
        })),
        fromDatabase: false,
      };

  return (
    <ProjectsManager
      initialProjects={data.projects}
      fromDatabase={data.fromDatabase}
    />
  );
}
