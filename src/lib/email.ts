// Email through Resend. Needs RESEND_API_KEY, and RESEND_FROM set to a sender on a domain verified in
// Resend, for example "Chris Knight <enquiries@mrcjk.com>".

export const emailReady = () => !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM);

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export type Row = [string, string];
export const rowsText = (rows: Row[]) => rows.map(([k, v]) => `${k}: ${v}`).join("\n");
export const rowsHtml = (rows: Row[]) =>
  `<table cellpadding="6">${rows.map(([k, v]) => `<tr><td valign="top"><b>${escapeHtml(k)}</b></td><td>${escapeHtml(v)}</td></tr>`).join("")}</table>`;

type Email = { id: string; to: string; replyTo?: string; subject: string; text: string; html?: string };

// True only when the provider accepted the message. `id` stops a retry sending the same email twice.
export async function sendEmail(m: Email) {
  if (!emailReady()) return false;
  const status = await post(m);
  // The provider can refuse a message over the reply address alone. Chris still needs to see it.
  if ((status === 400 || status === 422) && m.replyTo) return (await post({ ...m, id: `${m.id}-plain`, replyTo: undefined })) === 200;
  return status === 200;
}

async function post(m: Email): Promise<number> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": m.id },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: m.to,
        ...(m.replyTo && { reply_to: m.replyTo }),
        subject: m.subject.replace(/\s+/g, " ").slice(0, 200),
        text: m.text,
        ...(m.html && { html: m.html }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    // This id was already accepted with slightly different words, so the first one went.
    if (res.status === 409 && (await res.json().catch(() => null))?.name === "invalid_idempotent_request") return 200;
    if (!res.ok) console.error("Email not accepted", res.status);
    return res.ok ? 200 : res.status;
  } catch (e) {
    console.error("Email failed", e instanceof Error ? e.name : "");
    return 0;
  }
}
