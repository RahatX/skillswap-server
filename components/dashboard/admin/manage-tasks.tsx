"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ExternalLink, ShieldAlert, Trash2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Paginated, Task } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";

export function ManageTasks() {
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/tasks?status=all&page=${page}&limit=9`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as ApiResponse<Paginated<Task>>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load tasks." : body.error);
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
    if (!window.confirm(`Permanently remove “${task.title}”?`)) return;
    setWorkingId(task.id);
    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      const body = (await response.json()) as ApiResponse<unknown>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not remove task." : body.error);
      }
      await load();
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
          <h2>Manage tasks</h2>
          <p className="muted">Inspect every brief and remove unsafe content.</p>
        </div>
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
                  <th>Client</th>
                  <th>Budget</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <small className="muted" style={{ display: "block" }}>{task.category}</small>
                    </td>
                    <td>{task.clientName ?? task.clientEmail}</td>
                    <td>{formatCurrency(task.budget)}</td>
                    <td>{formatDate(task.createdAt)}</td>
                    <td><StatusBadge status={task.status} /></td>
                    <td>
                      <div className="table-actions">
                        <Link className="btn btn-light btn-sm" href={`/tasks/${task.id}`}>
                          <ExternalLink size={14} />
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={workingId === task.id}
                          onClick={() => remove(task)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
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
      ) : (
        <EmptyState
          icon={ShieldAlert}
          title="No tasks to moderate"
          text="Published tasks will appear here."
        />
      )}
    </section>
  );
}
