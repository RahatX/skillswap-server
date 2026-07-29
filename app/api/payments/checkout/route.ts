import { z } from "zod";
import { getDb } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import {
  HttpError,
  requireRole,
  toObjectId,
} from "@/lib/auth-server";

const checkoutSchema = z.object({ proposalId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const { user } = await requireRole("client", request.headers);
    const { proposalId: proposalIdValue } = await parseBody(
      request,
      checkoutSchema,
    );
    const proposalId = toObjectId(proposalIdValue, "proposal");
    const db = await getDb();
    const proposal = await db
      .collection("proposals")
      .findOne({ _id: proposalId });
    if (!proposal) throw new HttpError(404, "Proposal not found.");
    const task = await db
      .collection("tasks")
      .findOne({ _id: proposal.task_id });
    if (!task || task.client_email !== user.email) {
      throw new HttpError(403, "You can pay only for proposals on your task.");
    }
    if (task.status !== "open" || proposal.status !== "pending") {
      throw new HttpError(409, "This proposal is no longer available for payment.");
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.BETTER_AUTH_URL ??
      new URL(request.url).origin;
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: String(task._id),
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(Number(proposal.proposed_budget) * 100),
            product_data: {
              name: task.title,
              description: `SkillSwap payment to ${proposal.freelancer_email}`,
            },
          },
        },
      ],
      metadata: {
        proposalId: String(proposal._id),
        taskId: String(task._id),
        clientEmail: user.email,
        freelancerEmail: proposal.freelancer_email,
      },
      success_url: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/dashboard/client/proposals?payment=cancelled`,
      payment_method_types: ["card"],
    });

    if (!session.url) {
      throw new HttpError(502, "Stripe did not return a checkout URL.");
    }
    return ok({ url: session.url, sessionId: session.id });
  } catch (error) {
    return handleRouteError(error);
  }
}
