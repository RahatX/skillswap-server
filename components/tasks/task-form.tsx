"use client";

import { FormEvent, useState } from "react";
import { CalendarDays, CircleDollarSign, Send } from "lucide-react";
import { TASK_CATEGORIES } from "@/lib/constants";
import { taskSchema } from "@/lib/validation";
import type { ApiResponse, Task } from "@/lib/types";

export type TaskFormValue = {
  title: string;
  category: Task["category"];
  description: string;
  budget: string;
  deadline: string;
};

const blankForm: TaskFormValue = {
  title: "",
  category: "Design",
  description: "",
  budget: "",
  deadline: "",
};

const MIN_DEADLINE = new Date(Date.now() + 86_400_000)
  .toISOString()
  .slice(0, 10);

export function TaskForm({
  initialValue,
  taskId,
  onSuccess,
  compact = false,
}: {
  initialValue?: TaskFormValue;
  taskId?: string;
  onSuccess?: (task: Task) => void;
  compact?: boolean;
}) {
  const [form, setForm] = useState(initialValue ?? blankForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = taskSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    setErrors({});
    setMessage("");
    setSubmitting(true);
    try {
      const response = await fetch(taskId ? `/api/tasks/${taskId}` : "/api/tasks", {
        method: taskId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = (await response.json()) as ApiResponse<Task>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not save task." : body.error);
      }
      setMessage(body.message ?? "Task saved.");
      if (!taskId) setForm(blankForm);
      onSuccess?.(body.data);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not save task.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={`form-grid ${compact ? "compact-form" : ""}`} onSubmit={handleSubmit}>
      {message ? (
        <div
          className={`alert ${/saved|live|updated/i.test(message) ? "alert-success" : "alert-error"} field-full`}
        >
          {message}
        </div>
      ) : null}
      <div className="field field-full">
        <label htmlFor={`${taskId ?? "new"}-title`}>Task title</label>
        <input
          id={`${taskId ?? "new"}-title`}
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          placeholder="e.g. Refresh our pricing page copy"
        />
        {errors.title ? <span className="field-error">{errors.title}</span> : null}
      </div>
      <div className="field">
        <label htmlFor={`${taskId ?? "new"}-category`}>Category</label>
        <select
          id={`${taskId ?? "new"}-category`}
          value={form.category}
          onChange={(event) =>
            setForm({ ...form, category: event.target.value as Task["category"] })
          }
        >
          {TASK_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${taskId ?? "new"}-budget`}>Budget (USD)</label>
        <div className="input-icon">
          <CircleDollarSign size={17} />
          <input
            id={`${taskId ?? "new"}-budget`}
            type="number"
            min="5"
            value={form.budget}
            onChange={(event) => setForm({ ...form, budget: event.target.value })}
            placeholder="150"
          />
        </div>
        {errors.budget ? <span className="field-error">{errors.budget}</span> : null}
      </div>
      <div className="field field-full">
        <label htmlFor={`${taskId ?? "new"}-deadline`}>Deadline</label>
        <div className="input-icon">
          <CalendarDays size={17} />
          <input
            id={`${taskId ?? "new"}-deadline`}
            type="date"
            min={MIN_DEADLINE}
            value={form.deadline}
            onChange={(event) => setForm({ ...form, deadline: event.target.value })}
          />
        </div>
        {errors.deadline ? (
          <span className="field-error">{errors.deadline}</span>
        ) : null}
      </div>
      <div className="field field-full">
        <label htmlFor={`${taskId ?? "new"}-description`}>Task description</label>
        <textarea
          id={`${taskId ?? "new"}-description`}
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          placeholder="Explain the context, expected deliverable, references, and what a great result looks like…"
        />
        <span className="field-hint">
          {form.description.length}/4,000 characters
        </span>
        {errors.description ? (
          <span className="field-error">{errors.description}</span>
        ) : null}
      </div>
      <div className="field-full">
        <button className="btn btn-primary" disabled={submitting}>
          <Send size={17} />
          {submitting ? "Saving…" : taskId ? "Save changes" : "Publish task"}
        </button>
      </div>
    </form>
  );
}
