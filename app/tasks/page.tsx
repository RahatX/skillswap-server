import type { Metadata } from "next";
import { Suspense } from "react";
import { TasksBrowser } from "@/components/tasks/tasks-browser";

export const metadata: Metadata = {
  title: "Browse tasks",
  description:
    "Search open SkillSwap tasks by title, category, budget, and deadline.",
};

export default function TasksPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div>
            <span className="eyebrow">Open opportunities</span>
            <h1>Find a task that fits your skills.</h1>
            <p>
              Focused briefs, visible budgets, and clear deadlines. Search the
              live marketplace and send one thoughtful proposal.
            </p>
          </div>
          <p className="result-count">
            Nine tasks per page. Search and category filters stay in sync.
          </p>
        </div>
      </section>
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <Suspense fallback={<div className="loading-state"><div className="spinner" /></div>}>
            <TasksBrowser />
          </Suspense>
        </div>
      </section>
    </>
  );
}
