import { getDb } from "@/lib/db";
import { handleRouteError, ok, parseBody } from "@/lib/api";
import { requireAuth } from "@/lib/auth-server";
import { serializeUser } from "@/lib/serialize";
import { profileSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    return ok(user);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const input = await parseBody(request, profileSchema);
    const db = await getDb();
    await db.collection("users").updateOne(
      { email: user.email },
      {
        $set: {
          name: input.name,
          image: input.image || null,
          skills: input.skills,
          bio: input.bio,
          hourlyRate: input.hourlyRate,
          updatedAt: new Date(),
        },
      },
    );
    const updated = await db.collection("users").findOne({ email: user.email });
    return ok(serializeUser(updated!), { message: "Profile updated." });
  } catch (error) {
    return handleRouteError(error);
  }
}
