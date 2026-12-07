import type { NextRequest } from "next/server";

/**
 * Best-effort, per-instance rate limiter (sliding window per client IP and
 * bucket). It blunts bursts and scripted abuse; for strict global limits put
 * Vercel Firewall rate-limit rules in front of the same routes.
 */
const hits = new Map<string, number[]>();

export function rateLimited(req: NextRequest, bucket: string, limit: number, windowMs = 60_000): boolean {
  // Automated test runs only; ignored on the production deployment.
  if (process.env.RATE_LIMIT_DISABLED === "1" && process.env.VERCEL_ENV !== "production") return false;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return recent.length > limit;
}
