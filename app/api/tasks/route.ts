import type { Document, Filter } from "mongodb";
import { getDb } from "@/lib/db";
import { parseBody, handleRouteError, ok } from "@/lib/api";
import { getAuthContext, requireRole } from "@/lib/auth-server";
import { serializeTask } from "@/lib/serialize";
import { taskSchema } from "@/lib/validation";
import type { Paginated, Task } from "@/lib/types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = url.searchParams.get("search")?.trim() ?? "";
    const category = url.searchParams.get("category")?.trim() ?? "";
    const status = url.searchParams.get("status")?.trim() ?? "open";
    const mine = url.searchParams.get("mine") === "true";
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(
      9,
      Math.max(1, Number(url.searchParams.get("limit")) || 9),
    );
    const db = await getDb();
    const context = await getAuthContext(request.headers);

    const match: Filter<Document> = {};
    if (
      status !== "open" &&
      !mine &&
      context?.user.role !== "admin"
    ) {
      return Response.json(
        { success: false, error: "You do not have permission to view these tasks." },
        { status: 403 },
      );
    }
    if (status !== "all") match.status = status;
    if (query) match.title = { $regex: escapeRegex(query), $options: "i" };
    if (category && category !== "All") match.category = category;
    if (mine) {
      if (!context || context.user.role !== "client") {
        return Response.json(
          { success: false, error: "Client authentication is required." },
          { status: 403 },
        );
      }
      match.client_email = context.user.email;
    }

    const total = await db.collection("tasks").countDocuments(match);
    const pipeline: Document[] = [
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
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
          ...(context?.user.role === "freelancer"
            ? {
                hasApplied: {
                  $in: [context.user.email, "$proposals.freelancer_email"],
                },
              }
            : {}),
        },
      },
      { $project: { client: 0, proposals: 0, clientReviews: 0 } },
    ];
    const documents = await db.collection("tasks").aggregate(pipeline).toArray();

    return ok<Paginated<Task>>({
      items: documents.map(serializeTask),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await requireRole("client", request.headers);
    const input = await parseBody(request, taskSchema);
    const db = await getDb();
    const now = new Date();
    const result = await db.collection("tasks").insertOne({
      title: input.title,
      category: input.category,
      description: input.description,
      budget: input.budget,
      deadline: input.deadline,
      client_email: user.email,
      status: "open",
      freelancer_email: null,
      deliverable_url: null,
      createdAt: now,
      updatedAt: now,
    });
    const document = await db.collection("tasks").findOne({ _id: result.insertedId });
    return ok(serializeTask(document!), {
      status: 201,
      message: "Your task is live and ready for proposals.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
