"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "@/lib/auth";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

const DIFFICULTY_STYLES = {
  Easy: {
    badge: "border-success/40 bg-success/15 text-success",
    cardBorder: "border-b-success",
    activeFilter: "border-success bg-success/20 text-success",
  },
  Medium: {
    badge: "border-secondary/40 bg-secondary/15 text-secondary",
    cardBorder: "border-b-secondary",
    activeFilter: "border-secondary bg-secondary/20 text-secondary",
  },
  Hard: {
    badge: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
    cardBorder: "border-b-[#FB7185]",
    activeFilter: "border-[#FB7185] bg-[#FB7185]/20 text-[#FB7185]",
  },
};

export default function PracticePage() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [savingSlug, setSavingSlug] = useState("");

  const loadProblems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/problems");
      setProblems(Array.isArray(data.problems) ? data.problems : []);

      const token = getToken();
      if (token) {
        const savedData = await apiRequest("/api/problems/saved", { token }).catch(() => null);
        if (savedData && Array.isArray(savedData.problems)) {
          setSavedSlugs(savedData.problems.map((item) => item.slug));
        }
      }
    } catch (err) {
      setError(err.message || "Could not load problems. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleToggleSave(slug) {
    const token = getToken();
    if (!token) return;

    const isSaved = savedSlugs.includes(slug);
    setSavingSlug(slug);
    try {
      await apiRequest(`/api/problems/${encodeURIComponent(slug)}/save`, {
        method: isSaved ? "DELETE" : "POST",
        token,
      });
      setSavedSlugs((prev) =>
        isSaved ? prev.filter((item) => item !== slug) : [...prev, slug]
      );
    } catch {
      // Ignore transient save errors
    } finally {
      setSavingSlug("");
    }
  }

  useEffect(() => {
    loadProblems();
  }, [loadProblems]);

  // Topic list comes from the problems that really exist in the database.
  const topics = useMemo(
    () => [
      "All",
      ...new Set(problems.map((problem) => problem.topic).filter(Boolean)),
    ],
    [problems]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProblems = problems.filter((problem) => {
    const title = problem.title || "";
    const description = problem.description || "";
    const topic = problem.topic || "";

    const matchesDifficulty =
      selectedDifficulty === "All" || problem.difficulty === selectedDifficulty;

    const matchesTopic =
      selectedTopic === "All" || topic === selectedTopic;

    const matchesSearch =
      normalizedQuery === "" ||
      title.toLowerCase().includes(normalizedQuery) ||
      description.toLowerCase().includes(normalizedQuery) ||
      topic.toLowerCase().includes(normalizedQuery);

    const matchesSaved = !savedOnly || savedSlugs.includes(problem.slug);

    return matchesDifficulty && matchesTopic && matchesSearch && matchesSaved;
  });

  const hasActiveFilters =
    normalizedQuery !== "" ||
    selectedDifficulty !== "All" ||
    selectedTopic !== "All" ||
    savedOnly;

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedDifficulty("All");
    setSelectedTopic("All");
    setSavedOnly(false);
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      {/* 1. Page Heading */}
      <header className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Problem Library
          </p>
          <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Practice
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Choose a coding problem by difficulty or topic and sharpen your
            problem-solving skills in the workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/practice/submit"
            className="rounded-xl border border-secondary/50 bg-secondary/15 px-3.5 py-2 text-xs font-bold text-secondary hover:bg-secondary/25"
          >
            + Submit Question
          </Link>
          <div className="shrink-0 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs text-text-muted">
            Showing{" "}
            <strong className="font-semibold tabular-nums text-foreground">
              {filteredProblems.length}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold tabular-nums text-foreground">
              {problems.length}
            </strong>{" "}
            problems
          </div>
        </div>
      </header>

      {/* 2. Search, Difficulty & Topic Filters */}
      <section
        aria-label="Search and filter problems"
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Bar */}
          <div className="relative w-full lg:max-w-md">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search problems by name, topic, or keyword..."
              aria-label="Search coding problems"
              className="h-10 w-full rounded-xl border border-border bg-surface-secondary pl-10 pr-4 text-sm text-foreground placeholder:text-text-muted/80 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          {/* Difficulty Filters */}
          <div
            role="group"
            aria-label="Filter by difficulty"
            className="flex flex-wrap items-center gap-2"
          >
            {DIFFICULTIES.map((difficulty) => {
              const isActive = selectedDifficulty === difficulty;
              const activeClasses =
                difficulty === "All"
                  ? "border-primary bg-primary/20 text-primary"
                  : DIFFICULTY_STYLES[difficulty].activeFilter;

              return (
                <button
                  key={difficulty}
                  type="button"
                  onClick={() => setSelectedDifficulty(difficulty)}
                  aria-pressed={isActive}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    isActive
                      ? activeClasses
                      : "border-border bg-surface-secondary text-text-muted hover:border-border hover:text-foreground"
                  }`}
                >
                  {difficulty}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Filters */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
          <span className="mr-1 text-xs font-medium text-text-muted">
            Topics:
          </span>
          {topics.map((topic) => {
            const isActive = selectedTopic === topic;

            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                aria-pressed={isActive}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  isActive
                    ? "border-[#8B7CF6] bg-[#8B7CF6]/20 text-foreground"
                    : "border-border bg-background/60 text-text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                {topic}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            aria-pressed={savedOnly}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              savedOnly
                ? "border-primary bg-primary/20 text-primary"
                : "border-border bg-background/60 text-text-muted hover:bg-surface-secondary hover:text-foreground"
            }`}
          >
            Saved ({savedSlugs.length})
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto text-xs font-medium text-primary transition-colors hover:text-[#FF9F56]"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* 3. Problem Cards Grid */}
      {loading ? (
        <section className="flex items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14">
          <p className="text-sm text-text-muted">Loading problems...</p>
        </section>
      ) : error ? (
        <section
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-[#FB7185]/45 bg-surface px-6 py-14 text-center"
        >
          <h2 className="font-brand text-lg font-bold text-foreground">
            Could not load problems
          </h2>
          <p className="mt-1 text-sm text-text-muted">{error}</p>
          <button
            type="button"
            onClick={loadProblems}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
          >
            Try again
          </button>
        </section>
      ) : filteredProblems.length > 0 ? (
        <section
          aria-label="Coding problems"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
        >
          {filteredProblems.map((problem) => {
            const style = DIFFICULTY_STYLES[problem.difficulty];

            return (
              <article
                key={problem.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border border-border border-b-4 bg-surface p-5 transition-colors duration-150 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87] ${style.cardBorder}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {problem.difficulty}
                    </span>
                    {problem.topic && (
                      <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
                        {problem.topic}
                      </span>
                    )}
                  </div>

                  <h2 className="font-brand mt-3 text-lg font-bold tracking-tight text-foreground">
                    {problem.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-[13px]">
                    {problem.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3.5">
                  <div className="text-xs text-text-muted">
                    Reward{" "}
                    <strong className="ml-1 font-semibold tabular-nums text-foreground">
                      +{problem.xpReward} XP
                    </strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(problem.slug)}
                      disabled={savingSlug === problem.slug}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        savedSlugs.includes(problem.slug)
                          ? "border-secondary/60 bg-secondary/15 text-secondary"
                          : "border-border bg-surface-secondary text-text-muted hover:border-secondary/50 hover:text-foreground"
                      }`}
                    >
                      {savedSlugs.includes(problem.slug) ? "Saved" : "Save"}
                    </button>

                    <Link
                      href={`/workspace?problem=${problem.slug}`}
                      className="inline-flex items-center rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
                    >
                      Solve →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : problems.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
          <h2 className="font-brand text-lg font-bold text-foreground">
            No problems yet
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Problems will show here after they are added to the database.
          </p>
        </section>
      ) : (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
          <h2 className="font-brand text-lg font-bold text-foreground">
            No matching problems found
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Try clearing your search query or selecting a different difficulty
            or topic.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
          >
            Reset filters
          </button>
        </section>
      )}
    </main>
  );
}
