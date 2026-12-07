import { NextResponse, type NextRequest } from "next/server";
import { commerceProvider } from "@/lib/config";
import { shopify } from "@/lib/commerce/shopify";
import { rateLimited } from "@/lib/server/rate-limit";

/**
 * Reports whether a Shopify checkout cart is still open. Shopify stops
 * returning a cart once its checkout is completed, which tells the site to
 * empty the bag after a successful order.
 */
export async function GET(req: NextRequest) {
  if (rateLimited(req, "cart-status", 30)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (commerceProvider() !== "shopify" || !/^gid:\/\/shopify\/Cart\/[\w-]+(\?key=[\w-]+)?$/.test(id)) return NextResponse.json({ open: true });
  try {
    return NextResponse.json({ open: await shopify.cartExists(id) });
  } catch {
    return NextResponse.json({ open: true });
  }
}
