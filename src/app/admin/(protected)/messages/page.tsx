import { AdminBanner } from "@/components/admin/AdminFeedback";
import { fetchContactMessages } from "@/lib/services/adminRepositories";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MessagesManager } from "./MessagesManager";

export default async function AdminMessagesPage() {
  const supabase = await createSupabaseServerClient();
  const res = supabase ? await fetchContactMessages(supabase) : null;

  if (res && !res.ok) {
    return (
      <AdminBanner
        message={{ type: "error", title: "LOAD ERROR", text: res.error }}
      />
    );
  }

  const data = res?.ok ? res.data : { messages: [], schemaReady: false };

  return (
    <MessagesManager
      initialMessages={data.messages}
      schemaReady={data.schemaReady}
    />
  );
}
