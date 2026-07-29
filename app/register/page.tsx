"use client";

import { FormEvent, useState } from "react";
import {
  BriefcaseBusiness,
  Eye,
  EyeOff,
  ImageIcon,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { authClient } from "@/lib/auth-client";
import { registerSchema } from "@/lib/validation";
import type { ApiResponse, AppUser } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    image: "",
    password: "",
    role: "client" as "client" | "freelancer",
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = registerSchema.safeParse(form);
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
      const result = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        image: parsed.data.image || undefined,
        role: parsed.data.role,
      });
      if (result.error) throw new Error(result.error.message);

      const tokenResponse = await fetch("/api/session/token", { method: "POST" });
      const tokenBody = (await tokenResponse.json()) as ApiResponse<{
        user: AppUser;
        redirectTo: string;
      }>;
      if (!tokenResponse.ok || !tokenBody.success) {
        throw new Error(
          tokenBody.success ? "Could not start session." : tokenBody.error,
        );
      }
      router.push(
        tokenBody.data.user.role === "client" ? "/" : tokenBody.data.redirectTo,
      );
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not create your account.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your place here."
      subtitle="Join as a client or build your public freelancer profile."
      alternateText="Already have an account?"
      alternateHref="/login"
      alternateLabel="Log in"
    >
      <GoogleButton />
      <p className="google-role-note">
        Google accounts are created as Client accounts.
      </p>
      <div className="auth-divider">
        <span>or register with email</span>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : null}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="role-picker">
          <button
            type="button"
            className={form.role === "client" ? "active" : ""}
            onClick={() => setForm({ ...form, role: "client" })}
          >
            <BriefcaseBusiness size={20} />
            <span>
              <strong>I’m a client</strong>
              <small>I need focused work done</small>
            </span>
          </button>
          <button
            type="button"
            className={form.role === "freelancer" ? "active" : ""}
            onClick={() => setForm({ ...form, role: "freelancer" })}
          >
            <UserRound size={20} />
            <span>
              <strong>I’m a freelancer</strong>
              <small>I want to find paid work</small>
            </span>
          </button>
        </div>
        <div className="field">
          <label htmlFor="register-name">Full name</label>
          <div className="auth-input">
            <UserRound size={17} />
            <input
              id="register-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoComplete="name"
              placeholder="Your name"
            />
          </div>
          {fieldErrors.name ? <span className="field-error">{fieldErrors.name}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="register-email">Email</label>
          <div className="auth-input">
            <Mail size={17} />
            <input
              id="register-email"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
          {fieldErrors.email ? <span className="field-error">{fieldErrors.email}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="register-image">Profile image URL (optional)</label>
          <div className="auth-input">
            <ImageIcon size={17} />
            <input
              id="register-image"
              type="url"
              value={form.image}
              onChange={(event) => setForm({ ...form, image: event.target.value })}
              placeholder="https://…"
            />
          </div>
          {fieldErrors.image ? <span className="field-error">{fieldErrors.image}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="register-password">Password</label>
          <div className="auth-input">
            <LockKeyhole size={17} />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              autoComplete="new-password"
              placeholder="Create a strong password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <span className="field-hint">
            6+ characters with uppercase and lowercase letters.
          </span>
          {fieldErrors.password ? (
            <span className="field-error">{fieldErrors.password}</span>
          ) : null}
        </div>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Creating account…" : `Join as ${form.role}`}
        </button>
      </form>
    </AuthShell>
  );
}
