"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CircleDollarSign,
  Clock3,
  Inbox,
  MessageSquareQuote,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Proposal } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function ClientProposals() {
  const router = useRouter();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/proposals", { cache: "no-store" });
      const body = (await response.json()) as ApiResponse<Proposal[]>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load proposals." : body.error);
      }
      setProposals(body.data);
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

  async function reject(id: string) {
    setWorkingId(id);
    try {
      const response = await fetch(`/api/proposals/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });
      const body = (await response.json()) as ApiResponse<Proposal>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not reject proposal." : body.error);
      }
      setProposals((current) =>
        current.map((proposal) => (proposal.id === id ? body.data : proposal)),
      );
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
          <h2>Manage proposals</h2>
          <p className="muted">
            Compare the offer, timing, and thinking behind each application.
          </p>
        </div>
        <span className="pill">{proposals.length} received</span>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : proposals.length ? (
        <div style={{ display: "grid", gap: 14 }}>
          {proposals.map((proposal) => (
            <article className="card form-card" key={proposal.id}>
              <div className="card-row" style={{ alignItems: "flex-start" }}>
                <div>
                  <span className="eyebrow">{proposal.taskTitle}</span>
                  <h3 style={{ fontSize: "1.8rem", marginBottom: 8 }}>
                    {proposal.freelancerName ?? proposal.freelancerEmail}
                  </h3>
                  <small className="muted">
                    {proposal.freelancerEmail} · sent {formatDate(proposal.submittedAt)}
                  </small>
                </div>
                <StatusBadge status={proposal.status} />
              </div>
              <div
                className="form-grid"
                style={{
                  margin: "26px 0",
                  gridTemplateColumns: "repeat(2, minmax(0, 190px))",
                }}
              >
                <div>
                  <small className="muted">
                    <CircleDollarSign size={14} /> Proposed budget
                  </small>
                  <strong style={{ display: "block", fontSize: "1.35rem" }}>
                    {formatCurrency(proposal.proposedBudget)}
                  </strong>
                </div>
                <div>
                  <small className="muted"><Clock3 size={14} /> Delivery</small>
                  <strong style={{ display: "block", fontSize: "1.35rem" }}>
                    {proposal.estimatedDays} days
                  </strong>
                </div>
              </div>
              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: "var(--paper-deep)",
                }}
              >
                <MessageSquareQuote size={18} style={{ color: "var(--brand)" }} />
                <p style={{ margin: "9px 0 0", whiteSpace: "pre-wrap" }}>
                  {proposal.coverNote}
                </p>
              </div>
              {proposal.status === "pending" ? (
                <div className="table-actions" style={{ marginTop: 20 }}>
                  <button
                    className="btn btn-brand"
                    onClick={() =>
                      router.push(`/payment/checkout?proposal=${proposal.id}`)
                    }
                  >
                    <Check size={16} /> Accept & pay
                  </button>
                  <button
                    className="btn btn-danger"
                    disabled={workingId === proposal.id}
                    onClick={() => reject(proposal.id)}
                  >
                    <X size={16} /> Reject
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Inbox}
          title="No proposals yet"
          text="When freelancers apply to your open tasks, their offers will appear here."
        />
      )}
    </section>
  );
}
