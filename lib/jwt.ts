import { createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@/lib/types";

export const AUTH_COOKIE = "skillswap_jwt";
const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

export type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  iat: number;
  exp: number;
};

function base64Url(value: string | Buffer) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function secret() {
  return (
    process.env.JWT_SECRET ??
    process.env.BETTER_AUTH_SECRET ??
    "development-jwt-secret-change-before-deploying"
  );
}

export function signJwt(
  payload: Omit<JwtPayload, "iat" | "exp">,
): { token: string; expiresAt: Date } {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + TOKEN_LIFETIME_SECONDS,
  };
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64Url(JSON.stringify(fullPayload));
  const signature = base64Url(
    createHmac("sha256", secret()).update(`${header}.${body}`).digest(),
  );

  return {
    token: `${header}.${body}.${signature}`,
    expiresAt: new Date(fullPayload.exp * 1000),
  };
}

export function verifyJwt(token?: string | null): JwtPayload | null {
  if (!token) return null;
  const [header, body, signature] = token.split(".");
  if (!header || !body || !signature) return null;

  const expected = base64Url(
    createHmac("sha256", secret()).update(`${header}.${body}`).digest(),
  );
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as JwtPayload;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (!["client", "freelancer", "admin"].includes(payload.role)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function dashboardPath(role: UserRole) {
  return `/dashboard/${role}`;
}
