import type { Db } from "mongodb";

let notificationIndexes: Promise<unknown> | undefined;

export type NotificationInput = {
  userEmail: string;
  type: "proposal" | "payment" | "delivery" | "review";
  title: string;
  message: string;
  href: string;
  eventKey: string;
};

export async function createNotification(db: Db, input: NotificationInput) {
  try {
    notificationIndexes ??= Promise.all([
      db
        .collection("notifications")
        .createIndex({ event_key: 1 }, { unique: true, sparse: true }),
      db
        .collection("notifications")
        .createIndex({ user_email: 1, created_at: -1 }),
    ]);
    await notificationIndexes;
    await db.collection("notifications").updateOne(
      { event_key: input.eventKey },
      {
        $setOnInsert: {
          user_email: input.userEmail.toLowerCase(),
          type: input.type,
          title: input.title,
          message: input.message,
          href: input.href,
          event_key: input.eventKey,
          read_at: null,
          created_at: new Date(),
        },
      },
      { upsert: true },
    );
    return true;
  } catch {
    notificationIndexes = undefined;
    return false;
  }
}

export async function createNotifications(db: Db, inputs: NotificationInput[]) {
  await Promise.all(inputs.map((input) => createNotification(db, input)));
}
