import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeReview } from "@/lib/serialize";
import { reviewSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { user } = await requireRole("client", request.headers);
    const input = await parseBody(request, reviewSchema);
    const taskId = toObjectId(input.taskId, "task");
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");
    if (task.client_email !== user.email) {
      throw new HttpError(403, "You can review only your own completed tasks.");
    }
    if (task.status !== "completed" || !task.freelancer_email) {
      throw new HttpError(409, "The task must be completed before a review.");
    }

    const result = await db.collection("reviews").insertOne({
      task_id: taskId,
      reviewer_email: user.email,
      reviewee_email: task.freelancer_email,
      rating: input.rating,
      comment: input.comment,
      created_at: new Date(),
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
