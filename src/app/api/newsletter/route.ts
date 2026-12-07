import { NextResponse, type NextRequest } from "next/server";
import { EMAIL_RE, forward } from "@/lib/server/forms";
import { SITE } from "@/lib/config";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown; company?: unknown; consent?: unknown };
  if (body.company) return NextResponse.json({ ok: true }); // honeypot
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const url = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json({ error: "Newsletter sign-up is not available yet. Please check back soon." }, { status: 501 });
  }
  try {
    await forward(url, { type: "newsletter", email, consent: true, source: new URL(SITE.url).host });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[newsletter]", (e as Error).message);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }
}
