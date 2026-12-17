import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { sanitizeHttpUrl } from "@/lib/security";
import {
  deleteAdminProject,
  fetchAdminProjects,
  upsertAdminProject,
  type AdminProjectRow,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchAdminProjects(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PUT(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as AdminProjectRow;
  const safeGithubUrl = sanitizeHttpUrl(body.githubUrl);
  const safeLiveUrl = body.liveDemoUrl ? sanitizeHttpUrl(body.liveDemoUrl) : null;

  if (!body.title?.trim() || !body.slug?.trim() || !safeGithubUrl) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Project title, URL slug, and valid HTTP(S) GitHub URL are required.",
      },
      { status: 400 }
    );
  }

  if (body.liveDemoUrl && !safeLiveUrl) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: "Live Demo URL must use http:// or https://.",
      },
      { status: 400 }
    );
  }

  const res = await upsertAdminProject(auth.supabase, {
    ...body,
    githubUrl: safeGithubUrl,
    liveDemoUrl: safeLiveUrl,
  });
  if (res.ok) {
    revalidatePath("/", "page");
    revalidatePath(`/projects/${body.slug}`, "page");
  }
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
      { ok: false, code: "VALIDATION", error: "Project ID is required." },
      { status: 400 }
    );
  }

  const res = await deleteAdminProject(auth.supabase, id);
  if (res.ok) {
    revalidatePath("/", "page");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
