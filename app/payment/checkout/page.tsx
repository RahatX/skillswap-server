"use client";

import Link from "next/link";
import { ArrowLeft, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency } from "@/lib/format";
import type { ApiResponse, Proposal } from "@/lib/types";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const proposalId = searchParams.get("proposal");
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(Boolean(proposalId));
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState(
    proposalId ? "" : "No proposal was selected.",
  );

  useEffect(() => {
    if (!proposalId) return;
    fetch("/api/proposals?scope=client")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Proposal[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load proposal." : body.error);
        }
        const selected = body.data.find((item) => item.id === proposalId);
        if (!selected) throw new Error("Proposal not found or unavailable.");
        setProposal(selected);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load proposal."),
      )
      .finally(() => setLoading(false));
  }, [proposalId]);

  async function beginCheckout() {
    if (!proposalId) return;
    setRedirecting(true);
    setError("");
    const response = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ proposalId }),
    });
    const body = (await response.json()) as ApiResponse<{
      url: string;
      sessionId: string;
    }>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not open Stripe checkout." : body.error);
      setRedirecting(false);
      return;
    }
    window.location.assign(body.data.url);
  }

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <section className="section-sm">
      <div className="container payment-layout">
        <div>
          <Link href="/dashboard/client/proposals" className="text-link details-back">
            <ArrowLeft size={17} /> Back to proposals
          </Link>
          <span className="eyebrow">Secure checkout</span>
          <h1>Confirm the person, then fund the work.</h1>
          <p className="muted">
            You will enter card details on Stripe’s hosted payment page. SkillSwap
            never stores your card number.
          </p>
          <div className="payment-trust">
            <span>
              <LockKeyhole size={19} /> TLS encrypted
            </span>
            <span>
              <ShieldCheck size={19} /> Verified server confirmation
            </span>
          </div>
        </div>

        <aside className="card checkout-card">
          {error ? <div className="alert alert-error">{error}</div> : null}
          {proposal ? (
            <>
              <div className="card-row">
                <span className="pill">Proposal summary</span>
                <StatusBadge status={proposal.status} />
              </div>
              <h2>{proposal.taskTitle}</h2>
              <p>Hiring {proposal.freelancerName ?? proposal.freelancerEmail}</p>
              <div className="checkout-line">
                <span>Freelancer offer</span>
                <strong>{formatCurrency(proposal.proposedBudget)}</strong>
              </div>
              <div className="checkout-line">
                <span>Estimated delivery</span>
                <strong>{proposal.estimatedDays} days</strong>
              </div>
              <div className="checkout-total">
                <span>Total due now</span>
                <strong>{formatCurrency(proposal.proposedBudget)}</strong>
              </div>
              <button
                className="btn btn-primary btn-block"
                onClick={beginCheckout}
                disabled={redirecting || proposal.status !== "pending"}
              >
                <CreditCard size={17} />
                {redirecting ? "Opening Stripe…" : "Continue to Stripe Checkout"}
              </button>
              <p className="checkout-note">
                Test mode card: <code>4242 4242 4242 4242</code>, any future
                expiry, any CVC.
              </p>
            </>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="loading-state"><div className="spinner" /></div>}>
      <CheckoutContent />
    </Suspense>
  );
}
