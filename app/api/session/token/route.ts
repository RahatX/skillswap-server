import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth-server";
import { AUTH_COOKIE, signJwt } from "@/lib/jwt";
import { fail, handleRouteError, ok } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const context = await getAuthContext(request.headers);
    if (!context) return fail("Invalid session or blocked account.", 401);

    const { token, expiresAt } = signJwt({
      sub: context.user.id,
      email: context.user.email,
      name: context.user.name,
      role: context.user.role,
    });
    const response = ok({
      user: context.user,
      redirectTo: `/dashboard/${context.user.role}`,
    });
    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
    data: { cleared: true },
  });
  response.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
  return response;
}
