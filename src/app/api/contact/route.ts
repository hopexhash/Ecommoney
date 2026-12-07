import { NextResponse, type NextRequest } from "next/server";
import { EMAIL_RE, forward } from "@/lib/server/forms";
import { SITE } from "@/lib/config";

const TOPICS = ["Order", "Sizing & fit", "Returns", "Press", "Wholesale", "Other"];

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.company) return NextResponse.json({ ok: true }); // honeypot
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(b.name, 120);
  const email = str(b.email, 254).toLowerCase();
  const topic = TOPICS.includes(str(b.topic, 40)) ? str(b.topic, 40) : "Other";
  const order = str(b.order, 40);
  const message = str(b.message, 5000);
  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return NextResponse.json({ error: "Please fill in your name, a valid email and a message of at least 10 characters." }, { status: 400 });
  }
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json({ error: SITE.email ? `Our contact form is not connected yet. Please email us at ${SITE.email}.` : "Our contact form is not connected yet. Please try again later." }, { status: 501 });
  }
  try {
    await forward(url, { type: "contact", name, email, topic, order, message });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[contact]", (e as Error).message);
    return NextResponse.json({ error: SITE.email ? `Your message could not be sent. Please email us at ${SITE.email}.` : "Your message could not be sent. Please try again later." }, { status: 502 });
  }
}
