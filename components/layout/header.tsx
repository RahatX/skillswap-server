"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import type { UserRole } from "@/lib/types";
import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/avatar";
import { NotificationCenter } from "@/components/layout/notification-center";

const links = [
  { href: "/", label: "Home" },
  { href: "/tasks", label: "Browse tasks" },
  { href: "/freelancers", label: "Browse Freelancers" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const role = ((session?.user as { role?: UserRole } | undefined)?.role ??
    "client") as UserRole;

  function toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("skillswap-theme", next);
  }

  async function handleLogout() {
    await Promise.allSettled([
      authClient.signOut(),
      fetch("/api/session/token", { method: "DELETE" }),
    ]);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Logo />
        <nav
          className={`main-nav ${menuOpen ? "mobile-open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`nav-link ${
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href))
                  ? "active"
                  : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
          {session ? (
            <>
              <Link
                className="nav-link"
                href={`/dashboard/${role}`}
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                className="nav-link"
                href="/profile"
                onClick={() => setMenuOpen(false)}
              >
                Profile
              </Link>
              <button
                className="nav-link mobile-logout-link"
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  await handleLogout();
                }}
              >
                <LogOut size={17} /> Logout
              </button>
            </>
          ) : (
            <Link
              className="nav-link"
              href="/login"
              onClick={() => setMenuOpen(false)}
            >
              Log in
            </Link>
          )}
        </nav>
        <div className="nav-actions">
          <NotificationCenter enabled={!isPending && Boolean(session)} />
          <button
            className="icon-btn"
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            <Moon className="theme-icon-light" size={18} />
            <Sun className="theme-icon-dark" size={18} />
          </button>
          {!isPending && session ? (
            <details className="user-menu desktop-auth">
              <summary>
                <Avatar
                  name={session.user.name}
                  image={session.user.image}
                />
                <ChevronDown size={15} />
              </summary>
              <div className="user-menu-popover">
                <strong>{session.user.name}</strong>
                <small>{session.user.email}</small>
                <Link href={`/dashboard/${role}`}>
                  <LayoutDashboard size={17} /> Dashboard
                </Link>
                <Link href="/profile">
                  <UserRound size={17} /> Profile
                </Link>
                <button type="button" onClick={handleLogout}>
                  <LogOut size={17} /> Log out
                </button>
              </div>
            </details>
          ) : !isPending ? (
            <Link href="/register" className="btn btn-primary desktop-auth">
              Join SkillSwap
            </Link>
          ) : null}
          <button
            className="icon-btn mobile-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
