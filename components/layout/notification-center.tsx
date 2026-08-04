"use client";

import Link from "next/link";
import { Bell, CheckCheck, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatRelativeDate } from "@/lib/format";
import type { ApiResponse, Notification } from "@/lib/types";

type NotificationData = { items: Notification[]; unreadCount: number };

export function NotificationCenter({ enabled }: { enabled: boolean }) {
  const [data, setData] = useState<NotificationData>({ items: [], unreadCount: 0 });
  const [toast, setToast] = useState<Notification | null>(null);
  const initialized = useRef(false);
  const knownIds = useRef(new Set<string>());

  const load = useCallback(async () => {
    if (!enabled) return;
    try {
      const response = await fetch("/api/notifications?limit=20", {
        cache: "no-store",
      });
      const body = (await response.json()) as ApiResponse<NotificationData>;
      if (!response.ok || !body.success) return;

      if (initialized.current) {
        const newest = body.data.items.find(
          (item) => !item.readAt && !knownIds.current.has(item.id),
        );
        if (newest) setToast(newest);
      }
      knownIds.current = new Set(body.data.items.map((item) => item.id));
      initialized.current = true;
      setData(body.data);
    } catch {
      // Notifications should never interrupt the primary marketplace workflow.
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      initialized.current = false;
      knownIds.current.clear();
      return;
    }
    const initialTimer = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 8_000);
    const handleFocus = () => void load();
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
    };
  }, [enabled, load]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6_000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function markRead(id?: string) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    const body = (await response.json()) as ApiResponse<{ unreadCount: number }>;
    if (!response.ok || !body.success) return;
    setData((current) => ({
      unreadCount: body.data.unreadCount,
      items: current.items.map((item) =>
        !id || item.id === id
          ? { ...item, readAt: item.readAt ?? new Date().toISOString() }
          : item,
      ),
    }));
  }

  if (!enabled) return null;

  return (
    <>
      <details className="notification-center">
        <summary className="icon-btn" aria-label="Open notifications">
          <Bell size={18} />
          {data.unreadCount ? (
            <span className="notification-badge">
              {data.unreadCount > 9 ? "9+" : data.unreadCount}
            </span>
          ) : null}
        </summary>
        <div className="notification-popover">
          <div className="notification-heading">
            <div>
              <strong>Notifications</strong>
              <small>{data.unreadCount} unread</small>
            </div>
            {data.unreadCount ? (
              <button type="button" onClick={() => void markRead()}>
                <CheckCheck size={15} /> Mark all read
              </button>
            ) : null}
          </div>
          <div className="notification-list">
            {data.items.length ? (
              data.items.map((item) => (
                <Link
                  href={item.href}
                  key={item.id}
                  className={item.readAt ? "" : "unread"}
                  onClick={() => void markRead(item.id)}
                >
                  <span className="notification-dot" />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.message}</small>
                    <time>{formatRelativeDate(item.createdAt)}</time>
                  </span>
                </Link>
              ))
            ) : (
              <p className="muted">No updates yet. New activity will appear here.</p>
            )}
          </div>
        </div>
      </details>
      {toast ? (
        <div className="notification-toast" role="status">
          <Bell size={18} />
          <span>
            <strong>{toast.title}</strong>
            <small>{toast.message}</small>
          </span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      ) : null}
    </>
  );
}
