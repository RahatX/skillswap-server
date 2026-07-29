"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  FilePlus2,
  Pencil,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Paginated, Task } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { TaskForm } from "@/components/dashboard/client/task-form";

export function ClientTasks() {
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Task | null>(null);
  const [reviewing, setReviewing] = useState<Task | null>(null);
  const [review, setReview] = useState({ rating: "5", comment: "" });
  const [workingId, setWorkingId] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/tasks?mine=true&status=all&page=${page}&limit=9`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as ApiResponse<Paginated<Task>>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load your tasks." : body.error);
      }
      setResult(body.data);
      setError("");
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function remove(task: Task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    setWorkingId(task.id);
    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      const body = (await response.json()) as ApiResponse<unknown>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not delete task." : body.error);
      }
      await load();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setWorkingId("");
    }
  }

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!reviewing) return;
    setWorkingId(reviewing.id);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          taskId: reviewing.id,
          rating: review.rating,
          comment: review.comment,
        }),
      });
      const body = (await response.json()) as ApiResponse<unknown>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not publish review." : body.error);
      }
      setReviewing(null);
      setReview({ rating: "5", comment: "" });
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setWorkingId("");
    }
  }

  return (
    <section>
      <div className="dashboard-section-header">
        <div>
          <h2>My tasks</h2>
          <p className="muted">Edit open briefs and follow every live status.</p>
        </div>
        <Link className="btn btn-primary" href="/dashboard/client/post-task">
          <FilePlus2 size={16} /> Post task
        </Link>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading && !result ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : result?.items.length ? (
        <>
          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Budget</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Proposals</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <small className="muted" style={{ display: "block" }}>
                        {task.category}
                      </small>
                    </td>
                    <td>{formatCurrency(task.budget)}</td>
                    <td>{formatDate(task.deadline)}</td>
                    <td><StatusBadge status={task.status} /></td>
                    <td>{task.proposalCount ?? 0}</td>
                    <td>
                      <div className="table-actions">
                        <Link className="btn btn-light btn-sm" href={`/tasks/${task.id}`}>
                          <ExternalLink size={14} />
                        </Link>
                        {task.status === "open" ? (
                          <>
                            <button
                              className="btn btn-light btn-sm"
                              onClick={() => setEditing(task)}
                            >
                              <Pencil size={14} /> Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              disabled={workingId === task.id}
                              onClick={() => remove(task)}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </>
                        ) : task.status === "completed" ? (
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
            onChange={(nextPage) => {
              setLoading(true);
              setPage(nextPage);
            }}
          />
        </>
      ) : !loading ? (
        <EmptyState
          icon={FilePlus2}
          title="No tasks posted yet"
          text="Your first clear brief can be live in a few minutes."
          action={
            <Link className="btn btn-primary" href="/dashboard/client/post-task">
              Post your first task
            </Link>
          }
        />
      ) : null}

      {editing ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <div><h2>Edit task</h2><p className="muted">Changes are allowed while it is open.</p></div>
              <button className="icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <TaskForm
              task={editing}
              onSaved={() => {
                setEditing(null);
                void load();
              }}
            />
          </div>
        </div>
      ) : null}

      {reviewing ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal" onSubmit={submitReview}>
            <div className="modal-header">
              <div>
                <h2>Review the freelancer</h2>
                <p className="muted">{reviewing.title}</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setReviewing(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="field">
              <label htmlFor="review-rating">Star rating</label>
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
            <div className="field" style={{ marginTop: 15 }}>
              <label htmlFor="review-comment">Short review</label>
              <textarea
                id="review-comment"
                minLength={10}
                maxLength={1000}
                required
                value={review.comment}
                onChange={(event) =>
                  setReview({ ...review, comment: event.target.value })
                }
                placeholder="What went well? What should future clients know?"
              />
            </div>
            <button
              className="btn btn-brand btn-block"
              disabled={workingId === reviewing.id}
              style={{ marginTop: 18 }}
            >
              <Star size={16} /> Publish review
            </button>
          </form>
        </div>
      ) : null}
    </section>
  );
}
