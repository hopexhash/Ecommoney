import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Shopify webhooks. Every request is verified with the HMAC signature
 * (SHOPIFY_WEBHOOK_SECRET); unsigned or tampered requests get 401.
 *
 *  - products/create|update|delete, inventory_levels/update,
 *    collections/create|update|delete → the cached catalogue is marked stale,
 *    so changes made in Shopify Admin appear on the site within seconds.
 *  - orders/create|paid|cancelled, refunds/create → acknowledged. Shopify is
 *    the system of record for orders, payments, fulfilment, tracking and
 *    customer emails; the site stores no order or customer data. Only the
 *    topic and numeric ID are logged (no personal data).
 *
 * Duplicate deliveries (same X-Shopify-Webhook-Id) are ignored; every action
 * here is idempotent anyway, so a retried delivery is always safe.
 */
const seen = new Map<string, number>();
const CATALOGUE = /^(products|inventory_levels|inventory_items|collections)\//;
const ORDERS = /^(orders|refunds|fulfillments)\//;

function verified(raw: string, signature: string, secret: string) {
  const digest = createHmac("sha256", secret).update(raw, "utf8").digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64");
  } catch {
    return false;
  }
  return given.length === digest.length && timingSafeEqual(given, digest);
}

export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });
  const raw = await req.text();
  if (raw.length > 2_000_000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  if (!verified(raw, req.headers.get("x-shopify-hmac-sha256") ?? "", secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const topic = req.headers.get("x-shopify-topic") ?? "";
  const id = req.headers.get("x-shopify-webhook-id") ?? req.headers.get("x-shopify-event-id") ?? "";
  const now = Date.now();
  if (id) {
    if (seen.has(id)) return NextResponse.json({ ok: true, duplicate: true });
    seen.set(id, now);
    if (seen.size > 2000) for (const [k, t] of seen) if (now - t > 3_600_000) seen.delete(k);
  }

  if (CATALOGUE.test(topic) || !topic) {
    revalidateTag("products", "max");
    revalidateTag("collections", "max");
  } else if (topic === "shop/update") {
    revalidateTag("settings", "max");
  } else if (ORDERS.test(topic)) {
    let ref = "";
    try {
      ref = String((JSON.parse(raw) as { id?: number; order_id?: number }).order_id ?? (JSON.parse(raw) as { id?: number }).id ?? "");
    } catch {}
    console.info(`[shopify webhook] ${topic} ${ref}`);
  }
  return NextResponse.json({ ok: true, topic });
}
