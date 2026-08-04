import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireAuth,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeTask } from "@/lib/serialize";
import { taskSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const taskId = toObjectId(id, "task");
    const db = await getDb();
    const authContext = await requireAuth(request.headers).catch(() => null);

    const pipeline: Document[] = [
      { $match: { _id: taskId } },
      {
        $lookup: {
          from: "users",
          localField: "client_email",
          foreignField: "email",
          as: "client",
        },
      },
      {
        $lookup: {
          from: "proposals",
          localField: "_id",
          foreignField: "task_id",
          as: "proposals",
        },
      },
      {
        $lookup: {
          from: "reviews",
          localField: "client_email",
          foreignField: "reviewee_email",
          as: "clientReviews",
        },
      },
      {
        $addFields: {
          clientName: {
            $ifNull: [{ $arrayElemAt: ["$client.name", 0] }, "SkillSwap client"],
          },
          proposalCount: { $size: "$proposals" },
          clientReviewCount: { $size: "$clientReviews" },
          clientAverageRating: {
            $cond: [
              { $gt: [{ $size: "$clientReviews" }, 0] },
              { $avg: "$clientReviews.rating" },
              0,
            ],
          },
          hasApplied:
            authContext?.user.role === "freelancer"
              ? {
                  $in: [authContext.user.email, "$proposals.freelancer_email"],
                }
              : false,
        },
      },
      { $project: { client: 0, proposals: 0 } },
    ];
    const [task] = await db.collection("tasks").aggregate(pipeline).toArray();
    if (!task) throw new HttpError(404, "Task not found.");
    if (
      task.status !== "open" &&
      (!authContext ||
        (authContext.user.role !== "admin" &&
          task.client_email !== authContext.user.email &&
          task.freelancer_email !== authContext.user.email))
    ) {
      throw new HttpError(
        403,
        "This task is visible only to its client and assigned freelancer.",
      );
    }
    return ok(serializeTask(task));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { user } = await requireRole("client", request.headers);
    const { id } = await context.params;
    const taskId = toObjectId(id, "task");
    const input = await parseBody(request, taskSchema);
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");
    if (task.client_email !== user.email) {
      throw new HttpError(403, "You can edit only your own tasks.");
    }
    if (task.status !== "open") {
      throw new HttpError(409, "Only open tasks can be edited.");
    }

    await db.collection("tasks").updateOne(
      { _id: taskId, status: "open" },
      {
        $set: {
          title: input.title,
          category: input.category,
          description: input.description,
          budget: input.budget,
          deadline: input.deadline,
          updatedAt: new Date(),
        },
      },
    );
    const updated = await db.collection("tasks").findOne({ _id: taskId });
    return ok(serializeTask(updated!), { message: "Task updated." });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { user } = await requireAuth(request.headers);
    const { id } = await context.params;
    const taskId = toObjectId(id, "task");
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");

    const isAdmin = user.role === "admin";
    if (!isAdmin && task.client_email !== user.email) {
      throw new HttpError(403, "You can delete only your own tasks.");
    }
    if (!isAdmin && task.status !== "open") {
      throw new HttpError(409, "A hired task cannot be deleted.");
    }
    const accepted = await db.collection("proposals").findOne({
      task_id: taskId,
      status: "accepted",
    });
    if (!isAdmin && accepted) {
      throw new HttpError(409, "This task already has an accepted proposal.");
    }

    await Promise.all([
      db.collection("tasks").deleteOne({ _id: taskId }),
      db.collection("proposals").deleteMany({ task_id: taskId }),
      db.collection("bookmarks").deleteMany({ task_id: taskId }),
    ]);
    return ok({ deleted: true }, { message: "Task deleted." });
  } catch (error) {
    return handleRouteError(error);
  }
}
