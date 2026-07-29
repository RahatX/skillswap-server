import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { HttpError, requireAuth } from "@/lib/auth-server";
import { serializeProposal } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const url = new URL(request.url);
    const scope = url.searchParams.get("scope") ?? "mine";
    const freelancerEmail = url.searchParams.get("freelancerEmail");
    const taskId = url.searchParams.get("taskId");
    const db = await getDb();
    const match: Document = {};

    if (user.role === "freelancer") {
      if (freelancerEmail && freelancerEmail !== "mine") {
        throw new HttpError(403, "Freelancers can view only their own proposals.");
      }
      match.freelancer_email = user.email;
    } else if (user.role === "client") {
      const ownedTasks = await db
        .collection("tasks")
        .find({ client_email: user.email }, { projection: { _id: 1 } })
        .toArray();
      match.task_id = { $in: ownedTasks.map((task) => task._id) };
    } else if (user.role !== "admin") {
      throw new HttpError(403, "This proposal list is not available.");
    }

    if (taskId) {
      const { toObjectId } = await import("@/lib/auth-server");
      const parsedId = toObjectId(taskId, "task");
      if (match.task_id?.$in && !match.task_id.$in.some((id: unknown) => String(id) === taskId)) {
        throw new HttpError(403, "That task does not belong to you.");
      }
      match.task_id = parsedId;
    }
    if (scope === "active") match.status = "accepted";

    const pipeline: Document[] = [
      { $match: match },
      { $sort: { submitted_at: -1 } },
      {
        $lookup: {
          from: "tasks",
          localField: "task_id",
          foreignField: "_id",
          as: "task",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "freelancer_email",
          foreignField: "email",
          as: "freelancer",
        },
      },
      {
        $addFields: {
          taskTitle: { $arrayElemAt: ["$task.title", 0] },
          freelancerName: { $arrayElemAt: ["$freelancer.name", 0] },
        },
      },
      { $project: { task: 0, freelancer: 0 } },
    ];
    const proposals = await db
      .collection("proposals")
      .aggregate(pipeline)
      .toArray();
    return ok(proposals.map(serializeProposal));
  } catch (error) {
    return handleRouteError(error);
  }
}
