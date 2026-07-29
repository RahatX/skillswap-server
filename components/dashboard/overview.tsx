"use client";

import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  BriefcaseBusiness,
  FileCheck2,
  FilePlus2,
  MessagesSquare,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatCards } from "@/components/dashboard/stat-cards";
import { DASHBOARD_DESCRIPTIONS } from "@/lib/constants";
import type { ApiResponse, UserRole } from "@/lib/types";

type StatsData = {
  role: UserRole;
  stats: Array<{
    label: string;
    value: number;
    currency?: boolean;
    tone: "blue" | "gold" | "green" | "violet";
  }>;
};

const actions = {
  client: [
    {
      href: "/dashboard/client/post-task",
      icon: FilePlus2,
      title: "Post a new task",
      text: "Turn a clear need into an open brief.",
    },
    {
      href: "/dashboard/client/proposals",
      icon: MessagesSquare,
      title: "Review proposals",
      text: "Compare price, timing, and approach.",
    },
    {
      href: "/dashboard/client/tasks",
      icon: BriefcaseBusiness,
      title: "Track your work",
      text: "See every task from open to delivered.",
    },
  ],
  freelancer: [
    {
      href: "/tasks",
      icon: BriefcaseBusiness,
      title: "Find a good-fit task",
      text: "Browse fresh, focused opportunities.",
    },
    {
      href: "/dashboard/freelancer/proposals",
      icon: MessagesSquare,
      title: "Track proposals",
      text: "Keep an eye on every application.",
    },
    {
      href: "/dashboard/freelancer/projects",
      icon: FileCheck2,
      title: "Deliver active work",
      text: "Share the final link with your client.",
    },
  ],
  admin: [
    {
      href: "/dashboard/admin/users",
      icon: UsersRound,
      title: "Review members",
      text: "Block abuse and verify trusted talent.",
    },
    {
      href: "/dashboard/admin/tasks",
      icon: ShieldCheck,
      title: "Moderate tasks",
      text: "Remove work that breaks platform rules.",
    },
    {
      href: "/dashboard/admin/transactions",
      icon: Banknote,
      title: "Audit transactions",
      text: "See the complete payment history.",
    },
  ],
};

export function DashboardOverview({
  role,
  name,
}: {
  role: UserRole;
  name: string;
}) {
  const [data, setData] = useState<StatsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<StatsData>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load statistics." : body.error);
        }
        setData(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load statistics."),
      );
  }, []);

  return (
    <>
      <DashboardHeader
        eyebrow={`${role} dashboard`}
        title={`Good to see you, ${name.split(" ")[0]}.`}
        text={DASHBOARD_DESCRIPTIONS[role]}
        action={
          role === "client" ? (
            <Link href="/dashboard/client/post-task" className="btn btn-primary">
              <FilePlus2 size={17} /> Post a task
            </Link>
          ) : role === "freelancer" ? (
            <Link href="/tasks" className="btn btn-primary">
              Browse tasks <ArrowRight size={17} />
            </Link>
          ) : undefined
        }
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {data ? (
        <StatCards stats={data.stats} />
      ) : (
        <div className="card loading-state">
          <div className="spinner" />
        </div>
      )}
      <section className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Quick actions</h2>
        </div>
        <div className="quick-action-grid">
          {actions[role].map(({ href, icon: Icon, title, text }) => (
            <Link href={href} className="card quick-action-card" key={href}>
              <span>
                <Icon size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
