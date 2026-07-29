"use client";

import Link from "next/link";
import {
  ExternalLink,
  FilePenLine,
  MessageSquare,
  Star,
  Trash2,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { TaskForm, type TaskFormValue } from "@/components/tasks/task-form";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Paginated, Task } from "@/lib/types";

export function ClientTasks() {
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Task | null>(null);
  const [reviewing, setReviewing] = useState<Task | null>(null);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ rating: "5", comment: "" });
  const [reviewMessage, setReviewMessage] = useState("");

  const load = useCallback(() => {
    fetch(`/api/tasks?mine=true&status=all&page=${page}&limit=9`)
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Paginated<Task>>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load tasks." : body.error);
        }
        setResult(body.data);
        setError("");
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load tasks."),
      );
  }, [page]);

  useEffect(load, [load]);

  async function deleteTask(task: Task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    const body = (await response.json()) as ApiResponse<unknown>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not delete task." : body.error);
      return;
    }
    load();
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    if (!reviewing) return;
    setReviewMessage("");
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        taskId: reviewing.id,
        rating: Number(review.rating),
        comment: review.comment,
      }),
    });
    const body = (await response.json()) as ApiResponse<unknown>;
    if (!response.ok || !body.success) {
      setReviewMessage(body.success ? "Could not publish review." : body.error);
      return;
    }
    setReviewMessage(body.message ?? "Review published.");
    window.setTimeout(() => setReviewing(null), 900);
  }

  return (
    <>
      <DashboardHeader
        eyebrow="Client workspace"
        title="My tasks"
        text="Edit open briefs, follow active projects, and review finished work."
        action={
          <Link href="/dashboard/client/post-task" className="btn btn-primary">
            Post a task
          </Link>
        }
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!result ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : result.items.length ? (
        <>
          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Budget</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <small className="table-subtext">{task.category}</small>
                    </td>
                    <td>{formatCurrency(task.budget)}</td>
                    <td>{formatDate(task.deadline)}</td>
                    <td>
                      <StatusBadge status={task.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="btn btn-light btn-sm"
                        >
                          <ExternalLink size={14} /> View
                        </Link>
                        {task.status === "open" ? (
                          <>
                            <button
                              className="btn btn-light btn-sm"
                              onClick={() => setEditing(task)}
                            >
                              <FilePenLine size={14} /> Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteTask(task)}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </>
                        ) : null}
                        {task.status === "completed" ? (
                          <button
                            className="btn btn-light btn-sm"
                            onClick={() => setReviewing(task)}
                          >
                            <Star size={14} /> Review
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            onChange={setPage}
          />
        </>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="No tasks yet"
          text="Create your first focused brief and start receiving proposals."
          action={
            <Link href="/dashboard/client/post-task" className="btn btn-primary">
              Post a task
            </Link>
          }
        />
      )}

      {editing ? (
        <Modal
          title="Edit open task"
          subtitle="Changes update the public brief immediately."
          onClose={() => setEditing(null)}
        >
          <TaskForm
            taskId={editing.id}
            compact
            initialValue={
              {
                title: editing.title,
                category: editing.category,
                description: editing.description,
                budget: String(editing.budget),
                deadline: new Date(editing.deadline).toISOString().slice(0, 10),
              } satisfies TaskFormValue
            }
            onSuccess={() => {
              load();
              window.setTimeout(() => setEditing(null), 700);
            }}
          />
        </Modal>
      ) : null}

      {reviewing ? (
        <Modal
          title="Review your freelancer"
          subtitle={reviewing.title}
          onClose={() => setReviewing(null)}
        >
          <form className="form-grid" onSubmit={submitReview}>
            {reviewMessage ? (
              <div
                className={`alert ${/published/i.test(reviewMessage) ? "alert-success" : "alert-error"} field-full`}
              >
                {reviewMessage}
              </div>
            ) : null}
            <div className="field field-full">
              <label htmlFor="review-rating">Rating</label>
              <select
                id="review-rating"
                value={review.rating}
                onChange={(event) =>
                  setReview({ ...review, rating: event.target.value })
                }
              >
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Very good</option>
                <option value="3">3 — Good</option>
                <option value="2">2 — Needs improvement</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="review-comment">Short review</label>
              <textarea
                id="review-comment"
                minLength={10}
                required
                value={review.comment}
                onChange={(event) =>
                  setReview({ ...review, comment: event.target.value })
                }
                placeholder="What went well? What should future clients know?"
              />
            </div>
            <button className="btn btn-primary">Publish review</button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
