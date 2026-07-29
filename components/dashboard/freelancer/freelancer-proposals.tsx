"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Proposal } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function FreelancerProposals() {
  const [items, setItems] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/proposals?freelancerEmail=mine", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Proposal[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not load proposals." : body.error);
        }
        setItems(body.data);
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="dashboard-section-header">
        <div>
          <h2>My proposals</h2>
          <p className="muted">Every application, filtered to your account.</p>
        </div>
        <Link className="btn btn-primary" href="/tasks">Browse tasks</Link>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : items.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task title</th>
                <th>Budget bid</th>
                <th>Date sent</th>
                <th>Status</th>
                <th>Open</th>
              </tr>
            </thead>
            <tbody>
              {items.map((proposal) => (
                <tr key={proposal.id}>
                  <td><strong>{proposal.taskTitle}</strong></td>
                  <td>{formatCurrency(proposal.proposedBudget)}</td>
                  <td>{formatDate(proposal.submittedAt)}</td>
                  <td><StatusBadge status={proposal.status} /></td>
                  <td>
                    <Link
                      className="btn btn-light btn-sm"
                      href={`/tasks/${proposal.taskId}`}
                    >
                      <ArrowUpRight size={14} /> View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={MessageSquareText}
          title="No proposals sent"
          text="Find an open task that fits your skills and send a focused offer."
          action={<Link className="btn btn-primary" href="/tasks">Browse tasks</Link>}
        />
      )}
    </section>
  );
}
