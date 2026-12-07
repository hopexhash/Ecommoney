import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, safeEqual, safeNext, siteLocked } from "@/lib/site-lock";

/** Checks the launch password and grants access with a signed, httpOnly cookie. */
export async function POST(req: NextRequest) {
  if (!siteLocked()) return NextResponse.json({ ok: true, next: "/" });
  const body = (await req.json().catch(() => ({}))) as { password?: unknown; next?: unknown };
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  // Small fixed delay slows down guessing.
  await new Promise((r) => setTimeout(r, 400));
  if (!password || !safeEqual(password, process.env.SITE_PASSWORD ?? "")) {
    return NextResponse.json({ error: "That password is not correct." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, next: safeNext(typeof body.next === "string" ? body.next : "/") });
  res.cookies.set(ACCESS_COOKIE, await accessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  return res;
}
