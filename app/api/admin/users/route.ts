import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth-server";
import { serializeUser } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    await requireRole("admin", request.headers);
    const db = await getDb();
    const users = await db
      .collection("users")
      .find({})
      .sort({ createdAt: -1 })
      .limit(250)
      .toArray();
    return ok(users.map(serializeUser));
  } catch (error) {
    return handleRouteError(error);
  }
}
