"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BriefcaseBusiness, Search, X } from "lucide-react";
import { TASK_CATEGORIES } from "@/lib/constants";
import type { ApiResponse, Paginated, Task } from "@/lib/types";
import { TaskCard } from "@/components/cards/task-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";

export function TasksBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "All");
  const [page, setPage] = useState(Math.max(1, Number(params.get("page")) || 1));
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const loadTasks = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    const query = new URLSearchParams({
      page: String(page),
      limit: "9",
      status: "open",
    });
    if (search.trim()) query.set("search", search.trim());
    if (category !== "All") query.set("category", category);

    try {
      const response = await fetch(`/api/tasks?${query}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const body = (await response.json()) as ApiResponse<Paginated<Task>>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load tasks." : body.error);
      }
      setResult(body.data);

      const urlParams = new URLSearchParams();
      if (search.trim()) urlParams.set("search", search.trim());
      if (category !== "All") urlParams.set("category", category);
      if (page > 1) urlParams.set("page", String(page));
      router.replace(`${pathname}${urlParams.size ? `?${urlParams}` : ""}`, {
        scroll: false,
      });
    } catch (reason) {
      if ((reason as Error).name !== "AbortError") {
        setError((reason as Error).message);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [category, page, pathname, router, search]);

  useEffect(() => {
    const timer = window.setTimeout(loadTasks, 260);
    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [loadTasks]);

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changeCategory(value: string) {
    setCategory(value);
    setPage(1);
  }

  return (
    <>
      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={18} />
          <input
            className="filter-input"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Search task titles…"
            aria-label="Search tasks by title"
          />
        </div>
        <select
          className="filter-input"
          value={category}
          onChange={(event) => changeCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {TASK_CATEGORIES.map((item) => (
            <option value={item} key={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => {
            setSearch("");
            setCategory("All");
            setPage(1);
          }}
          disabled={!search && category === "All"}
        >
          <X size={16} /> Clear
        </button>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">{error}</div>
      ) : null}
      {loading && !result ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : result?.items.length ? (
        <>
          <div className="card-row" style={{ marginBottom: 17 }}>
            <span className="muted">
              {result.total} matching {result.total === 1 ? "task" : "tasks"}
            </span>
            {loading ? <span className="muted">Updating…</span> : null}
          </div>
          <div className="task-grid" style={{ opacity: loading ? 0.58 : 1 }}>
            {result.items.map((task) => (
              <TaskCard task={task} key={task.id} />
            ))}
          </div>
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 250, behavior: "smooth" });
            }}
          />
        </>
      ) : !loading ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No matching tasks"
          text="Try a broader title or another category. New briefs arrive often."
          action={
            <button
              className="btn btn-light"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setPage(1);
              }}
            >
              Reset filters
            </button>
          }
        />
      ) : null}
    </>
  );
}
