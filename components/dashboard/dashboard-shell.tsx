"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BadgeDollarSign,
  Bookmark,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ClipboardList,
  CreditCard,
  FilePlus2,
  FolderCheck,
  Menu,
  MessageSquareText,
  ShieldCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import type { AppUser } from "@/lib/types";
import { DASHBOARD_DESCRIPTIONS } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";

const navigation = {
  client: [
    { href: "/dashboard/client", label: "Overview", icon: ChartNoAxesCombined },
    { href: "/dashboard/client/post-task", label: "Post a task", icon: FilePlus2 },
    { href: "/dashboard/client/tasks", label: "My tasks", icon: ClipboardList },
    { href: "/dashboard/client/proposals", label: "Proposals", icon: MessageSquareText },
  ],
  freelancer: [
    { href: "/dashboard/freelancer", label: "Overview", icon: ChartNoAxesCombined },
    { href: "/tasks", label: "Browse tasks", icon: BriefcaseBusiness },
    { href: "/dashboard/freelancer/bookmarks", label: "Saved tasks", icon: Bookmark },
    { href: "/dashboard/freelancer/proposals", label: "My proposals", icon: MessageSquareText },
    { href: "/dashboard/freelancer/projects", label: "Active projects", icon: FolderCheck },
    { href: "/dashboard/freelancer/earnings", label: "Earnings", icon: BadgeDollarSign },
    { href: "/profile", label: "Edit profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: ChartNoAxesCombined },
    { href: "/dashboard/admin/users", label: "Manage users", icon: UsersRound },
    { href: "/dashboard/admin/tasks", label: "Manage tasks", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export function DashboardShell({
  user,
  children,
}: {
  user: AppUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      {open ? (
        <button
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            zIndex: 70,
            inset: 0,
            border: 0,
            background: "rgba(10,15,12,.46)",
          }}
        />
      ) : null}
      <aside className={`dashboard-sidebar ${open ? "open" : ""}`}>
        <div className="dashboard-profile">
          <Avatar name={user.name} image={user.image} />
          <div>
            <strong>{user.name}</strong>
            <small>{user.role} workspace</small>
          </div>
          <button
            className="icon-btn mobile-sidebar-toggle"
            onClick={() => setOpen(false)}
            style={{ marginLeft: "auto" }}
            aria-label="Close sidebar"
          >
            <X size={17} />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label={`${user.role} dashboard`}>
          {navigation[user.role].map(({ href, label, icon: Icon }) => {
            const exactOverview =
              href === `/dashboard/${user.role}` && pathname === href;
            const nested = href !== `/dashboard/${user.role}` && pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`sidebar-link ${exactOverview || nested ? "active" : ""}`}
              >
                <Icon size={18} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <ShieldCheck size={16} />
          <span>Secure role workspace</span>
        </div>
      </aside>
      <div className="dashboard-content">
        <button
          className="icon-btn mobile-sidebar-toggle"
          onClick={() => setOpen(true)}
          aria-label="Open dashboard navigation"
          style={{ marginBottom: 18 }}
        >
          <Menu size={19} />
        </button>
        <div className="dashboard-header">
          <div>
            <span className="eyebrow">{user.role} dashboard</span>
            <h1>Good to see you, {user.name.split(" ")[0]}.</h1>
            <p>{DASHBOARD_DESCRIPTIONS[user.role]}</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
