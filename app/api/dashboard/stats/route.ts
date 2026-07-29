import { getDb } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/api";
import { requireAuth } from "@/lib/auth-server";

export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const db = await getDb();

    if (user.role === "client") {
      const [totalTasks, openTasks, inProgress, spending] = await Promise.all([
        db.collection("tasks").countDocuments({ client_email: user.email }),
        db
          .collection("tasks")
          .countDocuments({ client_email: user.email, status: "open" }),
        db
          .collection("tasks")
          .countDocuments({ client_email: user.email, status: "in_progress" }),
        db
          .collection("payments")
          .aggregate([
            {
              $match: {
                client_email: user.email,
                payment_status: "paid",
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ])
          .next(),
      ]);
      return ok({
        role: user.role,
        stats: [
          { label: "Total tasks", value: totalTasks, tone: "blue" },
          { label: "Open tasks", value: openTasks, tone: "gold" },
          { label: "In progress", value: inProgress, tone: "violet" },
          { label: "Total spent", value: spending?.total ?? 0, currency: true, tone: "green" },
        ],
      });
    }

    if (user.role === "freelancer") {
      const [total, pending, accepted, earnings] = await Promise.all([
        db
          .collection("proposals")
          .countDocuments({ freelancer_email: user.email }),
        db
          .collection("proposals")
          .countDocuments({ freelancer_email: user.email, status: "pending" }),
        db
          .collection("proposals")
          .countDocuments({ freelancer_email: user.email, status: "accepted" }),
        db
          .collection("payments")
          .aggregate([
            {
              $match: {
                freelancer_email: user.email,
                payment_status: "paid",
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ])
          .next(),
      ]);
      return ok({
        role: user.role,
        stats: [
          { label: "Total proposals", value: total, tone: "blue" },
          { label: "Pending", value: pending, tone: "gold" },
          { label: "Accepted", value: accepted, tone: "violet" },
          { label: "Total earnings", value: earnings?.total ?? 0, currency: true, tone: "green" },
        ],
      });
    }

    const [users, tasks, active, revenue] = await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("tasks").countDocuments(),
      db.collection("tasks").countDocuments({ status: "in_progress" }),
      db
        .collection("payments")
        .aggregate([
          { $match: { payment_status: "paid" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
        .next(),
    ]);
    return ok({
      role: user.role,
      stats: [
        { label: "Total users", value: users, tone: "blue" },
        { label: "Total tasks", value: tasks, tone: "gold" },
        { label: "Gross volume", value: revenue?.total ?? 0, currency: true, tone: "green" },
        { label: "Active tasks", value: active, tone: "violet" },
      ],
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
