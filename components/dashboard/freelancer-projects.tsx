"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Link2,
  Send,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Task } from "@/lib/types";

export function FreelancerProjects() {
  const [projects, setProjects] = useState<Task[] | null>(null);
  const [selected, setSelected] = useState<Task | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    fetch("/api/projects")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Task[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load projects." : body.error);
        }
        setProjects(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load projects."),
      );
  }, []);

  useEffect(load, [load]);

  async function deliver(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setMessage("");
    const response = await fetch(`/api/projects/${selected.id}/deliver`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ deliverableUrl: url }),
    });
    const body = (await response.json()) as ApiResponse<Task>;
    if (!response.ok || !body.success) {
      setMessage(body.success ? "Could not submit deliverable." : body.error);
    } else {
      setMessage(body.message ?? "Deliverable submitted.");
      load();
      window.setTimeout(() => {
        setSelected(null);
        setUrl("");
      }, 900);
    }
    setSubmitting(false);
  }

  return (
    <>
      <DashboardHeader
        eyebrow="Delivery desk"
        title="Active projects"
        text="Track paid work, share a final deliverable, and keep completed links close."
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!projects ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : projects.length ? (
        <div className="project-grid">
          {projects.map((project) => (
            <article className="card project-card" key={project.id}>
              <div className="card-row">
                <span className="pill">{project.category}</span>
                <StatusBadge status={project.status} />
              </div>
              <h2>{project.title}</h2>
              <p className="muted">Client: {project.clientName}</p>
              <div className="project-details">
                <span>
                  <small>Original budget</small>
                  <strong>{formatCurrency(project.budget)}</strong>
                </span>
                <span>
                  <small>Deadline</small>
                  <strong>{formatDate(project.deadline)}</strong>
                </span>
              </div>
              <div className="table-actions">
                {project.status === "in_progress" ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => setSelected(project)}
                  >
                    <Send size={16} /> Submit deliverable
                  </button>
                ) : project.deliverableUrl ? (
                  <a
                    href={project.deliverableUrl}
                    className="btn btn-light"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Link2 size={16} /> Open deliverable
                  </a>
                ) : null}
                <Link href={`/tasks/${project.id}`} className="btn btn-ghost">
                  <ExternalLink size={16} /> Task brief
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileCheck2}
          title="No active projects"
          text="When a client accepts and pays for your proposal, the project appears here."
          action={
            <Link href="/tasks" className="btn btn-primary">
              Browse tasks
            </Link>
          }
        />
      )}

      {selected ? (
        <Modal
          title="Submit your deliverable"
          subtitle={selected.title}
          onClose={() => setSelected(null)}
        >
          <form className="form-grid" onSubmit={deliver}>
            {message ? (
              <div
                className={`alert ${/submitted/i.test(message) ? "alert-success" : "alert-error"} field-full`}
              >
                {message}
              </div>
            ) : null}
            <div className="field field-full">
              <label htmlFor="deliverable-url">Deliverable URL</label>
              <input
                id="deliverable-url"
                type="url"
                required
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://docs.google.com/… or https://github.com/…"
              />
              <span className="field-hint">
                Make sure the client has permission to open the link.
              </span>
            </div>
            <div className="alert alert-success field-full">
              <CheckCircle2 size={18} /> Submitting marks this project as completed.
            </div>
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit final work"}
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
