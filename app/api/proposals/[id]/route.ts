import { z } from "zod";
import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeProposal } from "@/lib/serialize";
import { createNotification } from "@/lib/notifications";

const actionSchema = z.object({ action: z.literal("reject") });
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { user } = await requireRole("client", request.headers);
    await parseBody(request, actionSchema);
    const { id } = await context.params;
    const proposalId = toObjectId(id, "proposal");
    const db = await getDb();
    const proposal = await db
      .collection("proposals")
      .findOne({ _id: proposalId });
    if (!proposal) throw new HttpError(404, "Proposal not found.");
    const task = await db
      .collection("tasks")
      .findOne({ _id: proposal.task_id });
    if (!task || task.client_email !== user.email) {
      throw new HttpError(403, "You can manage proposals only for your tasks.");
    }
    if (task.status !== "open" || proposal.status !== "pending") {
      throw new HttpError(409, "This proposal can no longer be changed.");
    }

    await db
      .collection("proposals")
      .updateOne({ _id: proposalId }, { $set: { status: "rejected" } });
    await createNotification(db, {
      userEmail: String(proposal.freelancer_email),
      type: "proposal",
      title: "Proposal update",
      message: `Your proposal for “${task.title}” was not selected this time.`,
      href: "/dashboard/freelancer/proposals",
      eventKey: `proposal:${proposalId.toHexString()}:rejected`,
    });
    const updated = await db
      .collection("proposals")
      .findOne({ _id: proposalId });
    return ok(serializeProposal(updated!), { message: "Proposal rejected." });
  } catch (error) {
    return handleRouteError(error);
  }
}
