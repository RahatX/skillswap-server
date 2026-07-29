"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CircleDollarSign, Send } from "lucide-react";
import { TASK_CATEGORIES } from "@/lib/constants";
import { taskSchema } from "@/lib/validation";
import type { ApiResponse, Task } from "@/lib/types";

const MIN_DEADLINE = new Date(Date.now() + 86_400_000)
  .toISOString()
  .slice(0, 10);

type TaskFormValue = {
  title: string;
  category: string;
  description: string;
  budget: string;
  deadline: string;
};

export function TaskForm({
  task,
  onSaved,
}: {
  task?: Task;
  onSaved?: (task: Task) => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState<TaskFormValue>({
    title: task?.title ?? "",
    category: task?.category ?? "Design",
    description: task?.description ?? "",
    budget: task ? String(task.budget) : "",
    deadline: task ? task.deadline.slice(0, 10) : "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof TaskFormValue, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const parsed = taskSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [
            String(issue.path[0]),
            issue.message,
          ]),
        ),
      );
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch(task ? `/api/tasks/${task.id}` : "/api/tasks", {
        method: task ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = (await response.json()) as ApiResponse<Task>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not save task." : body.error);
      }
      setMessage(body.message ?? "Task saved.");
      onSaved?.(body.data);
      if (!task) {
        setForm({
          title: "",
          category: "Design",
          description: "",
          budget: "",
          deadline: "",
        });
        window.setTimeout(() => router.push("/dashboard/client/tasks"), 650);
      }
      router.refresh();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      {error ? <div className="alert alert-error field-full">{error}</div> : null}
      {message ? (
        <div className="alert alert-success field-full">{message}</div>
      ) : null}
      <div className="field field-full">
        <label htmlFor={`task-title-${task?.id ?? "new"}`}>Task title</label>
        <input
          id={`task-title-${task?.id ?? "new"}`}
          value={form.title}
          onChange={(event) => update("title", event.target.value)}
          placeholder="e.g. Polish a 12-slide investor pitch deck"
          aria-invalid={Boolean(fieldErrors.title)}
        />
        {fieldErrors.title ? (
          <span className="field-error">{fieldErrors.title}</span>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor={`task-category-${task?.id ?? "new"}`}>Category</label>
        <select
          id={`task-category-${task?.id ?? "new"}`}
          value={form.category}
          onChange={(event) => update("category", event.target.value)}
        >
          {TASK_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`task-budget-${task?.id ?? "new"}`}>Budget (USD)</label>
        <div className="input-icon">
          <CircleDollarSign size={17} />
          <input
            id={`task-budget-${task?.id ?? "new"}`}
            type="number"
            min="5"
            value={form.budget}
            onChange={(event) => update("budget", event.target.value)}
            placeholder="250"
          />
        </div>
        {fieldErrors.budget ? (
          <span className="field-error">{fieldErrors.budget}</span>
        ) : null}
      </div>
      <div className="field field-full">
        <label htmlFor={`task-description-${task?.id ?? "new"}`}>Description</label>
        <textarea
          id={`task-description-${task?.id ?? "new"}`}
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          placeholder="Share the goal, supplied materials, deliverables, and what success looks like…"
          aria-invalid={Boolean(fieldErrors.description)}
        />
        <small className="field-hint">
          Include deliverables and context. Minimum 30 characters.
        </small>
        {fieldErrors.description ? (
          <span className="field-error">{fieldErrors.description}</span>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor={`task-deadline-${task?.id ?? "new"}`}>Deadline</label>
        <div className="input-icon">
          <CalendarDays size={17} />
          <input
            id={`task-deadline-${task?.id ?? "new"}`}
            type="date"
            min={MIN_DEADLINE}
            value={form.deadline}
            onChange={(event) => update("deadline", event.target.value)}
          />
        </div>
        {fieldErrors.deadline ? (
          <span className="field-error">{fieldErrors.deadline}</span>
        ) : null}
      </div>
      <div style={{ alignSelf: "end" }}>
        <button className="btn btn-brand btn-block" disabled={submitting}>
          <Send size={17} />
          {submitting
            ? "Saving…"
            : task
              ? "Save changes"
              : "Publish task"}
        </button>
      </div>
    </form>
  );
}
