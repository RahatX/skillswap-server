"use client";

import Link from "next/link";
import { CheckCircle2, CircleDollarSign, UserRound } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatCurrency } from "@/lib/format";
import type { ApiResponse, Payment } from "@/lib/types";

type Confirmation = {
  payment: Payment;
  taskTitle: string;
  freelancerName: string;
};

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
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
          throw new Error(body.success ? "Unable to confirm payment." : body.error);
        }
        setData(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to confirm payment."),
      );
  }, [sessionId]);

  return (
    <section className="payment-success">
      <div className="card success-card">
        {!data && !error ? (
          <>
            <div className="spinner" />
            <h1>Confirming with Stripe…</h1>
            <p>We are securely checking the transaction before work begins.</p>
          </>
        ) : error ? (
          <>
            <span className="success-icon error">
              <CircleDollarSign size={42} />
            </span>
            <h1>Payment needs another look.</h1>
            <p>{error}</p>
            <Link href="/dashboard/client/proposals" className="btn btn-primary">
              Return to proposals
            </Link>
          </>
        ) : data ? (
          <>
            <span className="success-icon">
              <CheckCircle2 size={46} />
            </span>
            <span className="eyebrow">Payment confirmed</span>
            <h1>Your project is officially moving.</h1>
            <p>
              Stripe confirmed the charge. The selected proposal is accepted and
              the task is now In Progress.
            </p>
            <div className="success-summary">
              <div>
                <small>Paid task</small>
                <strong>{data.taskTitle}</strong>
              </div>
              <div>
                <UserRound size={19} />
                <span>
                  <small>Freelancer</small>
                  <strong>{data.freelancerName}</strong>
                </span>
              </div>
              <div>
                <CircleDollarSign size={19} />
                <span>
                  <small>Amount paid</small>
                  <strong>{formatCurrency(data.payment.amount)}</strong>
                </span>
              </div>
            </div>
            <Link href="/dashboard/client" className="btn btn-primary">
              Go to Dashboard
            </Link>
          </>
        ) : null}
      </div>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="loading-state"><div className="spinner" /></div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
