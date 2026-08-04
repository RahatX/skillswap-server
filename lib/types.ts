export type UserRole = "client" | "freelancer" | "admin";
export type TaskStatus = "open" | "in_progress" | "completed";
export type ProposalStatus = "pending" | "accepted" | "rejected";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  skills: string[];
  bio: string;
  hourlyRate: number;
  isBlocked: boolean;
  isVerified: boolean;
  createdAt: string;
  averageRating?: number;
  completedJobs?: number;
};

export type Task = {
  id: string;
  title: string;
  category: "Design" | "Writing" | "Development" | "Marketing" | "Other";
  description: string;
  budget: number;
  deadline: string;
  clientEmail: string;
  clientName?: string;
  status: TaskStatus;
  freelancerEmail?: string | null;
  deliverableUrl?: string | null;
  completedAt?: string | null;
  createdAt: string;
  proposalCount?: number;
  hasApplied?: boolean;
  hasReviewed?: boolean;
  clientAverageRating?: number;
  clientReviewCount?: number;
  clientReviews?: Review[];
};

export type Proposal = {
  id: string;
  taskId: string;
  taskTitle?: string;
  freelancerEmail: string;
  freelancerName?: string;
  proposedBudget: number;
  estimatedDays: number;
  coverNote: string;
  status: ProposalStatus;
  submittedAt: string;
};

export type Payment = {
  id: string;
  clientEmail: string;
  freelancerEmail: string;
  taskId: string;
  taskTitle?: string;
  amount: number;
  transactionId: string;
  paymentStatus: PaymentStatus;
  paidAt: string;
  completionDate?: string;
};

export type Review = {
  id: string;
  taskId: string;
  reviewerEmail: string;
  revieweeEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  userEmail: string;
  type: "proposal" | "payment" | "delivery" | "review";
  title: string;
  message: string;
  href: string;
  readAt?: string | null;
  createdAt: string;
};

export type ApiResponse<T> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
