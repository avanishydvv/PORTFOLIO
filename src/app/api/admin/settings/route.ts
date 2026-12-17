import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { sanitizeHttpUrl } from "@/lib/security";
import {
  fetchSocialLinksAndSettings,
  saveSocialLinksAndSettings,
} from "@/lib/services/adminRepositories";
import { verifyAdminRequest } from "@/lib/supabase/auth";
import type { SocialLinkRecord, WebsiteSettingsRecord } from "@/types/admin";

export async function GET() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const res = await fetchSocialLinksAndSettings(auth.supabase);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PUT(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    socialLinks: SocialLinkRecord[];
    settings: WebsiteSettingsRecord;
  };

  if (!body?.settings || !Array.isArray(body?.socialLinks)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", error: "Invalid settings payload." },
      { status: 400 }
    );
  }

  const sanitizedLinks = [];
  for (const link of body.socialLinks) {
    const cleanUrl = sanitizeHttpUrl(link.url);
    if (!cleanUrl) {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION",
          error: `Social link URL for ${link.label} must be a valid http:// or https:// URL.`,
        },
        { status: 400 }
      );
    }
    sanitizedLinks.push({ ...link, url: cleanUrl });
  }

  const res = await saveSocialLinksAndSettings(
    auth.supabase,
    sanitizedLinks,
    body.settings
  );

  if (res.ok) {
    revalidatePath("/", "layout");
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
