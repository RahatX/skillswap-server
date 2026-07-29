import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className="brand-logo"
      aria-label="SkillSwap home"
      style={light ? { color: "var(--paper)" } : undefined}
    >
      <span className="brand-logo-mark" aria-hidden="true">
        <ArrowUpRight size={20} strokeWidth={2.7} />
      </span>
      <span>SkillSwap</span>
    </Link>
  );
}
