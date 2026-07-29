"use client";

import { ReceiptText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Payment } from "@/lib/types";

export function AdminTransactions() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState("");
  const volume = useMemo(
    () => payments?.reduce((sum, payment) => sum + payment.amount, 0) ?? 0,
    [payments],
  );

  useEffect(() => {
    fetch("/api/payments")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Payment[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load transactions." : body.error);
        }
        setPayments(body.data);
      })
      .catch((reason) =>
        setError(
          reason instanceof Error ? reason.message : "Unable to load transactions.",
        ),
      );
  }, []);

  return (
    <>
      <DashboardHeader
        eyebrow="Payment ledger"
        title="Transactions"
        text="A complete history of Stripe payments processed by SkillSwap."
        action={<div className="earnings-total">{formatCurrency(volume)} volume</div>}
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!payments ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : payments.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client email</th>
                <th>Freelancer email</th>
                <th>Payout size</th>
                <th>Payment date</th>
                <th>Status</th>
                <th>Transaction</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.clientEmail}</td>
                  <td>{payment.freelancerEmail}</td>
                  <td>
                    <strong>{formatCurrency(payment.amount)}</strong>
                  </td>
                  <td>{formatDate(payment.paidAt)}</td>
                  <td>
                    <StatusBadge status={payment.paymentStatus} />
                  </td>
                  <td>
                    <code>{payment.transactionId}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={ReceiptText}
          title="No transactions yet"
          text="Confirmed Stripe payments will appear in this ledger."
        />
      )}
    </>
  );
}
