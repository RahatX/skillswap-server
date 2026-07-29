import Link from "next/link";
import { ArrowUpRight, BadgeCheck, BriefcaseBusiness, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { formatCurrency } from "@/lib/format";
import type { AppUser } from "@/lib/types";

export function FreelancerCard({ freelancer }: { freelancer: AppUser }) {
  return (
    <Link href={`/freelancers/${freelancer.id}`} className="card freelancer-card">
      <div className="card-row">
        <Avatar name={freelancer.name} image={freelancer.image} size="lg" />
        <ArrowUpRight size={20} />
      </div>
      <h3>
        {freelancer.name}{" "}
        {freelancer.isVerified ? (
          <BadgeCheck
            size={18}
            aria-label="Verified freelancer"
            style={{ display: "inline", color: "var(--blue)" }}
          />
        ) : null}
      </h3>
      <div className="freelancer-meta">
        <span className="rating">
          <Star size={15} />
          {(freelancer.averageRating ?? 0).toFixed(1)}
        </span>
        <span>·</span>
        <span>
          <BriefcaseBusiness size={14} style={{ display: "inline" }} />{" "}
          {freelancer.completedJobs ?? 0} completed
        </span>
      </div>
      <div className="skill-list">
        {freelancer.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
        {!freelancer.skills.length ? (
          <span className="skill-tag">New talent</span>
        ) : null}
      </div>
      <div className="task-card-footer">
        <span className="muted">From</span>
        <strong>{formatCurrency(freelancer.hourlyRate || 0)}/hr</strong>
      </div>
    </Link>
  );
}
