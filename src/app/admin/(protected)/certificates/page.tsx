import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchAdminCertificates } from "@/lib/services/adminRepositories";
import { getDefaultCertificates } from "@/lib/services/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CertificatesManager } from "./CertificatesManager";

export default async function AdminCertificatesPage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchAdminCertificates(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  const data = res?.ok
    ? res.data
    : { certificates: getDefaultCertificates(), fromDatabase: false };

  return (
    <CertificatesManager
      initialCertificates={data.certificates}
      fromDatabase={data.fromDatabase}
    />
  );
}
