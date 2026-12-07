import "server-only";

export const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

/** Forwards a form submission to a configured webhook (Klaviyo/Zapier/Make/your CRM). */
export async function forward(url: string, payload: Record<string, unknown>) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.FORMS_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.FORMS_WEBHOOK_SECRET}` } : {}),
    },
    body: JSON.stringify({ ...payload, submittedAt: new Date().toISOString() }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}
