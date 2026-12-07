import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken, safeEqual, siteLocked } from "@/lib/site-lock";

/**
 * Pre-launch gate: while SITE_PASSWORD is set, every page redirects to the
 * launch screen until the visitor has entered the password.
 */
const OPEN = ["/launch", "/api/unlock", "/api/revalidate", "/api/webhooks", "/robots.txt", "/manifest.webmanifest"];

export async function proxy(request: NextRequest) {
  if (!siteLocked()) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const noindex = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  };
  if (OPEN.some((p) => pathname === p || pathname.startsWith(p + "/"))) return noindex(NextResponse.next());

  const cookie = request.cookies.get(ACCESS_COOKIE)?.value ?? "";
  if (cookie && safeEqual(cookie, await accessToken())) return noindex(NextResponse.next());

  if (pathname.startsWith("/api/")) return noindex(NextResponse.json({ error: "Not available before launch." }, { status: 401 }));
  const url = request.nextUrl.clone();
  url.pathname = "/launch";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return noindex(NextResponse.redirect(url, 307));
}

export const config = {
  // Everything except static assets (styles, scripts, images, fonts, icons, 3D models).
  matcher: ["/((?!_next/static|_next/image|images/|brand/|models/|favicon.ico|icon.png|apple-icon.png|.*\\.(?:png|jpg|jpeg|webp|avif|svg|glb|woff2?)$).*)"],
};
