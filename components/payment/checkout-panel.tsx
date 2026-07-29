"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import type { ApiResponse } from "@/lib/types";

export function CheckoutPanel() {
  const params = useSearchParams();
  const proposalId = params.get("proposal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function openStripe() {
    if (!proposalId) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ proposalId }),
      });
      const body = (await response.json()) as ApiResponse<{ url: string }>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not start checkout." : body.error);
      }
      window.location.assign(body.data.url);
    } catch (reason) {
      setError((reason as Error).message);
      setLoading(false);
    }
  }

  return (
    <div className="card form-card" style={{ textAlign: "center" }}>
      <span
        className="empty-state-icon"
        style={{ background: "color-mix(in srgb, var(--blue) 14%, var(--surface))" }}
      >
        <CreditCard size={27} />
      </span>
      <span className="eyebrow">Secure checkout</span>
      <h1 style={{ fontSize: "clamp(2.7rem, 7vw, 4.7rem)" }}>
        Confirm the hire with payment.
      </h1>
      <p className="muted" style={{ maxWidth: 520, margin: "0 auto 28px" }}>
        You&apos;ll continue to Stripe&apos;s hosted checkout to enter card details.
        SkillSwap never stores your payment information.
      </p>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!proposalId ? (
        <div className="alert alert-error">
          No proposal was selected. Return to your proposal inbox.
        </div>
      ) : (
        <button
          className="btn btn-brand btn-block"
          onClick={openStripe}
          disabled={loading}
          style={{ minHeight: 55 }}
        >
          <LockKeyhole size={17} />
          {loading ? "Opening Stripe…" : "Continue to Stripe Checkout"}
        </button>
      )}
      <div className="card-row" style={{ marginTop: 20, justifyContent: "center" }}>
        <ShieldCheck size={16} className="muted" />
        <small className="muted">Encrypted checkout · Payment verified server-side</small>
      </div>
      <Link
        href="/dashboard/client/proposals"
        className="text-link"
        style={{ marginTop: 24, justifyContent: "center" }}
      >
        <ArrowLeft size={15} /> Back to proposals
      </Link>
    </div>
  );
}
