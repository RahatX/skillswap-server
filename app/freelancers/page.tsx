"use client";

import { Search, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { FreelancerCard } from "@/components/cards/freelancer-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import type { ApiResponse, AppUser, Paginated } from "@/lib/types";

export default function FreelancersPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<AppUser> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      setDebouncedSearch(search);
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({
      search: debouncedSearch,
      page: String(page),
      limit: "8",
    });
    fetch(`/api/freelancers?${query}`, { signal: controller.signal })
      .then(async (response) => {
        const body = (await response.json()) as ApiResponse<Paginated<AppUser>>;
        if (!response.ok || !body.success) {
          throw new Error(body.success ? "Unable to load freelancers." : body.error);
        }
        setResult(body.data);
        setError("");
      })
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Unable to load freelancers.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [debouncedSearch, page]);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div>
            <span className="eyebrow">People with range</span>
            <h1>Meet talent that gets to the point.</h1>
            <p>
              Explore verified skills, finished-job history, and honest client
              feedback before you choose who joins your next task.
            </p>
          </div>
          <div className="result-count">
            {result?.total ?? 0} freelancer{result?.total === 1 ? "" : "s"} ready
          </div>
        </div>
      </section>
      <section className="section-sm">
        <div className="container">
          <div className="filter-bar freelancer-filter">
            <div className="search-wrap">
              <Search size={18} />
              <input
                className="filter-input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, skill, or specialty…"
                aria-label="Search freelancers"
              />
            </div>
            <button
              className="btn btn-light"
              onClick={() => setSearch("")}
              type="button"
            >
              Clear search
            </button>
          </div>
          {error ? <div className="alert alert-error">{error}</div> : null}
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
            </div>
          ) : result?.items.length ? (
            <>
              <div className="freelancer-grid">
                {result.items.map((freelancer) => (
                  <FreelancerCard key={freelancer.id} freelancer={freelancer} />
                ))}
              </div>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                onChange={(nextPage) => {
                  setLoading(true);
                  setPage(nextPage);
                }}
              />
            </>
          ) : !error ? (
            <EmptyState
              icon={UsersRound}
              title="No freelancers found"
              text="Try another name or use a broader skill phrase."
            />
          ) : null}
        </div>
      </section>
    </>
  );
}
