import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { serializeUser } from "@/lib/serialize";
import type { AppUser, UserRole } from "@/lib/types";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type AuthContext = {
  session: Awaited<ReturnType<typeof auth.api.getSession>>;
  user: AppUser;
};

export async function getAuthContext(
  requestHeaders?: Headers,
): Promise<AuthContext | null> {
  const session = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  });
  if (!session?.user?.email) return null;

  const db = await getDb();
  const user = await db
    .collection("users")
    .findOne({ email: session.user.email.toLowerCase() });
  if (!user || user.isBlocked) return null;

  return { session, user: serializeUser(user) };
}

export async function requireAuth(requestHeaders?: Headers) {
  const context = await getAuthContext(requestHeaders);
  if (!context) {
    throw new HttpError(401, "Authentication is required.");
  }
  return context;
}

export async function requireRole(
  roles: UserRole | UserRole[],
  requestHeaders?: Headers,
) {
  const context = await requireAuth(requestHeaders);
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!allowed.includes(context.user.role)) {
    throw new HttpError(403, "You do not have permission to perform this action.");
  }
  return context;
}

export function toObjectId(value: string, label = "resource") {
  if (!ObjectId.isValid(value)) {
    throw new HttpError(400, `Invalid ${label} identifier.`);
  }
  return new ObjectId(value);
}
