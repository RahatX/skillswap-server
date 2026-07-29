"use client";

import { FormEvent, Suspense, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validation";
import type { ApiResponse, AppUser } from "@/lib/types";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("oauth") === "error"
      ? "Google sign-in could not be completed. Please try again."
      : "",
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ email: "", password: "" });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const result = await authClient.signIn.email(parsed.data);
      if (result.error) throw new Error(result.error.message);

      const tokenResponse = await fetch("/api/session/token", { method: "POST" });
      const tokenBody = (await tokenResponse.json()) as ApiResponse<{
        user: AppUser;
        redirectTo: string;
      }>;
      if (!tokenResponse.ok || !tokenBody.success) {
        await authClient.signOut();
        throw new Error(
          tokenBody.success ? "Could not start session." : tokenBody.error,
        );
      }
      const destination =
        tokenBody.data.user.role === "client" ? "/" : tokenBody.data.redirectTo;
      router.push(destination);
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Email or password is incorrect.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Log in to keep your tasks, proposals, and payments moving."
      alternateText="New to SkillSwap?"
      alternateHref="/register"
      alternateLabel="Create an account"
    >
      <GoogleButton />
      <div className="auth-divider">
        <span>or use email</span>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <div className="auth-input">
            <Mail size={17} />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
            />
          </div>
          {fieldErrors.email ? (
            <span className="field-error">{fieldErrors.email}</span>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input">
            <LockKeyhole size={17} />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              placeholder="Enter your password"
              aria-invalid={Boolean(fieldErrors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password ? (
            <span className="field-error">{fieldErrors.password}</span>
          ) : null}
        </div>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="loading-state"><div className="spinner" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
