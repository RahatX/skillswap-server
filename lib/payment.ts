import { ObjectId } from "mongodb";
import type Stripe from "stripe";
import { getDb } from "@/lib/db";
import { HttpError } from "@/lib/auth-server";
import { serializePayment } from "@/lib/serialize";

export async function fulfillCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") {
    throw new HttpError(409, "Stripe has not confirmed this payment yet.");
  }

  const proposalIdValue = session.metadata?.proposalId;
  const taskIdValue = session.metadata?.taskId;
  if (!proposalIdValue || !ObjectId.isValid(proposalIdValue)) {
    throw new HttpError(400, "Checkout session has invalid proposal metadata.");
  }
  if (!taskIdValue || !ObjectId.isValid(taskIdValue)) {
    throw new HttpError(400, "Checkout session has invalid task metadata.");
  }

  const proposalId = new ObjectId(proposalIdValue);
  const taskId = new ObjectId(taskIdValue);
  const db = await getDb();
  const existing = await db
    .collection("payments")
    .findOne({ transaction_id: session.id });
  if (existing) {
    const task = await db.collection("tasks").findOne({ _id: existing.task_id });
    const freelancer = await db
      .collection("users")
      .findOne({ email: existing.freelancer_email });
    return {
      payment: serializePayment({
        ...existing,
        taskTitle: task?.title,
      }),
      taskTitle: String(task?.title ?? "Paid task"),
      freelancerName: String(freelancer?.name ?? "Selected freelancer"),
    };
  }

  const [task, proposal] = await Promise.all([
    db.collection("tasks").findOne({ _id: taskId }),
    db.collection("proposals").findOne({ _id: proposalId, task_id: taskId }),
  ]);
  if (!task || !proposal) {
    throw new HttpError(404, "The paid task or proposal no longer exists.");
  }

  const amount = Number((session.amount_total ?? 0) / 100);
  const paidAt = new Date();
  await db.collection("payments").insertOne({
    client_email: task.client_email,
    freelancer_email: proposal.freelancer_email,
    task_id: taskId,
    amount,
    transaction_id: session.id,
    payment_status: "paid",
    paid_at: paidAt,
  });
  await Promise.all([
    db.collection("proposals").updateOne(
      { _id: proposalId },
      { $set: { status: "accepted", accepted_at: paidAt } },
    ),
    db.collection("proposals").updateMany(
      { task_id: taskId, _id: { $ne: proposalId } },
      { $set: { status: "rejected" } },
    ),
    db.collection("tasks").updateOne(
      { _id: taskId },
      {
        $set: {
          status: "in_progress",
          freelancer_email: proposal.freelancer_email,
          updatedAt: paidAt,
        },
      },
    ),
  ]);

  const [payment, freelancer] = await Promise.all([
    db.collection("payments").findOne({ transaction_id: session.id }),
    db.collection("users").findOne({ email: proposal.freelancer_email }),
  ]);

  return {
    payment: serializePayment({ ...payment!, taskTitle: task.title }),
    taskTitle: String(task.title),
    freelancerName: String(freelancer?.name ?? "Selected freelancer"),
  };
}
