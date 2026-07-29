import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { HttpError, toObjectId } from "@/lib/auth-server";
import { serializeReview, serializeUser } from "@/lib/serialize";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const userId = toObjectId(id, "freelancer");
    const db = await getDb();
    const pipeline: Document[] = [
      { $match: { _id: userId, role: "freelancer", isBlocked: { $ne: true } } },
      {
        $lookup: {
          from: "reviews",
          localField: "email",
          foreignField: "reviewee_email",
          as: "reviews",
        },
      },
      {
        $lookup: {
          from: "tasks",
          let: { freelancerEmail: "$email" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$freelancer_email", "$$freelancerEmail"] },
                    { $eq: ["$status", "completed"] },
                  ],
                },
              },
            },
          ],
          as: "completedTasks",
        },
      },
      {
        $addFields: {
          averageRating: {
            $cond: [
              { $gt: [{ $size: "$reviews" }, 0] },
              { $avg: "$reviews.rating" },
              0,
            ],
          },
          completedJobs: { $size: "$completedTasks" },
        },
      },
    ];
    const [document] = await db.collection("users").aggregate(pipeline).toArray();
    if (!document) throw new HttpError(404, "Freelancer not found.");

    return ok({
      freelancer: serializeUser(document),
      reviews: (document.reviews ?? []).map(serializeReview),
      recentWork: (document.completedTasks ?? []).slice(0, 6).map((task: Document) => ({
        id: String(task._id),
        title: String(task.title),
        category: String(task.category),
        completedAt: task.completedAt,
      })),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
