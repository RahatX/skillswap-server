import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth-server";
import { serializeTask } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const db = await getDb();
    const pipeline: Document[] = [
      {
        $match: {
          freelancer_email: user.email,
          status: { $in: ["in_progress", "completed"] },
        },
      },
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
          from: "reviews",
          let: { taskId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$task_id", "$$taskId"] },
                    { $eq: ["$reviewer_email", user.email] },
                  ],
                },
              },
            },
          ],
          as: "myReviews",
        },
      },
      {
        $addFields: {
          clientName: { $arrayElemAt: ["$client.name", 0] },
          hasReviewed: { $gt: [{ $size: "$myReviews" }, 0] },
        },
      },
      { $project: { client: 0, myReviews: 0 } },
      { $sort: { updatedAt: -1 } },
    ];
    const projects = await db.collection("tasks").aggregate(pipeline).toArray();
    return ok(projects.map(serializeTask));
  } catch (error) {
    return handleRouteError(error);
  }
}
