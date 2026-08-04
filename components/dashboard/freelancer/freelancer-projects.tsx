"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  FolderCheck,
  Link2,
  Send,
  Star,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Task } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";

export function FreelancerProjects() {
  const [projects, setProjects] = useState<Task[]>([]);
  const [selected, setSelected] = useState<Task | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reviewing, setReviewing] = useState<Task | null>(null);
  const [review, setReview] = useState({ rating: "5", comment: "" });
  const [reviewMessage, setReviewMessage] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const body = (await response.json()) as ApiResponse<Task[]>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load projects." : body.error);
      }
      setProjects(body.data);
      setError("");
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function deliver(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${selected.id}/deliver`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ deliverableUrl }),
      });
      const body = (await response.json()) as ApiResponse<Task>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not submit deliverable." : body.error);
      }
      setSelected(null);
      setDeliverableUrl("");
      await load();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    if (!reviewing) return;
    setSubmittingReview(true);
    setReviewMessage("");
    try {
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
        throw new Error(body.success ? "Could not publish review." : body.error);
      }
      setProjects((current) =>
        current.map((project) =>
          project.id === reviewing.id ? { ...project, hasReviewed: true } : project,
        ),
      );
      setReviewMessage(body.message ?? "Review published.");
      setReview({ rating: "5", comment: "" });
      window.setTimeout(() => setReviewing(null), 900);
    } catch (reason) {
      setReviewMessage((reason as Error).message);
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <section>
      <div className="dashboard-section-header">
        <div>
          <h2>Active projects</h2>
          <p className="muted">Track hired work and submit one final deliverable link.</p>
        </div>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : projects.length ? (
        <div style={{ display: "grid", gap: 14 }}>
          {projects.map((project) => (
            <article className="card form-card" key={project.id}>
              <div className="card-row" style={{ alignItems: "flex-start" }}>
                <div>
                  <span className="pill">{project.category}</span>
                  <h3 style={{ fontSize: "1.9rem", margin: "14px 0 7px" }}>
                    {project.title}
                  </h3>
                  <small className="muted">
                    Client: {project.clientName ?? project.clientEmail}
                  </small>
                </div>
                <StatusBadge status={project.status} />
              </div>
              <div className="form-grid" style={{ marginTop: 22 }}>
                <div>
                  <small className="muted">Task budget</small>
                  <strong style={{ display: "block" }}>{formatCurrency(project.budget)}</strong>
                </div>
                <div>
                  <small className="muted">
                    {project.status === "completed" ? "Completed" : "Due"}
                  </small>
                  <strong style={{ display: "block" }}>
                    {formatDate(project.completedAt ?? project.deadline)}
                  </strong>
                </div>
              </div>
              <div className="table-actions" style={{ marginTop: 20 }}>
                {project.status === "in_progress" ? (
                  <button
                    className="btn btn-brand"
                    onClick={() => setSelected(project)}
                  >
                    <Send size={16} /> Submit deliverable
                  </button>
                ) : null}
                {project.status === "completed" && project.deliverableUrl ? (
                  <a
                    className="btn btn-light"
                    href={project.deliverableUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={15} /> Open delivered work
                  </a>
                ) : null}
                {project.status === "completed" && !project.hasReviewed ? (
                  <button
                    className="btn btn-light"
                    onClick={() => {
                      setReviewMessage("");
                      setReviewing(project);
                    }}
                  >
                    <Star size={16} /> Review client
                  </button>
                ) : project.status === "completed" ? (
                  <span className="pill pill-green"><Star size={13} /> Client reviewed</span>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderCheck}
          title="No active projects"
          text="Accepted and completed work will stay organized here."
        />
      )}

      {selected ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal" onSubmit={deliver}>
            <div className="modal-header">
              <div>
                <h2>Submit deliverable</h2>
                <p className="muted">{selected.title}</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="field">
              <label htmlFor="deliverable-url">Deliverable URL</label>
              <div className="input-icon">
                <Link2 size={17} />
                <input
                  id="deliverable-url"
                  type="url"
                  required
                  value={deliverableUrl}
                  onChange={(event) => setDeliverableUrl(event.target.value)}
                  placeholder="https://github.com/… or https://docs.google.com/…"
                />
              </div>
              <small className="field-hint">
                Submitting marks the task completed and saves this link.
              </small>
            </div>
            <button
              className="btn btn-brand btn-block"
              disabled={submitting}
              style={{ marginTop: 18 }}
            >
              <Send size={16} /> {submitting ? "Submitting…" : "Submit and complete"}
            </button>
          </form>
        </div>
      ) : null}

      {reviewing ? (
        <Modal
          title="Review your client"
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
              <label htmlFor="client-review-rating">Rating</label>
              <select
                id="client-review-rating"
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
              <label htmlFor="client-review-comment">Short review</label>
              <textarea
                id="client-review-comment"
                minLength={10}
                maxLength={1000}
                required
                value={review.comment}
                onChange={(event) =>
                  setReview({ ...review, comment: event.target.value })
                }
                placeholder="How clearly did the client communicate and collaborate?"
              />
            </div>
            <button className="btn btn-primary" disabled={submittingReview}>
              <Star size={16} /> {submittingReview ? "Publishing…" : "Publish review"}
            </button>
          </form>
        </Modal>
      ) : null}
    </section>
  );
}
