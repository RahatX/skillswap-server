"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeDollarSign } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Payment } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function EarningsTable() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const total = useMemo(
    () =>
      payments
        .filter((payment) => payment.paymentStatus === "paid")
        .reduce((sum, payment) => sum + payment.amount, 0),
    [payments],
  );

  useEffect(() => {
    fetch("/api/payments", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Payment[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not load earnings." : body.error);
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
          <h2>My earnings</h2>
          <p className="muted">A complete record of payments tied to your work.</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <small className="muted">Total paid</small>
          <strong style={{ display: "block", fontSize: "1.7rem" }}>
            {formatCurrency(total)}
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
                <th>Task title</th>
                <th>Client</th>
                <th>Amount made</th>
                <th>Completion date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td><strong>{payment.taskTitle}</strong></td>
                  <td>{payment.clientEmail}</td>
                  <td>{formatCurrency(payment.amount)}</td>
                  <td>{formatDate(payment.completionDate ?? payment.paidAt)}</td>
                  <td><StatusBadge status={payment.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={BadgeDollarSign}
          title="No earnings recorded"
          text="Completed paid work will build your earnings history here."
        />
      )}
    </section>
  );
}
