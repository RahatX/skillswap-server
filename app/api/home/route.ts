import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import {
  serializeReview,
  serializeTask,
  serializeUser,
} from "@/lib/serialize";

export async function GET() {
  try {
    const db = await getDb();
    const taskPipeline: Document[] = [
      { $match: { status: "open" } },
      { $sort: { createdAt: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: "users",
          localField: "client_email",
          foreignField: "email",
          as: "client",
        },
      },
      {
        $addFields: {
          clientName: {
            $ifNull: [{ $arrayElemAt: ["$client.name", 0] }, "SkillSwap client"],
          },
        },
      },
      { $project: { client: 0 } },
    ];
    const freelancerPipeline: Document[] = [
      { $match: { role: "freelancer", isBlocked: { $ne: true } } },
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
      { $sort: { averageRating: -1, completedJobs: -1 } },
      { $limit: 4 },
      { $project: { reviews: 0, completedTasks: 0 } },
    ];

    const [tasks, freelancers, userCount, taskCount, payout, reviews] =
      await Promise.all([
        db.collection("tasks").aggregate(taskPipeline).toArray(),
        db.collection("users").aggregate(freelancerPipeline).toArray(),
        db.collection("users").countDocuments({ isBlocked: { $ne: true } }),
        db.collection("tasks").countDocuments(),
        db
          .collection("payments")
          .aggregate([
            { $match: { payment_status: "paid" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ])
          .next(),
        db.collection("reviews").find().sort({ created_at: -1 }).limit(3).toArray(),
      ]);

    return ok({
      tasks: tasks.map(serializeTask),
      freelancers: freelancers.map(serializeUser),
      stats: {
        users: userCount,
        tasks: taskCount,
        payouts: payout?.total ?? 0,
      },
      testimonials: reviews.map(serializeReview),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
