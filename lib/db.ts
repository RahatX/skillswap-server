import { Db, MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB ?? "skillswap";

declare global {
  var __skillswapMongoClient: MongoClient | undefined;
  var __skillswapMongoPromise: Promise<MongoClient> | undefined;
}

export const mongoClient =
  global.__skillswapMongoClient ??
  new MongoClient(uri, {
    maxPoolSize: 12,
    minPoolSize: 0,
    maxIdleTimeMS: 30_000,
    serverSelectionTimeoutMS: 8_000,
  });

if (process.env.NODE_ENV !== "production") {
  global.__skillswapMongoClient = mongoClient;
}

export const authDatabase: Db = mongoClient.db(dbName);

export async function getDb() {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not configured. Copy .env.example to .env.local and add your connection string.",
    );
  }

  const clientPromise =
    global.__skillswapMongoPromise ?? mongoClient.connect();

  if (process.env.NODE_ENV !== "production") {
    global.__skillswapMongoPromise = clientPromise;
  }

  const connectedClient = await clientPromise;
  return connectedClient.db(dbName);
}

export async function ensureIndexes() {
  const db = await getDb();

  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("tasks").createIndex({ client_email: 1, status: 1 }),
    db.collection("tasks").createIndex({ title: "text", category: 1 }),
    db.collection("tasks").createIndex({ createdAt: -1 }),
    db
      .collection("proposals")
      .createIndex({ task_id: 1, freelancer_email: 1 }, { unique: true }),
    db.collection("proposals").createIndex({ freelancer_email: 1, status: 1 }),
    db.collection("payments").createIndex({ transaction_id: 1 }, { unique: true }),
    db.collection("payments").createIndex({ task_id: 1 }),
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
}
