"use client";

import Link from "next/link";
import { ExternalLink, ShieldAlert, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Paginated, Task } from "@/lib/types";

export function AdminTasks() {
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const load = useCallback(() => {
    fetch(`/api/tasks?status=all&page=${page}&limit=9`)
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Paginated<Task>>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load tasks." : body.error);
        }
        setResult(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load tasks."),
      );
  }, [page]);

  useEffect(load, [load]);

  async function deleteTask(task: Task) {
    if (!window.confirm(`Moderation delete: “${task.title}”?`)) return;
    setDeletingId(task.id);
    const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    const body = (await response.json()) as ApiResponse<unknown>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not delete task." : body.error);
    } else {
      load();
    }
    setDeletingId("");
  }

  return (
    <>
      <DashboardHeader
        eyebrow="Marketplace moderation"
        title="Manage tasks"
        text="Inspect every brief and remove content that violates platform safety guidelines."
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
                  <th>Client</th>
                  <th>Budget</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Moderate</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <small className="table-subtext">{task.category}</small>
                    </td>
                    <td>{task.clientName ?? task.clientEmail}</td>
                    <td>{formatCurrency(task.budget)}</td>
                    <td>{formatDate(task.createdAt)}</td>
                    <td>
                      <StatusBadge status={task.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="btn btn-light btn-sm"
                        >
                          <ExternalLink size={14} /> Inspect
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteTask(task)}
                          disabled={deletingId === task.id}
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
            onChange={setPage}
          />
        </>
      ) : (
        <EmptyState
          icon={ShieldAlert}
          title="No tasks in the marketplace"
          text="New task posts will appear here for moderation."
        />
      )}
    </>
  );
}
