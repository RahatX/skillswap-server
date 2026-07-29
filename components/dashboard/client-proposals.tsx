"use client";

import Link from "next/link";
import { CreditCard, MessageSquare, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Proposal } from "@/lib/types";

export function ClientProposals() {
  const searchParams = useSearchParams();
  const [proposals, setProposals] = useState<Proposal[] | null>(null);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  const load = useCallback(() => {
    fetch("/api/proposals?scope=client")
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

  useEffect(load, [load]);

  async function rejectProposal(id: string) {
    setWorkingId(id);
    setError("");
    const response = await fetch(`/api/proposals/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "reject" }),
    });
    const body = (await response.json()) as ApiResponse<unknown>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not reject proposal." : body.error);
    } else {
      load();
    }
    setWorkingId("");
  }

  return (
    <>
      <DashboardHeader
        eyebrow="Hiring desk"
        title="Manage proposals"
        text="Compare offers carefully. Stripe payment confirms the single accepted freelancer."
      />
      {searchParams.get("payment") === "cancelled" ? (
        <div className="alert alert-error">
          Checkout was cancelled. No proposal was accepted and no payment was saved.
        </div>
      ) : null}
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!proposals ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : proposals.length ? (
        <div className="proposal-list">
          {proposals.map((proposal) => (
            <article className="card proposal-card" key={proposal.id}>
              <div className="proposal-card-head">
                <div>
                  <span className="eyebrow">{proposal.taskTitle}</span>
                  <h2>{proposal.freelancerName ?? proposal.freelancerEmail}</h2>
                  <small>{proposal.freelancerEmail}</small>
                </div>
                <StatusBadge status={proposal.status} />
              </div>
              <div className="proposal-numbers">
                <div>
                  <small>Proposed price</small>
                  <strong>{formatCurrency(proposal.proposedBudget)}</strong>
                </div>
                <div>
                  <small>Delivery</small>
                  <strong>{proposal.estimatedDays} days</strong>
                </div>
                <div>
                  <small>Sent</small>
                  <strong>{formatDate(proposal.submittedAt)}</strong>
                </div>
              </div>
              <p className="proposal-note">{proposal.coverNote}</p>
              {proposal.status === "pending" ? (
                <div className="table-actions">
                  <Link
                    href={`/payment/checkout?proposal=${proposal.id}`}
                    className="btn btn-primary"
                  >
                    <CreditCard size={17} /> Accept & pay
                  </Link>
                  <button
                    className="btn btn-danger"
                    disabled={workingId === proposal.id}
                    onClick={() => rejectProposal(proposal.id)}
                  >
                    <XCircle size={17} />
                    {workingId === proposal.id ? "Rejecting…" : "Reject"}
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="No proposals yet"
          text="New applications will appear here as freelancers respond to your open tasks."
        />
      )}
    </>
  );
}
