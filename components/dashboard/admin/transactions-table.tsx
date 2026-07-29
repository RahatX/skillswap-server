"use client";

import { useEffect, useMemo, useState } from "react";
import { CreditCard } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Payment } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function TransactionsTable() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const volume = useMemo(
    () => payments.reduce((sum, payment) => sum + payment.amount, 0),
    [payments],
  );

  useEffect(() => {
    fetch("/api/payments", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Payment[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not load transactions." : body.error);
        }
        setPayments(body.data);
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="dashboard-section-header">
        <div>
          <h2>Transactions</h2>
          <p className="muted">Stripe payments confirmed by secure session retrieval.</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <small className="muted">Gross volume</small>
          <strong style={{ display: "block", fontSize: "1.7rem" }}>
            {formatCurrency(volume)}
          </strong>
        </div>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : payments.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Client email</th>
                <th>Freelancer email</th>
                <th>Payout size</th>
                <th>Payment date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td><strong>{payment.taskTitle}</strong></td>
                  <td>{payment.clientEmail}</td>
                  <td>{payment.freelancerEmail}</td>
                  <td>{formatCurrency(payment.amount)}</td>
                  <td>{formatDate(payment.paidAt)}</td>
                  <td><StatusBadge status={payment.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={CreditCard}
          title="No transactions yet"
          text="Confirmed Stripe payments will appear here."
        />
      )}
    </section>
  );
}
