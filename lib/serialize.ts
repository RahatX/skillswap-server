import { ObjectId, type Document } from "mongodb";
import type {
  AppUser,
  Notification,
  Payment,
  Proposal,
  Review,
  Task,
} from "@/lib/types";

function idOf(value: unknown) {
  if (value instanceof ObjectId) return value.toHexString();
  return String(value ?? "");
}

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return new Date(value).toISOString();
  return new Date().toISOString();
}

export function serializeUser(document: Document): AppUser {
  return {
    id: idOf(document._id ?? document.id),
    name: String(document.name ?? "SkillSwap member"),
    email: String(document.email ?? ""),
    image: document.image ? String(document.image) : null,
    role: document.role ?? "client",
    skills: Array.isArray(document.skills) ? document.skills.map(String) : [],
    bio: String(document.bio ?? ""),
    hourlyRate: Number(document.hourlyRate ?? 0),
    isBlocked: Boolean(document.isBlocked),
    isVerified: Boolean(document.isVerified),
    createdAt: iso(document.createdAt),
    averageRating:
      document.averageRating === undefined
        ? undefined
        : Number(document.averageRating),
    completedJobs:
      document.completedJobs === undefined
        ? undefined
        : Number(document.completedJobs),
  };
}

export function serializeTask(document: Document): Task {
  return {
    id: idOf(document._id),
    title: String(document.title),
    category: document.category,
    description: String(document.description),
    budget: Number(document.budget),
    deadline: iso(document.deadline),
    clientEmail: String(document.client_email),
    clientName: document.clientName ? String(document.clientName) : undefined,
    status: document.status,
    freelancerEmail: document.freelancer_email
      ? String(document.freelancer_email)
      : null,
    deliverableUrl: document.deliverable_url
      ? String(document.deliverable_url)
      : null,
    completedAt: document.completedAt ? iso(document.completedAt) : null,
    createdAt: iso(document.createdAt),
    proposalCount:
      document.proposalCount === undefined
        ? undefined
        : Number(document.proposalCount),
    hasApplied:
      document.hasApplied === undefined ? undefined : Boolean(document.hasApplied),
    hasReviewed:
      document.hasReviewed === undefined ? undefined : Boolean(document.hasReviewed),
    clientAverageRating:
      document.clientAverageRating === undefined
        ? undefined
        : Number(document.clientAverageRating),
    clientReviewCount:
      document.clientReviewCount === undefined
        ? undefined
        : Number(document.clientReviewCount),
    clientReviews: Array.isArray(document.clientReviews)
      ? document.clientReviews.map(serializeReview)
      : undefined,
  };
}

export function serializeProposal(document: Document): Proposal {
  return {
    id: idOf(document._id),
    taskId: idOf(document.task_id),
    taskTitle: document.taskTitle ? String(document.taskTitle) : undefined,
    freelancerEmail: String(document.freelancer_email),
    freelancerName: document.freelancerName
      ? String(document.freelancerName)
      : undefined,
    proposedBudget: Number(document.proposed_budget),
    estimatedDays: Number(document.estimated_days),
    coverNote: String(document.cover_note),
    status: document.status,
    submittedAt: iso(document.submitted_at),
  };
}

export function serializePayment(document: Document): Payment {
  return {
    id: idOf(document._id),
    clientEmail: String(document.client_email),
    freelancerEmail: String(document.freelancer_email),
    taskId: idOf(document.task_id),
    taskTitle: document.taskTitle ? String(document.taskTitle) : undefined,
    amount: Number(document.amount),
    transactionId: String(document.transaction_id),
    paymentStatus: document.payment_status,
    paidAt: iso(document.paid_at),
    completionDate: document.completionDate
      ? iso(document.completionDate)
      : undefined,
  };
}

export function serializeReview(document: Document): Review {
  return {
    id: idOf(document._id),
    taskId: idOf(document.task_id),
    reviewerEmail: String(document.reviewer_email),
    revieweeEmail: String(document.reviewee_email),
    rating: Number(document.rating),
    comment: String(document.comment),
    createdAt: iso(document.created_at),
  };
}

export function serializeNotification(document: Document): Notification {
  return {
    id: idOf(document._id),
    userEmail: String(document.user_email),
    type: document.type,
    title: String(document.title),
    message: String(document.message),
    href: String(document.href ?? "/dashboard"),
    readAt: document.read_at ? iso(document.read_at) : null,
    createdAt: iso(document.created_at),
  };
}
