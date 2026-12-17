export interface EmailNotifyPayload {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  recipientEmail: string;
}

export interface EmailNotifyResult {
  status: "sent" | "skipped_unconfigured" | "failed";
  detail?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Sends a server-side email notification via Supabase Edge Function (if configured)
 * or direct Resend REST API using server-only environment secrets.
 */
export async function sendContactNotification(
  payload: EmailNotifyPayload
): Promise<EmailNotifyResult> {
  const edgeUrl = process.env.SUPABASE_CONTACT_EDGE_FUNCTION_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (edgeUrl && anonKey) {
    try {
      const resp = await fetch(edgeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (resp.ok) {
        return { status: "sent" };
      }
      return {
        status: "failed",
        detail: `Edge function returned status ${resp.status}.`,
      };
    } catch {
      return {
        status: "failed",
        detail: "Unable to reach Supabase Edge Function.",
      };
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";
  const toEmail =
    process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || payload.recipientEmail;

  if (!resendKey || !toEmail) {
    return {
      status: "skipped_unconfigured",
      detail: "RESEND_API_KEY is not configured.",
    };
  }

  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.senderEmail,
        subject: `[Portfolio Contact] ${payload.subject || "New Inquiry"}`,
        text: `From: ${payload.senderName} <${payload.senderEmail}>\nSubject: ${payload.subject}\n\n${payload.message}`,
        html: `
          <h2>New Portfolio Contact Message</h2>
          <p><strong>From:</strong> ${escapeHtml(payload.senderName)} (${escapeHtml(payload.senderEmail)})</p>
          <p><strong>Subject:</strong> ${escapeHtml(payload.subject || "No subject")}</p>
          <hr />
          <p style="white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
        `,
      }),
    });

    if (!resp.ok) {
      return {
        status: "failed",
        detail: `Resend API responded with status ${resp.status}.`,
      };
    }

    return { status: "sent" };
  } catch {
    return {
      status: "failed",
      detail: "Network error calling Resend API.",
    };
  }
}
