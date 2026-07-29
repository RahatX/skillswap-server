"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ReceiptText } from "lucide-react";
import type { ApiResponse, Payment } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

type Confirmation = {
  payment: Payment;
  taskTitle: string;
  freelancerName: string;
};

export function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const [data, setData] = useState<Confirmation | null>(null);
  const [error, setError] = useState(
    sessionId ? "" : "The Stripe session ID is missing.",
  );

  useEffect(() => {
    if (!sessionId) return;
    fetch("/api/payments/confirm-session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Confirmation>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not confirm payment." : body.error);
        }
        setData(body.data);
      })
      .catch((reason: Error) => setError(reason.message));
  }, [sessionId]);

  if (error) {
    return (
      <div className="card form-card" style={{ textAlign: "center" }}>
        <ReceiptText size={40} style={{ margin: "0 auto 20px", color: "var(--danger)" }} />
        <h1>Payment needs another check.</h1>
        <p className="muted">{error}</p>
        <Link className="btn btn-primary" href="/dashboard/client/proposals">
          Return to proposals
        </Link>
      </div>
    );
  }
  if (!data) return <div className="loading-state"><div className="spinner" /></div>;

  return (
    <div className="card form-card" style={{ textAlign: "center" }}>
      <CheckCircle2
        size={58}
        style={{ margin: "0 auto 20px", color: "var(--success)" }}
      />
      <span className="eyebrow">Payment confirmed</span>
      <h1 style={{ fontSize: "clamp(3rem, 8vw, 5rem)" }}>The project is live.</h1>
      <p className="muted">
        Stripe confirmed your payment and the freelancer can begin work.
      </p>
      <div
        className="card"
        style={{ padding: 22, margin: "28px 0", textAlign: "left" }}
      >
        <div className="card-row">
          <span className="muted">Task</span><strong>{data.taskTitle}</strong>
        </div>
        <div className="card-row" style={{ marginTop: 12 }}>
          <span className="muted">Freelancer</span><strong>{data.freelancerName}</strong>
        </div>
        <div className="card-row" style={{ marginTop: 12 }}>
          <span className="muted">Paid</span>
          <strong>{formatCurrency(data.payment.amount)}</strong>
        </div>
      </div>
      <Link className="btn btn-primary" href="/dashboard/client">
        Go to Dashboard <ArrowRight size={17} />
      </Link>
    </div>
  );
}
