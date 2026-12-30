"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LIVE_CONTESTS, findContestIndex } from "@/lib/spectatorData";

const DIFFICULTY_BADGE = {
  Easy: "border-success/40 bg-success/15 text-success",
  Medium: "border-secondary/40 bg-secondary/15 text-secondary",
  Hard: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
};

const RANK_STYLE = {
  1: "bg-secondary/20 text-secondary border border-secondary/40",
  2: "bg-foreground/15 text-foreground border border-foreground/30",
  3: "bg-primary/20 text-primary border border-primary/40",
};

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hours = String(Math.floor(safe / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function EyeBadgeIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function SpectatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contestParam = searchParams.get("contest");

  const initialIdx = findContestIndex(contestParam);
  const contest = LIVE_CONTESTS[initialIdx];

  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [sortBy, setSortBy] = useState("rank"); // "rank" | "score" | "solved"
  const [statusFilter, setStatusFilter] = useState("All"); // "All" | "All Solved" | "Coding"
  const [elapsedTick, setElapsedTick] = useState(0);

  // Subtle ticking clock synced off mount for live countdown display
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const safeProblemIdx = Math.min(activeProblemIdx, contest.problems.length - 1);
  const activeProblem = contest.problems[safeProblemIdx];
  const remainingDisplay = formatCountdown(
    contest.remainingSeconds - elapsedTick
  );

  function handleSelectContest(contestId) {
    setActiveProblemIdx(0);
    setStatusFilter("All");
    setSortBy("rank");
    router.push(`/spectator?contest=${contestId}`);
  }

  // Filter & sort leaderboard rows
  const displayedLeaderboard = contest.leaderboard
    .filter((entry) => {
      if (statusFilter === "All") return true;
      if (statusFilter === "All Solved") return entry.status === "All Solved";
      return entry.status !== "All Solved";
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "solved") return b.solved - a.solved || b.score - a.score;
      return a.rank - b.rank;
    });

  const avgSolves = (contest.totalSolves / contest.participants).toFixed(1);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* Spectator Mode Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/35 bg-success/10 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-success">
          <EyeBadgeIcon className="h-4 w-4 shrink-0" />
          <span>Spectator Mode · Read-Only Live View</span>
        </div>
        <span className="text-text-muted">
          Code submission and workspace participation are disabled in spectator
          view.
        </span>
      </div>

      {/* F. Contest Selector */}
      <section aria-label="Select live contest" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
            Switch Ongoing Contest
          </h2>
          <Link
            href="/contests"
            className="text-xs font-medium text-text-muted transition-colors hover:text-primary"
          >
            ← Back to Contests
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {LIVE_CONTESTS.map((item) => {
            const isSelected = item.id === contest.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectContest(item.id)}
                aria-pressed={isSelected}
                className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/12"
                    : "border-border bg-surface hover:border-[#4B3F87]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    {item.status}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {item.level}
                  </span>
                </div>
                <span className="font-brand text-sm font-bold text-foreground">
                  {item.title}
                </span>
                <span className="text-[11px] text-text-muted">
                  {item.participants} participants · {item.spectators} watching
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* A. Live Contest Overview */}
      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-success/45 bg-success/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                {contest.status}
              </span>
              <span className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
                {contest.level}
              </span>
              <span className="rounded-md border border-[#8B7CF6]/45 bg-[#8B7CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C4BBFF]">
                Viewing as Spectator
              </span>
            </div>

            <h1 className="font-brand mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {contest.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-text-muted">
              {contest.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-muted">
              <span>
                Started:{" "}
                <strong className="font-semibold text-foreground">
                  {contest.startTime}
                </strong>
              </span>
              <span>
                Duration:{" "}
                <strong className="font-semibold text-foreground">
                  {contest.duration}
                </strong>
              </span>
              <span>
                Participants:{" "}
                <strong className="font-semibold tabular-nums text-foreground">
                  {contest.participants}
                </strong>
              </span>
              <span>
                Spectators:{" "}
                <strong className="font-semibold tabular-nums text-success">
                  {contest.spectators}
                </strong>
              </span>
            </div>
          </div>

          {/* Remaining Countdown */}
          <div className="shrink-0 rounded-xl border border-border bg-background/80 px-5 py-3.5 text-center lg:min-w-[190px]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Time Remaining
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-wider text-primary">
              {remainingDisplay}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Grid: Read-Only Problems + Live Leaderboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* B. Contest Problem Statements (Read-Only) */}
        <section
          aria-label="Read-only problem statements"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
                Contest Problems
              </h2>
              <p className="text-xs text-text-muted">
                Read-only statements for spectators
              </p>
            </div>
            <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Read-Only
            </span>
          </div>

          {/* Problem Tabs */}
          <div
            role="tablist"
            aria-label="Switch contest problem"
            className="flex flex-wrap gap-2"
          >
            {contest.problems.map((prob, idx) => {
              const active = safeProblemIdx === idx;
              return (
                <button
                  key={prob.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveProblemIdx(idx)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary text-background"
                      : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                  }`}
                >
                  <span>Problem {prob.code}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-background/20" : "bg-background/70"
                    }`}
                  >
                    {prob.points} pts
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Problem Statement */}
          <article className="space-y-4 rounded-xl border border-border bg-surface-secondary/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                    DIFFICULTY_BADGE[activeProblem.difficulty]
                  }`}
                >
                  {activeProblem.difficulty}
                </span>
                <span className="text-xs font-semibold text-secondary">
                  {activeProblem.points} points
                </span>
              </div>
              <span className="text-xs text-text-muted">
                Solved by{" "}
                <strong className="font-semibold tabular-nums text-success">
                  {activeProblem.solvedCount}
                </strong>
              </span>
            </div>

            <div>
              <h3 className="font-brand text-lg font-bold text-foreground sm:text-xl">
                {activeProblem.code}. {activeProblem.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                {activeProblem.description}
              </p>
            </div>

            {/* Examples */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#B4A9FA]">
                Examples
              </h4>
              {activeProblem.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="space-y-1 rounded-lg border border-border bg-background/80 p-3 font-mono text-xs"
                >
                  <p>
                    <span className="font-semibold text-text-muted">
                      Input:{" "}
                    </span>
                    <span className="text-foreground">{ex.input}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-text-muted">
                      Output:{" "}
                    </span>
                    <span className="text-success">{ex.output}</span>
                  </p>
                  {ex.explanation && (
                    <p className="pt-1 font-sans text-xs text-text-muted">
                      {ex.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#B4A9FA]">
                Constraints
              </h4>
              <ul className="mt-1.5 space-y-1 text-xs text-text-muted">
                {activeProblem.constraints.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                    <code className="font-mono text-foreground/90">{line}</code>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        {/* Right Column: Live Leaderboard */}
        <section
          aria-label="Live leaderboard"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 lg:col-span-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
                Live Leaderboard
              </h2>
              <p className="text-xs text-text-muted">
                Top 3 positions highlighted
              </p>
            </div>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort leaderboard"
              className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
            >
              <option value="rank">Sort: Rank</option>
              <option value="score">Sort: Score</option>
              <option value="solved">Sort: Solved</option>
            </select>
          </div>

          {/* Status Filters */}
          <div className="flex flex-wrap gap-1.5">
            {["All", "All Solved", "Coding"].map((filter) => {
              const active = statusFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  aria-pressed={active}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {/* Leaderboard List */}
          <div className="space-y-2">
            {displayedLeaderboard.length > 0 ? (
              displayedLeaderboard.map((entry) => {
                const isTopThree = entry.rank <= 3;

                return (
                  <div
                    key={entry.username}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs ${
                      isTopThree
                        ? "border-[#4B3F87] bg-surface-secondary"
                        : "border-border bg-background/50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                          RANK_STYLE[entry.rank] ?? "text-text-muted"
                        }`}
                      >
                        {entry.rank}
                      </span>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${entry.avatarClass}`}
                      >
                        {entry.initials}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {entry.username}
                        </p>
                        <p className="text-[10px] text-text-muted">
                          {entry.status} · {entry.lastSolve}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono font-bold tabular-nums text-secondary">
                        {entry.score.toLocaleString()}
                      </p>
                      <p className="text-[10px] tabular-nums text-success">
                        {entry.solved}/{contest.problems.length} solved
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="rounded-xl border border-border bg-surface-secondary px-4 py-6 text-center text-xs text-text-muted">
                No participants match this filter.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Row: D. Contest Progress + E. Participant Activity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* D. Contest Progress */}
        <section
          aria-label="Contest progress"
          className="rounded-2xl border border-border bg-surface p-5 lg:col-span-5"
        >
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
            Contest Progress
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Live round completion and solver metrics
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-border bg-surface-secondary p-3 text-center">
              <p className="text-[10px] text-text-muted">Problems</p>
              <p className="font-brand mt-1 text-xl font-bold tabular-nums text-foreground">
                {contest.problems.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface-secondary p-3 text-center">
              <p className="text-[10px] text-text-muted">Total Solves</p>
              <p className="font-brand mt-1 text-xl font-bold tabular-nums text-success">
                {contest.totalSolves}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface-secondary p-3 text-center">
              <p className="text-[10px] text-text-muted">Avg Solved</p>
              <p className="font-brand mt-1 text-xl font-bold tabular-nums text-secondary">
                {avgSolves}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-surface-secondary p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-text-muted">
                Overall Contest Elapsed
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {contest.elapsedPercent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${contest.elapsedPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* E. Participant Activity */}
        <section
          aria-label="Participant activity"
          className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
                Participant Activity
              </h2>
              <p className="text-xs text-text-muted">
                Sample live updates (mock data preview)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Feed
            </span>
          </div>

          <ul className="space-y-2.5">
            {contest.activity.map((event) => (
              <li
                key={event.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${event.dotClass}`}
                  />
                  <div className="min-w-0">
                    <p className="text-foreground">
                      <strong className="font-semibold">{event.user}</strong>{" "}
                      <span className="text-text-muted">{event.action}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-secondary">
                      {event.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] text-text-muted">
                  {event.time}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

export default function SpectatorPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center p-8 text-sm text-text-muted">
          Loading spectator view...
        </main>
      }
    >
      <SpectatorContent />
    </Suspense>
  );
}
