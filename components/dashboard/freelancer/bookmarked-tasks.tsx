"use client";

import { Bookmark, BookmarkX } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { TaskCard } from "@/components/cards/task-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ApiResponse, Task } from "@/lib/types";

export function BookmarkedTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/bookmarks", { cache: "no-store" });
      const body = (await response.json()) as ApiResponse<Task[]>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load saved tasks." : body.error);
      }
      setTasks(body.data);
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

  async function remove(taskId: string) {
    const response = await fetch(`/api/bookmarks/${taskId}`, { method: "DELETE" });
    const body = (await response.json()) as ApiResponse<unknown>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not remove saved task." : body.error);
      return;
    }
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  return (
    <section>
      <div className="dashboard-section-header">
        <div>
          <h2>Saved tasks</h2>
          <p className="muted">
            Keep promising open jobs in one private reading list.
          </p>
        </div>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : tasks.length ? (
        <div className="task-grid">
          {tasks.map((task) => (
            <div key={task.id} style={{ position: "relative" }}>
              <TaskCard task={task} />
              <button
                className="icon-btn"
                type="button"
                onClick={() => void remove(task.id)}
                aria-label={`Remove ${task.title} from saved tasks`}
                title="Remove saved task"
                style={{ position: "absolute", zIndex: 2, top: 16, right: 52 }}
              >
                <BookmarkX size={17} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No saved tasks yet"
          text="Open an interesting task and use Save task to keep it here."
        />
      )}
    </section>
  );
}
