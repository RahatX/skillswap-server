import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div>
        <span className="empty-state-icon">
          <Icon size={27} />
        </span>
        <h3>{title}</h3>
        <p className="muted">{text}</p>
        {action}
      </div>
    </div>
  );
}
