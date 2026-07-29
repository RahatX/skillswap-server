import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, dashboardPath, verifyJwt } from "@/lib/jwt";
import type { UserRole } from "@/lib/types";

const roleRoutes: Array<[string, UserRole]> = [
  ["/dashboard/client", "client"],
  ["/dashboard/freelancer", "freelancer"],
  ["/dashboard/admin", "admin"],
];

export function proxy(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const payload = verifyJwt(token);
  const { pathname } = request.nextUrl;

  if (!payload) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }

  const protectedRole = roleRoutes.find(([prefix]) =>
    pathname.startsWith(prefix),
  )?.[1];

  if (protectedRole && protectedRole !== payload.role) {
    return NextResponse.redirect(new URL(dashboardPath(payload.role), request.url));
  }

  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(dashboardPath(payload.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/payment/:path*",
    "/profile/:path*",
  ],
};
