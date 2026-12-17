import { NextResponse } from "next/server";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";
import { checkRateLimit, hashClientIp } from "@/lib/rateLimit";
import { sendContactNotification } from "@/lib/services/emailNotify";
import { classifySupabaseError } from "@/lib/services/errors";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
  const clientIp = forwardedFor.split(",")[0]?.trim() || "unknown";
  const rate = checkRateLimit(`contact:${clientIp}`, 5, 10 * 60 * 1000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before sending another message.`,
      },
      { status: 429 }
    );
  }

  const body = (await request.json()) as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
    website?: string; // Honeypot field
  };

  // Silently reject automated bot submissions filling the hidden honeypot
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      data: { received: true, emailNotification: "skipped_unconfigured" },
    });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const subject = body.subject?.trim() ?? "";
  const message = body.message?.trim() ?? "";

  if (
    name.length < 2 ||
    name.length > 120 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    subject.length > 200 ||
    message.length < 10 ||
    message.length > 4000
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        error:
          "Please enter a valid name (2-120 chars), email address, subject, and message (10-4000 chars).",
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error:
          "Supabase database is not configured yet. Use the direct email link below to send your message.",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error: "Unable to initialize database connection.",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("contact_messages").insert({
    sender_name: name,
    sender_email: email,
    subject,
    message,
    is_read: false,
    ip_hash: hashClientIp(clientIp),
  });

  if (error) {
    const classified = classifySupabaseError(error);
    return NextResponse.json(
      { ok: false, code: classified.code, error: classified.message },
      { status: 400 }
    );
  }

  // Trigger optional server-side email notification without failing message storage
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("contact_email")
    .eq("id", "default")
    .maybeSingle();

  const recipientEmail =
    profileRow?.contact_email?.trim() || PORTFOLIO_PROFILE.email;

  const notifyRes = await sendContactNotification({
    senderName: name,
    senderEmail: email,
    subject,
    message,
    recipientEmail,
  });

  return NextResponse.json({
    ok: true,
    data: {
      received: true,
      emailNotification: notifyRes.status,
    },
  });
}
