import { z } from "zod";
import { fulfillCheckoutSession } from "@/lib/payment";
import { getStripe } from "@/lib/stripe";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import { HttpError, requireRole } from "@/lib/auth-server";

const confirmSchema = z.object({ sessionId: z.string().startsWith("cs_") });

export async function POST(request: Request) {
  try {
    const { user } = await requireRole("client", request.headers);
    const { sessionId } = await parseBody(request, confirmSchema);
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.clientEmail !== user.email) {
      throw new HttpError(403, "This payment belongs to another client.");
    }
    const result = await fulfillCheckoutSession(session);
    return ok(result, { message: "Payment confirmed and project started." });
  } catch (error) {
    return handleRouteError(error);
  }
}
