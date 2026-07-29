"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Ban, ShieldCheck, UserCheck, UsersRound } from "lucide-react";
import { formatDate, titleCase } from "@/lib/format";
import type { ApiResponse, AppUser } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function ManageUsers() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const body = (await response.json()) as ApiResponse<AppUser[]>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not load users." : body.error);
      }
      setUsers(body.data);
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

  async function update(user: AppUser, action: "block" | "unblock" | "verify" | "unverify") {
    setWorkingId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const body = (await response.json()) as ApiResponse<AppUser>;
      if (!response.ok || !body.success) {
        throw new Error(body.success ? "Could not update user." : body.error);
      }
      setUsers((current) =>
        current.map((item) => (item.id === user.id ? body.data : item)),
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
          <h2>Manage users</h2>
          <p className="muted">Block unsafe accounts and verify trusted freelancers.</p>
        </div>
        <span className="pill">{users.length} accounts</span>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : users.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Verification</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="card-row" style={{ justifyContent: "flex-start" }}>
                      <Avatar name={user.name} image={user.image} />
                      <div>
                        <strong>{user.name}</strong>
                        <small className="muted" style={{ display: "block" }}>{user.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{titleCase(user.role)}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <StatusBadge status={user.isBlocked ? "blocked" : "active"} />
                  </td>
                  <td>
                    {user.isVerified ? (
                      <span className="pill pill-blue"><BadgeCheck size={14} /> Verified</span>
                    ) : (
                      <span className="muted">Not verified</span>
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className={user.isBlocked ? "btn btn-light btn-sm" : "btn btn-danger btn-sm"}
                        disabled={workingId === user.id}
                        onClick={() => update(user, user.isBlocked ? "unblock" : "block")}
                      >
                        {user.isBlocked ? <UserCheck size={14} /> : <Ban size={14} />}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </button>
                      {user.role === "freelancer" ? (
                        <button
                          className="btn btn-light btn-sm"
                          disabled={workingId === user.id}
                          onClick={() => update(user, user.isVerified ? "unverify" : "verify")}
                        >
                          <ShieldCheck size={14} />
                          {user.isVerified ? "Unverify" : "Verify"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={UsersRound}
          title="No users found"
          text="Registered accounts will appear in this moderation view."
        />
      )}
    </section>
  );
}
