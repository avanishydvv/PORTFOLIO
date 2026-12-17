import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { validateFileSignature } from "@/lib/security";
import {
  fetchAdminResume,
  removeResumeRecord,
  saveResumeRecord,
  uploadFileToBucket,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import { SUPABASE_BUCKETS } from "@/lib/supabase/config";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchAdminResume(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Please select a PDF resume file." },
      { status: 400 }
    );
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Only PDF files (.pdf) are allowed for resumes." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_RESUME_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Resume file size must be between 1 byte and 5 MB.",
      },
      { status: 400 }
    );
  }

  const headerBytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!validateFileSignature(headerBytes, "pdf")) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Invalid PDF signature. Upload a valid PDF file.",
      },
      { status: 400 }
    );
  }

  const storagePath = `resume/${Date.now()}-avanish-yadav-resume.pdf`;
  const uploadRes = await uploadFileToBucket(auth.supabase, {
    bucket: SUPABASE_BUCKETS.resumes,
    path: storagePath,
    file,
  });

  if (!uploadRes.ok) {
    return NextResponse.json(uploadRes, { status: 400 });
  }

  const saveRes = await saveResumeRecord(auth.supabase, {
    fileName: file.name,
    fileUrl: uploadRes.data.publicUrl,
    storagePath: uploadRes.data.storagePath,
    fileSizeBytes: file.size,
  });

  if (saveRes.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(saveRes, { status: saveRes.ok ? 200 : 400 });
}

export async function DELETE() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const current = await fetchAdminResume(auth.supabase);
  const storagePath = current.ok ? current.data?.storagePath ?? null : null;

  const res = await removeResumeRecord(auth.supabase, storagePath);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
