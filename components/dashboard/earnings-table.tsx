"use client";

import { Banknote } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, Payment } from "@/lib/types";

export function EarningsTable() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/payments")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Payment[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load earnings." : body.error);
        }
        setPayments(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load earnings."),
      );
  }, []);

  const total = useMemo(
    () =>
      payments?.reduce(
        (sum, payment) =>
          payment.paymentStatus === "paid" ? sum + payment.amount : sum,
        0,
      ) ?? 0,
    [payments],
  );

  return (
    <>
      <DashboardHeader
        eyebrow="Payment history"
        title="My earnings"
        text="A clean breakdown of every task payment received through Stripe."
        action={<div className="earnings-total">{formatCurrency(total)} earned</div>}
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
                <th>Task title</th>
                <th>Client</th>
                <th>Amount made</th>
                <th>Payment date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>{payment.taskTitle ?? "SkillSwap task"}</strong>
                    <small className="table-subtext">
                      {payment.transactionId}
                    </small>
                  </td>
                  <td>{payment.clientEmail}</td>
                  <td>
                    <strong>{formatCurrency(payment.amount)}</strong>
                  </td>
                  <td>{formatDate(payment.paidAt)}</td>
                  <td>
                    <StatusBadge status={payment.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={Banknote}
          title="No earnings yet"
          text="Paid proposals will build your transaction history here."
        />
      )}
    </>
  );
}
