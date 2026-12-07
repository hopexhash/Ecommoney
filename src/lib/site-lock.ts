/**
 * Pre-launch password gate.
 *
 * Enabled only when SITE_PASSWORD is set (server-side env, never exposed to
 * the browser). A correct password sets an httpOnly cookie holding an
 * HMAC-SHA256 signature derived from the password — not the password itself —
 * so changing SITE_PASSWORD signs everyone out. Remove SITE_PASSWORD to launch.
 */
export const ACCESS_COOKIE = "bagdatli_access";
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function siteLocked() {
  return !!process.env.SITE_PASSWORD;
}

export async function accessToken(password = process.env.SITE_PASSWORD ?? ""): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("bagdatli-launch-access-v1"));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Only allow same-site relative redirects after unlocking. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
