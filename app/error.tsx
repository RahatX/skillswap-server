"use client";

import Link from "next/link";
import { CircleAlert, RotateCcw } from "lucide-react";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[SkillSwap page error]", error);
  }, [error]);

  return (
    <section className="section">
      <div className="container">
        <div className="empty-state">
          <div>
            <CircleAlert className="empty-state-icon" />
            <span className="eyebrow">Something went wrong</span>
            <h1>This page hit an unexpected snag.</h1>
            <p className="muted">
              Your data is safe. Try the request again or return to the home
              page.
            </p>
            <div className="hero-actions" style={{ justifyContent: "center" }}>
              <button className="btn btn-primary" type="button" onClick={reset}>
                <RotateCcw size={16} /> Try again
              </button>
              <Link className="btn btn-light" href="/">
                Go home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
