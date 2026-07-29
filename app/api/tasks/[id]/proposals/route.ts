import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";
import { serializeProposal } from "@/lib/serialize";
import { proposalSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { user } = await requireRole("freelancer", request.headers);
    const { id } = await context.params;
    const taskId = toObjectId(id, "task");
    const input = await parseBody(request, proposalSchema);
    const db = await getDb();
    const task = await db.collection("tasks").findOne({ _id: taskId });
    if (!task) throw new HttpError(404, "Task not found.");
    if (task.status !== "open") {
      throw new HttpError(409, "This task is no longer accepting proposals.");
    }
    if (task.client_email === user.email) {
      throw new HttpError(403, "You cannot apply to your own task.");
    }

    const result = await db.collection("proposals").insertOne({
      task_id: taskId,
      freelancer_email: user.email,
      proposed_budget: input.proposedBudget,
      estimated_days: input.estimatedDays,
      cover_note: input.coverNote,
      status: "pending",
      submitted_at: new Date(),
    });
    const proposal = await db
      .collection("proposals")
      .findOne({ _id: result.insertedId });
    return ok(serializeProposal(proposal!), {
      status: 201,
      message: "Proposal sent. Good luck!",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
