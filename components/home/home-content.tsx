"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  CreditCard,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CATEGORY_META, PLATFORM_STEPS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { ApiResponse, AppUser, Review, Task } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { TaskCard } from "@/components/cards/task-card";
import { FreelancerCard } from "@/components/cards/freelancer-card";
import { EmptyState } from "@/components/ui/empty-state";

type HomeData = {
  tasks: Task[];
  freelancers: AppUser[];
  stats: { users: number; tasks: number; payouts: number };
  testimonials: Review[];
};

export function HomeContent() {
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/home", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<HomeData>;
        if (!response.ok || !body.success) {
          throw new Error(
            body.success ? "Could not load marketplace data." : body.error,
          );
        }
        if (active) setData(body.data);
      })
      .catch((reason: Error) => active && setError(reason.message));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="home-hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy animate__animated animate__fadeInUp">
              <span className="eyebrow">Focused work, matched well</span>
              <h1>
                Get your tasks done by <em>skilled</em> freelancers
              </h1>
              <p>
                Post one clear task, receive thoughtful proposals, and hire the
                right specialist through secure checkout. No bloated contracts.
                No endless browsing.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/dashboard/client/post-task">
                  Post a task <ArrowRight size={17} />
                </Link>
                <Link className="btn btn-light" href="/tasks">
                  Browse open tasks
                </Link>
              </div>
              <div className="hero-note">
                <div className="hero-note-avatars" aria-hidden="true">
                  <Avatar
                    name="Maya Chen"
                    image="https://i.pravatar.cc/100?img=47"
                  />
                  <Avatar
                    name="Noah Williams"
                    image="https://i.pravatar.cc/100?img=15"
                  />
                  <Avatar
                    name="Priya Kapoor"
                    image="https://i.pravatar.cc/100?img=32"
                  />
                </div>
                <span>
                  Designers, developers, writers, and marketers ready now.
                </span>
              </div>
            </div>
            <div className="hero-art animate__animated animate__fadeIn">
              <div className="hero-art-panel">
                <div className="hero-art-orbit" />
                <div className="hero-art-center">S</div>
              </div>
              <div className="hero-art-card card-a">
                <small>New proposal</small>
                <strong>Brand identity · $240</strong>
              </div>
              <div className="hero-art-card card-b">
                <small>Project delivered</small>
                <strong>Right on schedule ✓</strong>
              </div>
              <div className="hero-art-card card-c">
                <small>Average reply</small>
                <strong>Under 4 hours</strong>
              </div>
            </div>
          </div>
          <div className="trust-strip">
            <div className="trust-item">
              <ShieldCheck size={17} /> Role-protected workspaces
            </div>
            <div className="trust-item">
              <CreditCard size={17} /> Secure Stripe Checkout
            </div>
            <div className="trust-item">
              <Clock3 size={17} /> Built for quick projects
            </div>
            <div className="trust-item">
              <BadgeCheck size={17} /> Reviewed freelancer profiles
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Fresh opportunities</span>
              <h2>Latest tasks worth opening</h2>
            </div>
            <Link className="text-link" href="/tasks">
              View all tasks <ArrowRight size={16} />
            </Link>
          </div>
          {error ? (
            <EmptyState
              icon={Sparkles}
              title="Marketplace data is taking a breather"
              text={error}
            />
          ) : data ? (
            data.tasks.length ? (
              <div className="task-grid">
                {data.tasks.map((task) => (
                  <TaskCard task={task} key={task.id} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title="The next task starts here"
                text="No open tasks yet. Be the first client to post a focused brief."
                action={
                  <Link className="btn btn-primary" href="/dashboard/client/post-task">
                    Post a task
                  </Link>
                }
              />
            )
          ) : (
            <div className="loading-state">
              <div className="spinner" />
            </div>
          )}
        </div>
      </section>

      <section className="section steps-section">
        <div className="container">
          <span className="eyebrow">A shorter path to done</span>
          <div className="section-heading" style={{ marginBottom: 0 }}>
            <h2>One brief. Three simple moves.</h2>
            <p
              style={{
                color: "color-mix(in srgb, var(--paper) 62%, transparent)",
              }}
            >
              SkillSwap removes the heavy process around small jobs so both
              sides can focus on the quality of the work.
            </p>
          </div>
          <div className="steps-grid">
            {PLATFORM_STEPS.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Strong track records</span>
              <h2>Talent clients come back to</h2>
            </div>
            <Link className="text-link" href="/freelancers">
              Meet more specialists <ArrowRight size={16} />
            </Link>
          </div>
          {!data && !error ? (
            <div className="loading-state">
              <div className="spinner" />
            </div>
          ) : data?.freelancers.length ? (
            <div
              className="freelancer-grid"
              style={{
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              }}
            >
              {data.freelancers.map((freelancer) => (
                <FreelancerCard freelancer={freelancer} key={freelancer.id} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BadgeCheck}
              title="Freelancer profiles are being prepared"
              text={
                error ??
                "Public freelancer profiles will appear after specialists join."
              }
            />
          )}
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Explore by craft</span>
              <h2>Start with the kind of help you need</h2>
            </div>
          </div>
          <div className="category-grid">
            {CATEGORY_META.map(({ name, icon: Icon, description }) => (
              <Link
                className="card category-card"
                href={`/tasks?category=${name}`}
                key={name}
              >
                <span className="category-icon">
                  <Icon size={22} />
                </span>
                <h3>{name}</h3>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stats-band">
            <div className="stat-band-item">
              <strong>{data?.stats.tasks ?? 0}+</strong>
              <span>Tasks posted</span>
            </div>
            <div className="stat-band-item">
              <strong>{data?.stats.users ?? 0}+</strong>
              <span>People collaborating</span>
            </div>
            <div className="stat-band-item">
              <strong>{formatCurrency(data?.stats.payouts ?? 0, true)}</strong>
              <span>Paid through the platform</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="cta-panel">
            <div>
              <h2>That small task? Get it moving today.</h2>
              <p>
                Write the brief in minutes and hear from specialists who can help.
              </p>
            </div>
            <Link href="/register" className="btn btn-primary">
              Create your account <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
