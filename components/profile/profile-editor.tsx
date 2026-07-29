"use client";

import { FormEvent, useEffect, useState } from "react";
import { BadgeCheck, Save, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { ApiResponse, AppUser } from "@/lib/types";
import { profileSchema } from "@/lib/validation";

export function ProfileEditor() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [form, setForm] = useState({
    name: "",
    image: "",
    skills: "",
    bio: "",
    hourlyRate: "0",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<AppUser>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load profile." : body.error);
        }
        setUser(body.data);
        setForm({
          name: body.data.name,
          image: body.data.image ?? "",
          skills: body.data.skills.join(", "),
          bio: body.data.bio,
          hourlyRate: String(body.data.hourlyRate),
        });
      })
      .catch((reason) =>
        setMessage(reason instanceof Error ? reason.message : "Unable to load profile."),
      );
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = {
      name: form.name,
      image: form.image,
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      bio: form.bio,
      hourlyRate: Number(form.hourlyRate),
    };
    const parsed = profileSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    setErrors({});
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const body = (await response.json()) as ApiResponse<AppUser>;
    if (!response.ok || !body.success) {
      setMessage(body.success ? "Could not update profile." : body.error);
    } else {
      setUser(body.data);
      setMessage(body.message ?? "Profile updated.");
    }
    setSaving(false);
  }

  if (!user) {
    return (
      <div className="loading-state">
        {message ? <div className="alert alert-error">{message}</div> : <div className="spinner" />}
      </div>
    );
  }

  return (
    <section className="section-sm">
      <div className="container profile-edit-grid">
        <aside className="card profile-preview">
          <Avatar name={form.name || user.name} image={form.image} size="xl" />
          <h2>
            {form.name || user.name}{" "}
            {user.isVerified ? (
              <BadgeCheck size={19} style={{ display: "inline", color: "var(--blue)" }} />
            ) : null}
          </h2>
          <span className="pill">{user.role}</span>
          <p>{form.bio || "Tell clients and collaborators how you work best."}</p>
          <div className="skill-list">
            {form.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
              .slice(0, 8)
              .map((skill) => (
                <span className="skill-tag" key={skill}>
                  {skill}
                </span>
              ))}
          </div>
        </aside>
        <div>
          <div className="dashboard-header">
            <div>
              <span className="eyebrow">Public identity</span>
              <h1>Edit profile</h1>
              <p>
                Keep your public details specific, credible, and easy to scan.
              </p>
            </div>
          </div>
          <form className="card form-card form-grid" onSubmit={save}>
            {message ? (
              <div
                className={`alert ${/updated/i.test(message) ? "alert-success" : "alert-error"} field-full`}
              >
                {message}
              </div>
            ) : null}
            <div className="field">
              <label htmlFor="profile-name">Name</label>
              <input
                id="profile-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              {errors.name ? <span className="field-error">{errors.name}</span> : null}
            </div>
            <div className="field">
              <label htmlFor="profile-rate">Hourly rate (USD)</label>
              <input
                id="profile-rate"
                type="number"
                min="0"
                value={form.hourlyRate}
                onChange={(event) =>
                  setForm({ ...form, hourlyRate: event.target.value })
                }
              />
              {errors.hourlyRate ? (
                <span className="field-error">{errors.hourlyRate}</span>
              ) : null}
            </div>
            <div className="field field-full">
              <label htmlFor="profile-image">Profile photo link</label>
              <input
                id="profile-image"
                type="url"
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                placeholder="https://…"
              />
              {errors.image ? <span className="field-error">{errors.image}</span> : null}
            </div>
            <div className="field field-full">
              <label htmlFor="profile-skills">Skills</label>
              <input
                id="profile-skills"
                value={form.skills}
                onChange={(event) => setForm({ ...form, skills: event.target.value })}
                placeholder="React, Figma, Copywriting"
              />
              <span className="field-hint">Separate skill tags with commas.</span>
              {errors.skills ? <span className="field-error">{errors.skills}</span> : null}
            </div>
            <div className="field field-full">
              <label htmlFor="profile-bio">Bio</label>
              <textarea
                id="profile-bio"
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Describe your specialty, approach, and the outcomes you create…"
              />
              {errors.bio ? <span className="field-error">{errors.bio}</span> : null}
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? <UserRound size={17} /> : <Save size={17} />}
              {saving ? "Saving…" : "Save profile"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
