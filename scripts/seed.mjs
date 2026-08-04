import { existsSync, readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const separator = trimmed.indexOf("=");
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required in .env.local.");

const appUrl = process.env.SEED_APP_URL ?? "http://localhost:3000";
const databaseName = process.env.MONGODB_DB ?? "skillswap";
const client = new MongoClient(uri);

const accounts = [
  {
    name: "SkillSwap Admin",
    email: "admin1@taskhive.com",
    password: "admin1@taskhive.com",
    role: "client",
    finalRole: "admin",
    image: "https://i.pravatar.cc/400?img=12",
  },
  {
    name: "Avery Stone",
    email: "client@skillswap.dev",
    password: "Client123",
    role: "client",
    finalRole: "client",
    image: "https://i.pravatar.cc/400?img=11",
  },
  {
    name: "Maya Chen",
    email: "freelanceruser3@gmail.com",
    password: "freelanceruser3@gmail.com",
    role: "freelancer",
    finalRole: "freelancer",
    image: "https://i.pravatar.cc/400?img=47",
    skills: ["Brand Design", "Figma", "Illustration"],
    bio: "Brand designer helping ambitious small teams communicate with clarity, warmth, and memorable visual systems.",
    hourlyRate: 42,
    isVerified: true,
  },
  {
    name: "Noah Williams",
    email: "noah@skillswap.dev",
    password: "Freelance123",
    role: "freelancer",
    finalRole: "freelancer",
    image: "https://i.pravatar.cc/400?img=15",
    skills: ["React", "Next.js", "MongoDB"],
    bio: "Full-stack developer focused on fast, accessible product experiences and maintainable web application architecture.",
    hourlyRate: 58,
    isVerified: true,
  },
  {
    name: "Priya Kapoor",
    email: "priya@skillswap.dev",
    password: "Freelance123",
    role: "freelancer",
    finalRole: "freelancer",
    image: "https://i.pravatar.cc/400?img=32",
    skills: ["SEO Writing", "Research", "Editing"],
    bio: "Research-led writer turning complex ideas into useful, human articles that readers can understand and act on.",
    hourlyRate: 36,
    isVerified: false,
  },
  {
    name: "Liam Foster",
    email: "liam@skillswap.dev",
    password: "Freelance123",
    role: "freelancer",
    finalRole: "freelancer",
    image: "https://i.pravatar.cc/400?img=53",
    skills: ["Paid Social", "Analytics", "Strategy"],
    bio: "Growth marketer building practical campaigns, testing clear hypotheses, and reporting results without vanity metrics.",
    hourlyRate: 50,
    isVerified: true,
  },
];

async function ensureAuthAccount(account) {
  const response = await fetch(`${appUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: appUrl,
    },
    body: JSON.stringify({
      name: account.name,
      email: account.email,
      password: account.password,
      image: account.image,
      role: account.role,
    }),
  });
  if (response.ok) return;
  const body = await response.text();
  if (!/already|exist|registered/i.test(body)) {
    throw new Error(`Could not create ${account.email}: ${body}`);
  }
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 86_400_000);
}

try {
  await client.connect();
  const db = client.db(databaseName);

  for (const account of accounts) {
    const existingUser = await db
      .collection("users")
      .findOne({ email: account.email });
    if (!existingUser) {
      await ensureAuthAccount(account);
    }
    await db.collection("users").updateOne(
      { email: account.email },
      {
        $set: {
          role: account.finalRole,
          image: account.image,
          skills: account.skills ?? [],
          bio: account.bio ?? "",
          hourlyRate: account.hourlyRate ?? 0,
          isBlocked: false,
          isVerified: account.isVerified ?? false,
          updatedAt: new Date(),
        },
      },
    );
  }

  const taskSeeds = [
    ["identity-kit", "Design a warm identity kit for a coffee cart", "Design", 240, 14],
    ["landing-fix", "Fix responsive spacing in a Next.js landing page", "Development", 130, 7],
    ["seo-guide", "Write an SEO guide for first-time home buyers", "Writing", 180, 12],
    ["launch-ads", "Plan a two-week paid social launch campaign", "Marketing", 320, 18],
    ["pitch-deck", "Polish a 12-slide investor pitch deck", "Design", 210, 10],
    ["api-hook", "Connect a newsletter form to a REST API", "Development", 160, 8],
    ["case-study", "Turn interview notes into a customer case study", "Writing", 145, 9],
    ["audit", "Audit our onboarding flow and list quick wins", "Other", 195, 11],
    ["social-pack", "Create a launch-day social media asset pack", "Design", 275, 16],
    ["email-sequence", "Write a five-email welcome sequence", "Writing", 220, 13],
    ["analytics", "Set up campaign analytics and UTM conventions", "Marketing", 185, 6],
    ["bug-sweep", "Run an accessibility bug sweep on five pages", "Development", 260, 15],
  ];

  for (const [seedKey, title, category, budget, days] of taskSeeds) {
    await db.collection("tasks").updateOne(
      { seed_key: seedKey },
      {
        $setOnInsert: {
          seed_key: seedKey,
          title,
          category,
          description: `${title}. We are looking for a thoughtful specialist who can communicate progress clearly, work from the supplied references, and deliver production-ready files with a concise handoff note.`,
          budget,
          deadline: daysFromNow(days),
          client_email: "client@skillswap.dev",
          status: "open",
          freelancer_email: null,
          deliverable_url: null,
          createdAt: new Date(Date.now() - Math.random() * 10 * 86_400_000),
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }

  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("tasks").createIndex({ client_email: 1, status: 1 }),
    db.collection("tasks").createIndex({ title: "text", category: 1 }),
    db
      .collection("proposals")
      .createIndex({ task_id: 1, freelancer_email: 1 }, { unique: true }),
    db.collection("payments").createIndex({ transaction_id: 1 }, { unique: true }),
    db
      .collection("reviews")
      .createIndex({ task_id: 1, reviewer_email: 1 }, { unique: true }),
    db
      .collection("bookmarks")
      .createIndex({ user_email: 1, task_id: 1 }, { unique: true }),
    db.collection("bookmarks").createIndex({ user_email: 1, created_at: -1 }),
    db
      .collection("notifications")
      .createIndex({ event_key: 1 }, { unique: true, sparse: true }),
    db
      .collection("notifications")
      .createIndex({ user_email: 1, created_at: -1 }),
  ]);

  console.log("SkillSwap seed complete.");
  console.log(`Admin: admin1@taskhive.com / admin1@taskhive.com`);
  console.log(`Freelancer: freelanceruser3@gmail.com / freelanceruser3@gmail.com`);
} finally {
  await client.close();
}
