import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeTask } from "@/lib/serialize";
import { deliverableSchema } from "@/lib/validation";
import { createNotification } from "@/lib/notifications";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const { id } = await context.params;
    const taskId = toObjectId(id, "task");
    const input = await parseBody(request, deliverableSchema);
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Project not found.");
    if (task.freelancer_email !== user.email) {
      throw new HttpError(403, "This project is assigned to another freelancer.");
    }
    if (task.status !== "in_progress") {
      throw new HttpError(409, "Only active projects can be delivered.");
    }

    const completedAt = new Date();
    await db.collection("tasks").updateOne(
      { _id: taskId, freelancer_email: user.email, status: "in_progress" },
      {
        $set: {
          deliverable_url: input.deliverableUrl,
          status: "completed",
          completedAt,
          updatedAt: completedAt,
        },
      },
    );
    await createNotification(db, {
      userEmail: String(task.client_email),
      type: "delivery",
      title: "Project delivered",
      message: `${user.name} submitted the deliverable for “${task.title}”.`,
      href: "/dashboard/client/tasks",
      eventKey: `task:${taskId.toHexString()}:delivered`,
    });
    const updated = await db.collection("tasks").findOne({ _id: taskId });
    return ok(serializeTask(updated!), {
      message: "Deliverable submitted and project marked complete.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
