"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  FolderCheck,
  Link2,
  Send,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Task } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function FreelancerProjects() {
  const [projects, setProjects] = useState<Task[]>([]);
  const [selected, setSelected] = useState<Task | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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
              {project.status === "in_progress" ? (
                <button
                  className="btn btn-brand"
                  onClick={() => setSelected(project)}
                  style={{ marginTop: 20 }}
                >
                  <Send size={16} /> Submit deliverable
                </button>
              ) : project.deliverableUrl ? (
                <a
                  className="text-link"
                  href={project.deliverableUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ marginTop: 20 }}
                >
                  <ExternalLink size={15} /> Open delivered work
                </a>
              ) : null}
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
    </section>
  );
}
