import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdminSession();

  return (
    <AdminShell userEmail={user.email ?? "Administrator"}>
      {children}
    </AdminShell>
  );
}
