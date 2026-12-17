import { NextResponse } from "next/server";
import { validateFileSignature } from "@/lib/security";
import { uploadFileToBucket } from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import {
  SUPABASE_BUCKETS,
  type PortfolioBucket,
} from "@/lib/supabase/config";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function resolveBucketForFolder(folder: string): PortfolioBucket {
  if (folder.startsWith("profile")) {
    return SUPABASE_BUCKETS.profileImages;
  }
  if (folder.startsWith("certificates")) {
    return SUPABASE_BUCKETS.certificates;
  }
  return SUPABASE_BUCKETS.projectImages;
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const rawFolder = String(formData.get("folder") ?? "projects");
  const safeFolder = rawFolder.replace(/[^a-z0-9-_\/]/gi, "").replace(/^\/+|\/+$/g, "");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "No image file provided." },
      { status: 400 }
    );
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Only PNG, JPG, or WEBP images are supported.",
      },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Image size must be between 1 byte and 5 MB.",
      },
      { status: 400 }
    );
  }

  const bucket = resolveBucketForFolder(safeFolder);
  const sigType =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : "jpeg";
  const headerBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!validateFileSignature(headerBytes, sigType)) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "File content does not match declared image format.",
      },
      { status: 400 }
    );
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : "jpg";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const storagePath = `${safeFolder || "uploads"}/${safeName}`;

  const res = await uploadFileToBucket(auth.supabase, {
    bucket,
    path: storagePath,
    file,
  });

  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
