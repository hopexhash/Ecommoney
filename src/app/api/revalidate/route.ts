import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Shopify webhook endpoint (products/create, products/update, products/delete,
 * inventory_levels/update). Verifies the HMAC signature with
 * SHOPIFY_WEBHOOK_SECRET and marks the cached catalogue stale.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });
  const raw = await req.text();
  const signature = req.headers.get("x-shopify-hmac-sha256") ?? "";
  const digest = createHmac("sha256", secret).update(raw, "utf8").digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64");
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  if (given.length !== digest.length || !timingSafeEqual(given, digest)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  revalidateTag("products", "max");
  revalidateTag("settings", "max");
  return NextResponse.json({ revalidated: true });
}
