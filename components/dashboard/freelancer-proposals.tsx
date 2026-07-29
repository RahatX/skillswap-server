"use client";

import Link from "next/link";
import { ExternalLink, MessagesSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Proposal } from "@/lib/types";

export function FreelancerProposals() {
  const [proposals, setProposals] = useState<Proposal[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/proposals?scope=mine")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Proposal[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load proposals." : body.error);
        }
        setProposals(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load proposals."),
      );
  }, []);

  return (
    <>
      <DashboardHeader
        eyebrow="Opportunity tracker"
        title="My proposals"
        text="Every application you have sent, filtered securely to your account."
        action={
          <Link href="/tasks" className="btn btn-primary">
            Browse tasks
          </Link>
        }
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!proposals ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : proposals.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task title</th>
                <th>Budget bid</th>
                <th>Estimated time</th>
                <th>Date sent</th>
                <th>Status</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((proposal) => (
                <tr key={proposal.id}>
                  <td>
                    <strong>{proposal.taskTitle ?? "Task"}</strong>
                  </td>
                  <td>{formatCurrency(proposal.proposedBudget)}</td>
                  <td>{proposal.estimatedDays} days</td>
                  <td>{formatDate(proposal.submittedAt)}</td>
                  <td>
                    <StatusBadge status={proposal.status} />
                  </td>
                  <td>
                    <Link
                      href={`/tasks/${proposal.taskId}`}
                      className="btn btn-light btn-sm"
                    >
                      <ExternalLink size={14} /> Task
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={MessagesSquare}
          title="No proposals sent"
          text="Choose a task that fits your skills and send a thoughtful first proposal."
          action={
            <Link href="/tasks" className="btn btn-primary">
              Browse open tasks
            </Link>
          }
        />
      )}
    </>
  );
}
