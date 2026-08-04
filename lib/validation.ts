import { z } from "zod";
import { TASK_CATEGORIES } from "@/lib/constants";

const strongPassword = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must include a capital letter")
  .regex(/[a-z]/, "Password must include a lowercase letter");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  image: z
    .string()
    .trim()
    .url("Enter a valid image URL")
    .or(z.literal(""))
    .optional(),
  password: strongPassword,
  role: z.enum(["client", "freelancer"]),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const taskSchema = z.object({
  title: z.string().trim().min(5, "Use at least 5 characters").max(120),
  category: z.enum(TASK_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(30, "Describe the task in at least 30 characters")
    .max(4_000),
  budget: z.coerce.number().min(5, "Budget must be at least $5").max(100_000),
  deadline: z.coerce
    .date()
    .refine((date) => date.getTime() > Date.now(), "Deadline must be in the future"),
});

export const proposalSchema = z.object({
  proposedBudget: z.coerce.number().min(5).max(100_000),
  estimatedDays: z.coerce.number().int().min(1).max(365),
  coverNote: z
    .string()
    .trim()
    .min(30, "Write at least 30 characters")
    .max(2_000),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  image: z.string().trim().url("Enter a valid image URL").or(z.literal("")),
  skills: z.array(z.string().trim().min(1).max(40)).max(12),
  bio: z.string().trim().min(30).max(1_500),
  hourlyRate: z.coerce.number().min(0).max(10_000),
});

export const deliverableSchema = z.object({
  deliverableUrl: z.string().trim().url("Enter a valid deliverable URL"),
});

export const reviewSchema = z.object({
  taskId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(1_000),
});

export const bookmarkSchema = z.object({
  taskId: z.string().trim().min(1),
});

export const adminUserSchema = z.object({
  action: z.enum(["block", "unblock", "verify", "unverify"]),
});
