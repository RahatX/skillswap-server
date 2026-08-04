import { z } from "zod";
import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import { requireAuth, toObjectId } from "@/lib/auth-server";
import { serializeNotification } from "@/lib/serialize";

const readSchema = z.object({ id: z.string().trim().min(1).optional() });

export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const limit = Math.min(
      30,
      Math.max(1, Number(new URL(request.url).searchParams.get("limit")) || 20),
    );
    const db = await getDb();
    const [items, unreadCount] = await Promise.all([
      db
        .collection("notifications")
        .find({ user_email: user.email })
        .sort({ created_at: -1 })
        .limit(limit)
        .toArray(),
      db.collection("notifications").countDocuments({
        user_email: user.email,
        read_at: null,
      }),
    ]);
    return ok({ items: items.map(serializeNotification), unreadCount });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const input = await parseBody(request, readSchema);
    const db = await getDb();
    const match = input.id
      ? { _id: toObjectId(input.id, "notification"), user_email: user.email }
      : { user_email: user.email, read_at: null };
    await db.collection("notifications").updateMany(match, {
      $set: { read_at: new Date() },
    });
    const unreadCount = await db.collection("notifications").countDocuments({
      user_email: user.email,
      read_at: null,
    });
    return ok({ unreadCount });
  } catch (error) {
    return handleRouteError(error);
  }
}
