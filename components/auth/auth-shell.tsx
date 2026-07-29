import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export function AuthShell({
  title,
  subtitle,
  alternateText,
  alternateHref,
  alternateLabel,
  children,
}: {
  title: string;
  subtitle: string;
  alternateText: string;
  alternateHref: string;
  alternateLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="auth-page">
      <div className="auth-wrap">
        <aside className="auth-story">
          <Logo light />
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> Work with momentum
            </span>
            <h2>One thoughtful task can change the shape of your week.</h2>
            <ul>
              <li>
                <CheckCircle2 size={18} /> Focused briefs and clear budgets
              </li>
              <li>
                <CheckCircle2 size={18} /> Secure, verified payment flow
              </li>
              <li>
                <CheckCircle2 size={18} /> Role-specific tools that stay simple
              </li>
            </ul>
          </div>
          <small>SkillSwap · Small tasks, serious talent.</small>
        </aside>
        <div className="auth-form-side">
          <div className="auth-form-wrap">
            <div className="auth-heading">
              <span className="eyebrow">Welcome to SkillSwap</span>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {children}
            <p className="auth-alternate">
              {alternateText}{" "}
              <Link href={alternateHref}>{alternateLabel}</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
