import NextAuth from "next-auth";
import { NextRequest, NextResponse, type NextFetchEvent } from "next/server";
import authConfig from "@/lib/auth.config";
import { INTRO_COOKIE } from "@/lib/constants";
import { introDecision } from "@/lib/intro";

const { auth } = NextAuth(authConfig);

const adminGuard = auth((req) => {
  if (!req.nextUrl.pathname.startsWith("/admin/login") && !req.auth) {
    const loginUrl = new URL("/admin/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
}) as unknown as (req: NextRequest, event: NextFetchEvent) => Promise<Response>;

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = req.nextUrl;
  if (pathname.startsWith("/admin")) return adminGuard(req, event);

  const decision = introDecision({
    pathname,
    hasQuery: search.length > 1,
    seen: req.cookies.has(INTRO_COOKIE),
    userAgent: req.headers.get("user-agent") ?? "",
    prefetch: req.headers.has("next-router-prefetch") || req.headers.get("purpose") === "prefetch",
  });

  let response: NextResponse;
  if (decision === "show-intro") {
    response = NextResponse.redirect(new URL("/welcome", req.url));
  } else if (pathname === "/products") {
    // The home page is the product list; keep old /products links working.
    const url = req.nextUrl.clone();
    url.pathname = "/";
    response = NextResponse.rewrite(url);
  } else {
    response = NextResponse.next();
  }
  if (decision !== "nothing") {
    response.cookies.set(INTRO_COOKIE, "1", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

export const config = {
  matcher: ["/", "/welcome", "/products/:path*", "/categories", "/cart", "/checkout/:path*", "/track", "/admin/:path*"],
};
