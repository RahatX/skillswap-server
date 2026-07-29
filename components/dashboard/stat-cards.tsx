import { formatCurrency } from "@/lib/format";

type Stat = {
  label: string;
  value: number;
  currency?: boolean;
  tone: "blue" | "gold" | "green" | "violet";
};

const colors = {
  blue: "var(--blue)",
  gold: "var(--gold)",
  green: "var(--success)",
  violet: "var(--violet)",
};

export function StatCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="stat-grid">
      {stats.map((stat) => (
        <div
          className="card stat-card"
          key={stat.label}
          style={{ "--stat-color": colors[stat.tone] } as React.CSSProperties}
        >
          <span className="stat-label">{stat.label}</span>
          <strong className="stat-value">
            {stat.currency ? formatCurrency(stat.value) : stat.value}
          </strong>
        </div>
      ))}
    </div>
  );
}
