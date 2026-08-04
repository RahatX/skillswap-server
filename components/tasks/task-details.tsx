"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Send,
  Star,
  UserRound,
} from "lucide-react";
import type { ApiResponse, Task, UserRole } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { useSession } from "@/lib/auth-client";
import { StatusBadge } from "@/components/ui/status-badge";

export function TaskDetails({ taskId }: { taskId: string }) {
  const { data: session } = useSession();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const [form, setForm] = useState({
    proposedBudget: "",
    estimatedDays: "",
    coverNote: "",
  });

  const role = (session?.user as { role?: UserRole } | undefined)?.role;

  useEffect(() => {
    fetch(`/api/tasks/${taskId}`, { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Task>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Task not found." : body.error);
        }
        setTask(body.data);
      })
      .catch((reason: Error) => setError(reason.message));
  }, [taskId]);

  useEffect(() => {
    if (role !== "freelancer") return;
    fetch(`/api/bookmarks?taskId=${taskId}`, { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<{ bookmarked: boolean }>;
        if (response.ok && body.success) setBookmarked(body.data.bookmarked);
      })
      .catch(() => undefined);
  }, [role, taskId]);

  async function toggleBookmark() {
    setBookmarking(true);
    setError("");
    try {
      const response = await fetch(
        bookmarked ? `/api/bookmarks/${taskId}` : "/api/bookmarks",
        bookmarked
          ? { method: "DELETE" }
          : {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ taskId }),
            },
      );
      const body = (await response.json()) as ApiResponse<{ bookmarked: boolean }>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not update saved task." : body.error);
      }
      setBookmarked(body.data.bookmarked);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBookmarking(false);
    }
  }

  async function submitProposal(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const response = await fetch(`/api/tasks/${taskId}/proposals`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          proposedBudget: form.proposedBudget,
          estimatedDays: form.estimatedDays,
          coverNote: form.coverNote,
        }),
      });
      const body = (await response.json()) as ApiResponse<unknown>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not send proposal." : body.error);
      }
      setMessage(body.message ?? "Proposal sent.");
      setTask((current) => (current ? { ...current, hasApplied: true } : current));
      setForm({ proposedBudget: "", estimatedDays: "", coverNote: "" });
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !task) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <div>
              <BriefcaseBusiness className="empty-state-icon" />
              <h2>We couldn&apos;t open this task</h2>
              <p className="muted">{error}</p>
              <Link className="btn btn-light" href="/tasks">Back to tasks</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (!task) {
    return <div className="loading-state"><div className="spinner" /></div>;
  }

  return (
    <section className="section-sm">
      <div className="container">
        <Link className="text-link" href="/tasks">
          <ArrowLeft size={16} /> Back to all tasks
        </Link>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.2fr) minmax(320px, .7fr)",
            gap: 24,
            marginTop: 28,
          }}
          className="task-detail-grid"
        >
          <article className="card form-card">
            <div className="card-row">
              <span className="pill pill-blue">{task.category}</span>
              <div className="table-actions">
                {role === "freelancer" && task.status === "open" ? (
                  <button
                    className="btn btn-light btn-sm"
                    type="button"
                    onClick={() => void toggleBookmark()}
                    disabled={bookmarking}
                  >
                    {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                    {bookmarked ? "Saved" : "Save task"}
                  </button>
                ) : null}
                <StatusBadge status={task.status} />
              </div>
            </div>
            <h1 style={{ fontSize: "clamp(2.6rem, 6vw, 5rem)", margin: "30px 0 20px" }}>
              {task.title}
            </h1>
            <div className="freelancer-meta" style={{ marginBottom: 30 }}>
              <UserRound size={16} /> {task.clientName}
              {typeof task.clientAverageRating === "number" &&
              (task.clientReviewCount ?? 0) > 0 ? (
                <>
                  <span>·</span>
                  <Star size={15} /> {task.clientAverageRating.toFixed(1)} client rating
                </>
              ) : null}
              <span>·</span>
              <CalendarDays size={16} /> Posted {formatDate(task.createdAt)}
            </div>
            <h2 style={{ fontSize: "1.55rem" }}>The brief</h2>
            <p style={{ whiteSpace: "pre-wrap", color: "var(--ink-soft)" }}>
              {task.description}
            </p>
            {task.clientReviews?.length ? (
              <div
                style={{
                  marginTop: 32,
                  paddingTop: 26,
                  borderTop: "1px solid var(--line)",
                }}
              >
                <h2 style={{ fontSize: "1.55rem" }}>Freelancer feedback about this client</h2>
                <div className="review-list">
                  {task.clientReviews.slice(0, 3).map((review) => (
                    <blockquote key={review.id}>
                      <p>{review.comment}</p>
                      <footer>
                        <span className="rating"><Star size={14} /> {review.rating}.0</span>
                        <small>{formatDate(review.createdAt)}</small>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            ) : null}
            <div
              className="form-grid"
              style={{
                marginTop: 36,
                paddingTop: 26,
                borderTop: "1px solid var(--line)",
              }}
            >
              <div>
                <small className="muted">Client budget</small>
                <strong style={{ display: "block", fontSize: "1.35rem" }}>
                  <DollarSign size={17} /> {formatCurrency(task.budget)}
                </strong>
              </div>
              <div>
                <small className="muted">Delivery deadline</small>
                <strong style={{ display: "block", fontSize: "1.05rem" }}>
                  <Clock3 size={17} /> {formatDate(task.deadline)}
                </strong>
              </div>
            </div>
          </article>

          <aside className="card form-card" style={{ alignSelf: "start" }}>
            <span className="eyebrow">Your offer</span>
            <h2 style={{ fontSize: "2.15rem" }}>Send a proposal</h2>
            {!session ? (
              <>
                <p className="muted">
                  Log in with a freelancer account to introduce yourself and
                  share a clear offer.
                </p>
                <Link className="btn btn-primary btn-block" href={`/login?next=/tasks/${taskId}`}>
                  Log in to apply
                </Link>
              </>
            ) : role !== "freelancer" ? (
              <div className="alert alert-error">
                Only freelancer accounts can submit proposals.
              </div>
            ) : task.status !== "open" ? (
              <div className="alert alert-error">
                This task is no longer accepting proposals.
              </div>
            ) : task.hasApplied ? (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> Your proposal is already in the client&apos;s inbox.
              </div>
            ) : (
              <form onSubmit={submitProposal} style={{ display: "grid", gap: 16 }}>
                {error ? <div className="alert alert-error">{error}</div> : null}
                {message ? <div className="alert alert-success">{message}</div> : null}
                <div className="field">
                  <label htmlFor="proposedBudget">Your price (USD)</label>
                  <input
                    id="proposedBudget"
                    type="number"
                    min="5"
                    required
                    value={form.proposedBudget}
                    onChange={(event) =>
                      setForm({ ...form, proposedBudget: event.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="estimatedDays">Estimated days</label>
                  <input
                    id="estimatedDays"
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={form.estimatedDays}
                    onChange={(event) =>
                      setForm({ ...form, estimatedDays: event.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="coverNote">Cover note</label>
                  <textarea
                    id="coverNote"
                    minLength={30}
                    maxLength={2000}
                    required
                    placeholder="Explain how you would approach the work…"
                    value={form.coverNote}
                    onChange={(event) =>
                      setForm({ ...form, coverNote: event.target.value })
                    }
                  />
                  <small className="field-hint">Minimum 30 characters.</small>
                </div>
                <button className="btn btn-brand btn-block" disabled={submitting}>
                  <Send size={17} /> {submitting ? "Sending…" : "Send proposal"}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
