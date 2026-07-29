"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Quote,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiResponse, AppUser, Review } from "@/lib/types";

type ProfileData = {
  freelancer: AppUser;
  reviews: Review[];
  recentWork: Array<{
    id: string;
    title: string;
    category: string;
    completedAt: string;
  }>;
};

export function FreelancerProfile({ freelancerId }: { freelancerId: string }) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/freelancers/${freelancerId}`)
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<ProfileData>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load profile." : body.error);
        }
        setData(body.data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Unable to load profile."),
      );
  }, [freelancerId]);

  if (!data && !error) {
    return (
      <div className="loading-state">
        <div className="spinner" />
      </div>
    );
  }
  if (!data) {
    return (
      <section className="section">
        <div className="container empty-state">
          <div>
            <h1>Profile unavailable</h1>
            <p className="muted">{error}</p>
            <Link href="/freelancers" className="btn btn-primary">
              Browse freelancers
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { freelancer, reviews, recentWork } = data;
  return (
    <section className="section-sm">
      <div className="container">
        <Link href="/freelancers" className="text-link details-back">
          <ArrowLeft size={17} /> Back to talent
        </Link>
        <div className="profile-hero card">
          <div className="profile-identity">
            <Avatar name={freelancer.name} image={freelancer.image} size="xl" />
            <div>
              <span className="eyebrow">Independent specialist</span>
              <h1>
                {freelancer.name}{" "}
                {freelancer.isVerified ? (
                  <BadgeCheck
                    size={28}
                    style={{ display: "inline", color: "var(--blue)" }}
                  />
                ) : null}
              </h1>
              <div className="details-meta">
                <span className="rating">
                  <Star size={16} />
                  {(freelancer.averageRating ?? 0).toFixed(1)}
                </span>
                <span>
                  <BriefcaseBusiness size={16} /> {freelancer.completedJobs ?? 0}{" "}
                  jobs completed
                </span>
                <span>
                  <Clock3 size={16} /> {formatCurrency(freelancer.hourlyRate)}/hr
                </span>
              </div>
            </div>
          </div>
          <Link href="/dashboard/client/post-task" className="btn btn-primary">
            Post a task
          </Link>
        </div>

        <div className="profile-content-grid">
          <div>
            <article className="card profile-panel">
              <span className="eyebrow">About</span>
              <h2>Careful work, clear communication.</h2>
              <p>{freelancer.bio || "This freelancer is shaping their story."}</p>
              <div className="skill-list">
                {freelancer.skills.map((skill) => (
                  <span className="skill-tag" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </article>

            <article className="card profile-panel">
              <span className="eyebrow">Recent work</span>
              <h2>Finished on SkillSwap</h2>
              {recentWork.length ? (
                <div className="work-list">
                  {recentWork.map((work) => (
                    <div key={work.id}>
                      <CheckCircle2 size={20} />
                      <div>
                        <strong>{work.title}</strong>
                        <small>
                          {work.category} · {formatDate(work.completedAt)}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="muted">No public completed work yet.</p>
              )}
            </article>
          </div>

          <aside className="card profile-panel reviews-panel">
            <span className="eyebrow">Client notes</span>
            <h2>{reviews.length} review{reviews.length === 1 ? "" : "s"}</h2>
            {reviews.length ? (
              <div className="review-list">
                {reviews.map((review) => (
                  <blockquote key={review.id}>
                    <Quote size={19} />
                    <p>{review.comment}</p>
                    <footer>
                      <span className="rating">
                        <Star size={14} />
                        {review.rating}.0
                      </span>
                      <small>{formatDate(review.createdAt)}</small>
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="muted">The first client review will appear here.</p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
