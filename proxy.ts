import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// A quick, early check: is there a session cookie at all? Visitors without one
// go straight to the login page. The pages still verify the cookie properly.
// The cookie name must match SESSION_COOKIE in services/session.ts.
const SESSION_COOKIE = "bb_session";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);

  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/account", "/admin", "/admin/:path*"],
};
