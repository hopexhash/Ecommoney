import { NextResponse, type NextRequest } from "next/server";
import { checkoutProvider } from "@/lib/config";
import { localVariant } from "@/lib/commerce/local";
import { isVariantGid, shopify } from "@/lib/commerce/shopify";
import { rateLimited } from "@/lib/server/rate-limit";
import { MARKETS, SHIPPING, marketFor } from "@/lib/i18n/markets";
import { stripe } from "@/lib/server/stripe";

/**
 * Creates a real hosted checkout session and returns its URL.
 *  - Shopify: Storefront cartCreate → checkoutUrl (Shopify Checkout & Payments)
 *  - Stripe:  Checkout Session with server-side prices (never trusts the client)
 * If neither is configured we return 501 — payments are never simulated.
 */
interface Body {
  lines?: { variantId?: unknown; quantity?: unknown }[];
  country?: unknown;
}

const MAX_LINES = 30;
const MAX_QTY = 10;

export async function POST(req: NextRequest) {
  if (rateLimited(req, "checkout", 20)) return NextResponse.json({ error: "Too many attempts. Please wait a moment and try again." }, { status: 429 });
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const lines = Array.isArray(body.lines) ? body.lines.slice(0, MAX_LINES) : [];
  const clean = lines
    .map((l) => ({ variantId: typeof l.variantId === "string" ? l.variantId.slice(0, 200) : "", quantity: Number(l.quantity) }))
    .filter((l) => l.variantId && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity <= MAX_QTY);
  if (!clean.length) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });

  const country = typeof body.country === "string" && MARKETS.some((m) => m.code === body.country) ? body.country : "NL";
  const provider = checkoutProvider();

  try {
    if (provider === "shopify") {
      // Only real Shopify variant IDs; then check live stock before creating the cart.
      if (clean.some((l) => !isVariantGid(l.variantId))) {
        return NextResponse.json({ error: "Your bag contains items that are no longer available. Please review your bag.", refresh: true }, { status: 409 });
      }
      const live = await shopify.variants(clean.map((l) => l.variantId));
      const problem = clean.find((l, i) => !live[i] || !live[i]!.available || live[i]!.quantityAvailable < l.quantity);
      if (problem) {
        return NextResponse.json({ error: "Some items in your bag have sold out or have limited stock. We have updated your bag.", refresh: true }, { status: 409 });
      }
      const { url, cartId } = await shopify.checkout(clean, country);
      return NextResponse.json({ url, cartId });
    }

    if (provider === "stripe") {
      const resolved = await Promise.all(clean.map(async (l) => ({ line: l, found: await localVariant(l.variantId) })));
      const missing = resolved.find((r) => !r.found);
      if (missing) return NextResponse.json({ error: "One of the items in your bag is no longer available. Please review your bag." }, { status: 409 });
      const unavailable = resolved.find((r) => !r.found!.variant.available || r.found!.variant.quantityAvailable < r.line.quantity);
      if (unavailable) {
        const { product, variant } = unavailable.found!;
        return NextResponse.json({ error: `${product.title} (${variant.size}) does not have enough stock. Please adjust the quantity.` }, { status: 409 });
      }

      const origin = req.nextUrl.origin;
      const subtotal = resolved.reduce((n, r) => n + r.found!.variant.price.amount * r.line.quantity, 0);
      const market = marketFor(country);
      const zone = SHIPPING[market.zone];
      const free = zone.freeFrom !== null && subtotal >= zone.freeFrom;

      const session = await stripe<{ url: string }>("POST", "checkout/sessions", {
        mode: "payment",
        currency: "eur",
        // Payment methods (iDEAL, cards, Apple Pay, Google Pay, PayPal…) are
        // enabled in the Stripe Dashboard and shown automatically.
        line_items: resolved.map(({ line, found }) => {
          const { product, variant } = found!;
          const color = product.colors.find((c) => c.slug === variant.color);
          const image = color?.images[0]?.src;
          return {
            quantity: line.quantity,
            price_data: {
              currency: "eur",
              unit_amount: variant.price.amount,
              tax_behavior: "inclusive",
              product_data: {
                name: product.title,
                description: `${color?.name ?? variant.color} · Size ${variant.size}`,
                images: image ? [`${origin}${image}`] : undefined,
                metadata: { sku: variant.sku, variant_id: variant.id },
              },
            },
          };
        }),
        shipping_address_collection: { allowed_countries: MARKETS.map((m) => m.code) },
        shipping_options: [
          {
            shipping_rate_data: {
              type: "fixed_amount",
              display_name: free ? "Complimentary standard delivery" : "Standard delivery",
              fixed_amount: { amount: free ? 0 : zone.standard, currency: "eur" },
              tax_behavior: "inclusive",
            },
          },
        ],
        automatic_tax: process.env.STRIPE_AUTOMATIC_TAX === "true" ? { enabled: true } : undefined,
        billing_address_collection: "auto",
        phone_number_collection: { enabled: true },
        allow_promotion_codes: true,
        locale: "auto",
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/cart`,
        metadata: { country },
      });
      return NextResponse.json({ url: session.url });
    }

    return NextResponse.json(
      {
        error:
          "Online checkout is not yet available. Payments are being set up — please contact us to order in the meantime.",
        configuration: "Set SHOPIFY_STORE_DOMAIN + SHOPIFY_STOREFRONT_ACCESS_TOKEN (Shopify Checkout) or STRIPE_SECRET_KEY (Stripe Checkout).",
      },
      { status: 501 },
    );
  } catch (e) {
    console.error("[checkout]", (e as Error).message);
    return NextResponse.json({ error: "Checkout is temporarily unavailable. Please try again in a moment." }, { status: 502 });
  }
}
