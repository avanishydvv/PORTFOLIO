import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  fetchAdminProfile,
  saveAdminProfile,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import type { ProfileSettingsRecord } from "@/types/admin";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchAdminProfile(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PUT(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as ProfileSettingsRecord;
  if (!body.name?.trim() || !body.email?.trim()) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Name and contact email are required." },
      { status: 400 }
    );
  }

  const res = await saveAdminProfile(auth.supabase, body);
  if (res.ok) {
    revalidatePath("/", "layout");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
