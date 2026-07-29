import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeUser } from "@/lib/serialize";
import { adminUserSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { user: admin } = await requireRole("admin", request.headers);
    const { id } = await context.params;
    const userId = toObjectId(id, "user");
    const { action } = await parseBody(request, adminUserSchema);
    const db = await getDb();
    const target = await db.collection("users").findOne({ _id: userId });
    if (!target) throw new HttpError(404, "User not found.");
    if (target.email === admin.email && ["block", "unverify"].includes(action)) {
      throw new HttpError(409, "You cannot restrict your own admin account.");
    }

    const update =
      action === "block"
        ? { isBlocked: true }
        : action === "unblock"
          ? { isBlocked: false }
          : action === "verify"
            ? { isVerified: true }
            : { isVerified: false };
    await db
      .collection("users")
      .updateOne({ _id: userId }, { $set: { ...update, updatedAt: new Date() } });
    if (action === "block") {
      const userIdString = String(target._id);
      await db.collection("sessions").deleteMany({ userId: userIdString });
    }
    const updated = await db.collection("users").findOne({ _id: userId });
    return ok(serializeUser(updated!), {
      message: `User ${action === "block" ? "blocked" : action === "unblock" ? "unblocked" : action === "verify" ? "verified" : "unverified"}.`,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
