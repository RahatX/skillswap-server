import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { requireRole, toObjectId } from "@/lib/auth-server";

type RouteContext = { params: Promise<{ taskId: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const { taskId: taskIdValue } = await context.params;
    const taskId = toObjectId(taskIdValue, "task");
    const db = await getDb();
    await db.collection("bookmarks").deleteOne({
      user_email: user.email,
      task_id: taskId,
    });
    return ok({ bookmarked: false }, { message: "Task removed from saved jobs." });
  } catch (error) {
    return handleRouteError(error);
  }
}
