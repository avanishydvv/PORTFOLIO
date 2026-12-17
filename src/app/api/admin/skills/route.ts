import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  createSkillRecord,
  deleteSkillRecord,
  fetchAdminSkills,
  syncSeedSkillsIfNeeded,
  updateSkillRecord,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import type { SkillRecord } from "@/types/admin";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchAdminSkills(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as Omit<SkillRecord, "id">;
  if (!body.name?.trim()) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Skill name is required." },
      { status: 400 }
    );
  }

  await syncSeedSkillsIfNeeded(auth.supabase);
  const res = await createSkillRecord(auth.supabase, body);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PUT(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as SkillRecord;
  if (!body.id || !body.name?.trim()) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Valid skill id and name are required." },
      { status: 400 }
    );
  }

  const res = await updateSkillRecord(auth.supabase, body);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { action?: string; orderedIds?: SkillRecord[] };

  if (body.action === "seed") {
    const res = await syncSeedSkillsIfNeeded(auth.supabase);
    if (res.ok) revalidatePath("/", "page");
    return NextResponse.json(res, { status: res.ok ? 200 : 400 });
  }

  if (body.orderedIds && Array.isArray(body.orderedIds)) {
    for (const item of body.orderedIds) {
      const updateRes = await updateSkillRecord(auth.supabase, item);
      if (!updateRes.ok) {
        return NextResponse.json(updateRes, { status: 400 });
      }
    }
    revalidatePath("/", "page");
    return NextResponse.json({ ok: true, data: body.orderedIds });
  }

  return NextResponse.json(
    { ok: false, code: "VALIDATION", error: "Unsupported skills patch operation." },
    { status: 400 }
  );
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Skill ID is required." },
      { status: 400 }
    );
  }

  const res = await deleteSkillRecord(auth.supabase, id);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
