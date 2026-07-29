"use client";

import { BadgeCheck, ShieldBan, UsersRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { formatDate, titleCase } from "@/lib/format";
import type { ApiResponse, AppUser } from "@/lib/types";

export function AdminUsers() {
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/users")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<AppUser[]>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load users." : body.error);
        }
        setUsers(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load users."),
      );
  }, []);

  useEffect(load, [load]);

  async function updateUser(
    user: AppUser,
    action: "block" | "unblock" | "verify" | "unverify",
  ) {
    setWorkingId(user.id);
    const response = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const body = (await response.json()) as ApiResponse<AppUser>;
    if (!response.ok || !body.success) {
      setError(body.success ? "Could not update user." : body.error);
    } else {
      load();
    }
    setWorkingId("");
  }

  return (
    <>
      <DashboardHeader
        eyebrow="Trust & safety"
        title="Manage users"
        text="Review roles, block abusive accounts, and verify credible freelancers."
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {!users ? (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      ) : users.length ? (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="table-user">
                      <Avatar name={user.name} image={user.image} />
                      <span>
                        <strong>
                          {user.name}{" "}
                          {user.isVerified ? (
                            <BadgeCheck
                              size={14}
                              style={{ display: "inline", color: "var(--blue)" }}
                            />
                          ) : null}
                        </strong>
                        <small>{user.email}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="pill">{titleCase(user.role)}</span>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <StatusBadge status={user.isBlocked ? "blocked" : "active"} />
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className={user.isBlocked ? "btn btn-light btn-sm" : "btn btn-danger btn-sm"}
                        disabled={workingId === user.id}
                        onClick={() =>
                          updateUser(user, user.isBlocked ? "unblock" : "block")
                        }
                      >
                        <ShieldBan size={14} />
                        {user.isBlocked ? "Unblock" : "Block"}
                      </button>
                      {user.role === "freelancer" ? (
                        <button
                          className="btn btn-light btn-sm"
                          disabled={workingId === user.id}
                          onClick={() =>
                            updateUser(user, user.isVerified ? "unverify" : "verify")
                          }
                        >
                          <BadgeCheck size={14} />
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
          text="Registered platform members will appear here."
        />
      )}
    </>
  );
}
