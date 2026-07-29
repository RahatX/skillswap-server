"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleAlert } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { ApiResponse, UserRole } from "@/lib/types";

type Stat = {
  label: string;
  value: number;
  currency?: boolean;
  tone: "blue" | "gold" | "green" | "violet";
};

const toneColors = {
  blue: "var(--blue)",
  gold: "var(--gold)",
  green: "var(--green)",
  violet: "var(--violet)",
};

const quickLinks = {
  client: [
    {
      href: "/dashboard/client/post-task",
      title: "Post your next task",
      text: "Turn a loose idea into a clear brief.",
    },
    {
      href: "/dashboard/client/proposals",
      title: "Review new proposals",
      text: "Compare price, timing, and approach.",
    },
  ],
  freelancer: [
    {
      href: "/tasks",
      title: "Browse open work",
      text: "Search briefs that match your strengths.",
    },
    {
      href: "/dashboard/freelancer/projects",
      title: "Check active projects",
      text: "Deliver work and close projects cleanly.",
    },
  ],
  admin: [
    {
      href: "/dashboard/admin/users",
      title: "Review platform users",
      text: "Block abuse and verify trusted talent.",
    },
    {
      href: "/dashboard/admin/transactions",
      title: "Inspect payments",
      text: "Follow successful and pending transactions.",
    },
  ],
};

export function DashboardOverview({ role }: { role: UserRole }) {
  const [stats, setStats] = useState<Stat[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard/stats", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<{
          role: UserRole;
          stats: Stat[];
        }>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not load statistics." : body.error);
        }
        setStats(body.data.stats);
      })
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <>
      {error ? (
        <div className="alert alert-error">
          <CircleAlert size={17} /> {error}
        </div>
      ) : null}
      <div className="stat-grid">
        {(stats.length
          ? stats
          : Array.from({ length: 4 }, (_, index) => ({
              label: "Loading",
              value: 0,
              currency: false,
              tone: ["blue", "gold", "violet", "green"][index] as Stat["tone"],
            }))
        ).map((stat) => (
          <article
            className="card stat-card"
            key={stat.label + stat.tone}
            style={
              {
                "--stat-color": toneColors[stat.tone],
                opacity: stats.length ? 1 : 0.55,
              } as React.CSSProperties
            }
          >
            <span className="stat-label">{stat.label}</span>
            <strong className="stat-value">
              {stat.currency ? formatCurrency(stat.value) : stat.value}
            </strong>
          </article>
        ))}
      </div>
      <section className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Keep moving</h2>
        </div>
        <div className="form-grid">
          {quickLinks[role].map((item) => (
            <Link className="card form-card" href={item.href} key={item.href}>
              <span className="eyebrow">Quick action</span>
              <h3 style={{ fontSize: "1.7rem" }}>{item.title}</h3>
              <p className="muted">{item.text}</p>
              <span className="text-link">
                Open workspace <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
