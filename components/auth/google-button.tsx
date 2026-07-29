"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function GoogleButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signInWithGoogle() {
    setLoading(true);
    setError("");
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth/complete",
      errorCallbackURL: "/login?oauth=error",
    });
    if (result?.error) {
      setError(
        result.error.message ??
          "Google sign-in is not configured for this environment.",
      );
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="btn btn-light btn-block google-button"
        type="button"
        onClick={signInWithGoogle}
        disabled={loading}
      >
        <span aria-hidden="true">G</span>
        {loading ? "Connecting…" : "Continue with Google"}
      </button>
      {error ? <div className="field-error">{error}</div> : null}
    </>
  );
}
