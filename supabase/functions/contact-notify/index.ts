// Supabase Edge Function: contact-notify
// Deploy with: supabase functions deploy contact-notify
// Required Secrets: RESEND_API_KEY, CONTACT_NOTIFICATION_EMAIL, RESEND_FROM_EMAIL

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

interface ContactPayload {
  senderName: string;
  senderEmail: string;
  subject?: string;
  message: string;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const recipient = Deno.env.get("CONTACT_NOTIFICATION_EMAIL");
  const fromEmail =
    Deno.env.get("RESEND_FROM_EMAIL") ?? "Portfolio Contact <onboarding@resend.dev>";

  if (!resendApiKey || !recipient) {
    return new Response(
      JSON.stringify({ error: "Email provider secrets not configured." }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  const body = (await req.json()) as ContactPayload;
  if (!body.senderName || !body.senderEmail || !body.message) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const resendResp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [recipient],
      reply_to: body.senderEmail,
      subject: `[Portfolio Contact] ${body.subject || "New Inquiry"}`,
      text: `From: ${body.senderName} <${body.senderEmail}>\n\n${body.message}`,
    }),
  });

  if (!resendResp.ok) {
    return new Response(
      JSON.stringify({ error: `Email delivery failed (${resendResp.status})` }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
