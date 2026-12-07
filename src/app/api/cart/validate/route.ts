import { NextResponse, type NextRequest } from "next/server";
import { commerceProvider } from "@/lib/config";
import { isVariantGid, shopify } from "@/lib/commerce/shopify";
import { localVariant } from "@/lib/commerce/local";
import { rateLimited } from "@/lib/server/rate-limit";

/**
 * Re-checks bag lines against the store: current price, compare-at price and
 * stock for each variant ID. The bag uses this to correct prices and quantities
 * shown to the customer; checkout re-prices on Shopify regardless.
 */
export async function POST(req: NextRequest) {
  if (rateLimited(req, "cart-validate", 60)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  let ids: string[] = [];
  try {
    const body = (await req.json()) as { ids?: unknown };
    ids = Array.isArray(body.ids) ? body.ids.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 200)).slice(0, 30) : [];
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!ids.length) return NextResponse.json({ lines: [] });

  try {
    if (commerceProvider() === "shopify") {
      const valid = ids.filter(isVariantGid);
      const live = valid.length ? await shopify.variants(valid) : [];
      const byId = new Map(live.filter(Boolean).map((v) => [v!.id, v!]));
      return NextResponse.json({
        lines: ids.map((id) => {
          const v = byId.get(id);
          return v ? { id, exists: true, available: v.available, quantityAvailable: v.quantityAvailable, price: v.price, compareAt: v.compareAt } : { id, exists: false };
        }),
      });
    }
    const lines = await Promise.all(
      ids.map(async (id) => {
        const found = await localVariant(id);
        if (!found) return { id, exists: false };
        const { variant } = found;
        return { id, exists: true, available: variant.available, quantityAvailable: variant.quantityAvailable, price: variant.price.amount, compareAt: variant.compareAtPrice?.amount };
      }),
    );
    return NextResponse.json({ lines });
  } catch (e) {
    console.error("[cart/validate]", (e as Error).message);
    return NextResponse.json({ error: "Unavailable" }, { status: 502 });
  }
}
