import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  deleteCertificateRecord,
  fetchAdminCertificates,
  saveCertificateRecord,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import type { CertificateRecord } from "@/types/admin";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchAdminCertificates(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as Omit<CertificateRecord, "id"> & { id?: string };
  if (!body.title?.trim() || !body.issuer?.trim()) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Certificate title and issuing organization are required.",
      },
      { status: 400 }
    );
  }

  const res = await saveCertificateRecord(auth.supabase, body);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PUT(request: Request) {
  return POST(request);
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
      { ok: false, code: "VALIDATION", error: "Certificate ID is required." },
      { status: 400 }
    );
  }

  const res = await deleteCertificateRecord(auth.supabase, id);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
