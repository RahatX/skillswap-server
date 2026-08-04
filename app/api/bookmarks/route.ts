import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import { HttpError, requireRole, toObjectId } from "@/lib/auth-server";
import { serializeTask } from "@/lib/serialize";
import { bookmarkSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const db = await getDb();
    const taskIdValue = new URL(request.url).searchParams.get("taskId");

    if (taskIdValue) {
      const taskId = toObjectId(taskIdValue, "task");
      const bookmark = await db.collection("bookmarks").findOne({
        user_email: user.email,
        task_id: taskId,
      });
      return ok({ bookmarked: Boolean(bookmark) });
    }

    const pipeline: Document[] = [
      { $match: { user_email: user.email } },
      { $sort: { created_at: -1 } },
      {
        $lookup: {
          from: "tasks",
          localField: "task_id",
          foreignField: "_id",
          as: "task",
        },
      },
      { $unwind: "$task" },
      { $match: { "task.status": "open" } },
      {
        $lookup: {
          from: "users",
          localField: "task.client_email",
          foreignField: "email",
          as: "client",
        },
      },
      {
        $addFields: {
          "task.clientName": {
            $ifNull: [{ $arrayElemAt: ["$client.name", 0] }, "SkillSwap client"],
          },
        },
      },
      { $replaceRoot: { newRoot: "$task" } },
    ];
    const bookmarks = await db.collection("bookmarks").aggregate(pipeline).toArray();
    return ok(bookmarks.map(serializeTask));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const input = await parseBody(request, bookmarkSchema);
    const taskId = toObjectId(input.taskId, "task");
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");
    if (task.status !== "open") {
      throw new HttpError(409, "Only open tasks can be bookmarked.");
    }
    if (task.client_email === user.email) {
      throw new HttpError(403, "You cannot bookmark your own task.");
    }

    await db
      .collection("bookmarks")
      .createIndex({ user_email: 1, task_id: 1 }, { unique: true });
    await db.collection("bookmarks").updateOne(
      { user_email: user.email, task_id: taskId },
      { $setOnInsert: { created_at: new Date() } },
      { upsert: true },
    );
    return ok({ bookmarked: true }, { status: 201, message: "Task saved." });
  } catch (error) {
    return handleRouteError(error);
  }
}
