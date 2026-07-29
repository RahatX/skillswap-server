"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { ApiResponse, AppUser } from "@/lib/types";

export default function AuthCompletePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Finishing your secure sign-in…");

  useEffect(() => {
    fetch("/api/session/token", { method: "POST" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<{
          user: AppUser;
          redirectTo: string;
        }>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Could not start session." : body.error);
        }
        router.replace(
          body.data.user.role === "client" ? "/" : body.data.redirectTo,
        );
        router.refresh();
      })
      .catch(async (reason) => {
        await authClient.signOut();
        setMessage(
          reason instanceof Error ? reason.message : "Sign-in could not be completed.",
        );
        window.setTimeout(() => router.replace("/login"), 1800);
      });
  }, [router]);

  return (
    <div className="loading-state">
      <div style={{ textAlign: "center" }}>
        <div className="spinner" style={{ margin: "0 auto 18px" }} />
        <p className="muted">{message}</p>
      </div>
    </div>
  );
}
