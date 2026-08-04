import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { createNotification } from "@/lib/notifications";
import { serializeReview } from "@/lib/serialize";
import { reviewSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["client", "freelancer"], request.headers);
    const input = await parseBody(request, reviewSchema);
    const taskId = toObjectId(input.taskId, "task");
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");
    if (task.status !== "completed" || !task.freelancer_email) {
      throw new HttpError(409, "The task must be completed before a review.");
    }

    const isClient = user.role === "client";
    if (isClient && task.client_email !== user.email) {
      throw new HttpError(403, "You can review only your own completed tasks.");
    }
    if (!isClient && task.freelancer_email !== user.email) {
      throw new HttpError(403, "You can review only projects assigned to you.");
    }
    const revieweeEmail = isClient
      ? String(task.freelancer_email)
      : String(task.client_email);

    const result = await db.collection("reviews").insertOne({
      task_id: taskId,
      reviewer_email: user.email,
      reviewee_email: revieweeEmail,
      review_type: isClient ? "client_to_freelancer" : "freelancer_to_client",
      rating: input.rating,
      comment: input.comment,
      created_at: new Date(),
    });
    await createNotification(db, {
      userEmail: revieweeEmail,
      type: "review",
      title: "You received a new review",
      message: `${user.name} left a ${input.rating}-star review for “${task.title}”.`,
      href: isClient ? "/profile" : "/dashboard/client/tasks",
      eventKey: `review:${result.insertedId.toHexString()}`,
    });
    const review = await db.collection("reviews").findOne({ _id: result.insertedId });
    return ok(serializeReview(review!), {
      status: 201,
      message: "Review published. Thank you!",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
