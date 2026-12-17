import { NextResponse } from "next/server";
import {
  deleteContactMessage,
  fetchContactMessages,
  toggleMessageReadStatus,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchContactMessages(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { id?: string; isRead?: boolean };
  if (!body.id || typeof body.isRead !== "boolean") {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Message id and isRead boolean required." },
      { status: 400 }
    );
  }

  const res = await toggleMessageReadStatus(auth.supabase, body.id, body.isRead);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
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
      { ok: false, code: "VALIDATION", error: "Message ID is required." },
      { status: 400 }
    );
  }

  const res = await deleteContactMessage(auth.supabase, id);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
