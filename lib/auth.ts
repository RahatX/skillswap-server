import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { authDatabase, getDb, mongoClient } from "@/lib/db";

const appUrl =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

const trustedOrigins = [
  appUrl,
  "http://localhost:3000",
  "https://taskhive-eight-phi.vercel.app",
].filter(Boolean);

export const auth = betterAuth({
  appName: "SkillSwap",
  baseURL: appUrl,
  secret:
    process.env.BETTER_AUTH_SECRET ??
    "development-only-secret-change-before-deploying",
  database: mongodbAdapter(authDatabase, {
    client: mongoClient,
  }),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account",
          },
        }
      : undefined,
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "client",
        input: true,
      },
      skills: {
        type: "json",
        required: false,
        defaultValue: [],
        input: false,
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      hourlyRate: {
        type: "number",
        required: false,
        defaultValue: 0,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  session: {
    modelName: "sessions",
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  account: {
    modelName: "accounts",
  },
  verification: {
    modelName: "verifications",
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const requestedRole = String(
            (user as typeof user & { role?: string }).role ?? "client",
          );
          const isOAuth = Boolean(ctx?.path?.includes("/callback/"));
          const role =
            !isOAuth && requestedRole === "freelancer"
              ? "freelancer"
              : "client";

          return {
            data: {
              ...user,
              role,
              skills: [],
              bio: "",
              hourlyRate: 0,
              isBlocked: false,
              isVerified: false,
            },
          };
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;
      const email = String(ctx.body?.email ?? "").trim().toLowerCase();
      if (!email) return;

      const db = await getDb();
      const user = await db.collection("users").findOne({ email });
      if (user?.isBlocked) {
        throw new APIError("FORBIDDEN", {
          message: "This account is blocked. Contact platform support.",
        });
      }
    }),
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      "/sign-up/email": { window: 60, max: 5 },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    cookiePrefix: "skillswap",
  },
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
