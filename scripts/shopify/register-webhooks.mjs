// Registers the Shopify webhooks the storefront listens to. Run once after
// creating the store (and again if the site's address changes):
//
//   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com \
//   SHOPIFY_ADMIN_ACCESS_TOKEN=shpat_... \
//   SITE_URL=https://your-domain.com \
//   node scripts/shopify/register-webhooks.mjs
//
// Uses the Admin API from your own machine only; the admin token is never
// deployed with the site. Webhooks created by this app are signed with the
// app's API secret key: set that value as SHOPIFY_WEBHOOK_SECRET on Vercel.
const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const site = process.env.SITE_URL?.replace(/\/$/, "");
const version = process.env.SHOPIFY_API_VERSION ?? "2026-10";
if (!domain || !token || !site) {
  console.error("Set SHOPIFY_STORE_DOMAIN, SHOPIFY_ADMIN_ACCESS_TOKEN and SITE_URL.");
  process.exit(1);
}
const callbackUrl = `${site}/api/webhooks/shopify`;
const TOPICS = [
  "PRODUCTS_CREATE", "PRODUCTS_UPDATE", "PRODUCTS_DELETE",
  "INVENTORY_LEVELS_UPDATE",
  "COLLECTIONS_CREATE", "COLLECTIONS_UPDATE", "COLLECTIONS_DELETE",
  "ORDERS_CREATE", "ORDERS_PAID", "ORDERS_CANCELLED", "REFUNDS_CREATE",
];

async function admin(query, variables = {}) {
  const res = await fetch(`https://${domain}/admin/api/${version}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));
  return json.data;
}

const existing = await admin(`{ webhookSubscriptions(first: 100) { nodes { id topic endpoint { ... on WebhookHttpEndpoint { callbackUrl } } } } }`);
for (const topic of TOPICS) {
  const already = existing.webhookSubscriptions.nodes.find((w) => w.topic === topic && w.endpoint?.callbackUrl === callbackUrl);
  if (already) {
    console.log(`✓ ${topic} already registered`);
    continue;
  }
  const data = await admin(
    `mutation W($topic: WebhookSubscriptionTopic!, $url: URL!) {
      webhookSubscriptionCreate(topic: $topic, webhookSubscription: { callbackUrl: $url, format: JSON }) {
        webhookSubscription { id } userErrors { message }
      }
    }`,
    { topic, url: callbackUrl },
  );
  const errs = data.webhookSubscriptionCreate.userErrors;
  console.log(errs.length ? `✗ ${topic}: ${errs.map((e) => e.message).join("; ")}` : `+ ${topic} → ${callbackUrl}`);
}
