import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { requireAuth } from "@/lib/auth-server";
import { serializePayment } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const db = await getDb();
    const match: Document =
      user.role === "admin"
        ? {}
        : user.role === "client"
          ? { client_email: user.email }
          : { freelancer_email: user.email };
    const pipeline: Document[] = [
      { $match: match },
      { $sort: { paid_at: -1 } },
      {
        $lookup: {
          from: "tasks",
          localField: "task_id",
          foreignField: "_id",
          as: "task",
        },
      },
      ...(user.role === "freelancer"
        ? [{ $match: { "task.status": "completed" } }]
        : []),
      {
        $addFields: {
          taskTitle: { $arrayElemAt: ["$task.title", 0] },
          completionDate: { $arrayElemAt: ["$task.completedAt", 0] },
        },
      },
      { $project: { task: 0 } },
    ];
    const payments = await db.collection("payments").aggregate(pipeline).toArray();
    return ok(payments.map(serializePayment));
  } catch (error) {
    return handleRouteError(error);
  }
}
