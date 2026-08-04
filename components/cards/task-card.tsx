import Link from "next/link";
import { ArrowUpRight, CalendarDays, Star, UserRound } from "lucide-react";
import { formatCurrency, formatDate, formatRelativeDate } from "@/lib/format";
import type { Task } from "@/lib/types";

const tones: Record<Task["category"], string> = {
  Design: "coral",
  Writing: "gold",
  Development: "blue",
  Marketing: "violet",
  Other: "green",
};

const accents: Record<Task["category"], string> = {
  Design: "var(--brand)",
  Writing: "var(--gold)",
  Development: "var(--blue)",
  Marketing: "var(--violet)",
  Other: "var(--success)",
};

export function TaskCard({ task }: { task: Task }) {
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="card task-card"
      style={{ "--card-accent": accents[task.category] } as React.CSSProperties}
    >
      <div className="task-card-top">
        <span className={`pill pill-${tones[task.category]}`}>
          {task.category}
        </span>
        <ArrowUpRight size={20} />
      </div>
      <h3>{task.title}</h3>
      <p className="freelancer-meta">
        <UserRound size={15} />
        {task.clientName ?? "SkillSwap client"}
      </p>
      {(task.clientReviewCount ?? 0) > 0 ? (
        <p className="freelancer-meta">
          <Star size={15} /> {task.clientAverageRating?.toFixed(1)} client rating ·{" "}
          {task.clientReviewCount} review{task.clientReviewCount === 1 ? "" : "s"}
        </p>
      ) : null}
      <p className="freelancer-meta">
        <CalendarDays size={15} />
        {formatDate(task.deadline)} · {formatRelativeDate(task.deadline)}
      </p>
      <div className="task-card-footer">
        <div>
          <small className="muted">Fixed budget</small>
          <div className="task-budget">{formatCurrency(task.budget)}</div>
        </div>
        {typeof task.proposalCount === "number" ? (
          <span className="pill">
            {task.proposalCount} proposal{task.proposalCount === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
