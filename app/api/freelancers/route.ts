import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { serializeUser } from "@/lib/serialize";
import type { AppUser, Paginated } from "@/lib/types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.trim() ?? "";
    const skill = url.searchParams.get("skill")?.trim() ?? "";
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(
      12,
      Math.max(1, Number(url.searchParams.get("limit")) || 8),
    );
    const match: Document = { role: "freelancer", isBlocked: { $ne: true } };
    if (search) {
      const regex = { $regex: escapeRegex(search), $options: "i" };
      match.$or = [{ name: regex }, { bio: regex }, { skills: regex }];
    }
    if (skill) match.skills = { $regex: escapeRegex(skill), $options: "i" };

    const db = await getDb();
    const total = await db.collection("users").countDocuments(match);
    const pipeline: Document[] = [
      { $match: match },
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
      { $sort: { averageRating: -1, completedJobs: -1, createdAt: 1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { reviews: 0, completedTasks: 0 } },
    ];
    const freelancers = await db
      .collection("users")
      .aggregate(pipeline)
      .toArray();

    return ok<Paginated<AppUser>>({
      items: freelancers.map(serializeUser),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
