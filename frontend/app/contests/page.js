"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

const CATEGORIES = [
  { key: "Ongoing", label: "Ongoing" },
  { key: "Upcoming", label: "Upcoming" },
  { key: "Past", label: "Past" },
];

const STATUS_BADGE = {
  Ongoing: "border-success/40 bg-success/15 text-success",
  Upcoming: "border-secondary/40 bg-secondary/15 text-secondary",
  Past: "border-border bg-surface-secondary text-text-muted",
};

const LEVEL_STYLES = {
  Beginner: {
    badge: "border-success/35 bg-success/10 text-success",
    cardBorder: "border-b-success",
  },
  Intermediate: {
    badge: "border-secondary/35 bg-secondary/10 text-secondary",
    cardBorder: "border-b-secondary",
  },
  Advanced: {
    badge: "border-[#FB7185]/35 bg-[#FB7185]/10 text-[#FB7185]",
    cardBorder: "border-b-[#FB7185]",
  },
  "All Levels": {
    badge: "border-[#8B7CF6]/40 bg-[#8B7CF6]/15 text-[#C4BBFF]",
    cardBorder: "border-b-[#8B7CF6]",
  },
};

function formatIstDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return (
    date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) + " IST"
  );
}

function formatPenalty(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}m ${String(rem).padStart(2, "0")}s`;
}

function splitCountdown(targetIso) {
  if (!targetIso) return { hours: "00", minutes: "00", seconds: "00" };
  const diffSec = Math.max(0, Math.floor((new Date(targetIso).getTime() - Date.now()) / 1000));
  const hours = String(Math.floor(diffSec / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
  const seconds = String(diffSec % 60).padStart(2, "0");
  return { hours, minutes, seconds };
}

function getRankColor(rank) {
  if (rank === 1) return "text-secondary";
  if (rank === 2) return "text-foreground";
  if (rank === 3) return "text-primary";
  return "text-text-muted";
}

function LockIcon({ className = "h-3.5 w-3.5" }) {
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
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function ContestsPage() {
  const { isLoggedIn, user } = useCurrentUser();
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [registeringId, setRegisteringId] = useState(null);

  const [activeCategory, setActiveCategory] = useState("Ongoing");
  const [searchQuery, setSearchQuery] = useState("");
  const [nowTick, setNowTick] = useState(0);

  const [leaderboardContestId, setLeaderboardContestId] = useState(null);
  const [leaderboardRows, setLeaderboardRows] = useState([]);
  const [leaderboardModalOpen, setLeaderboardModalOpen] = useState(false);

  const loadContests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const data = await apiRequest("/api/contests", { token: token || undefined });
      const list = Array.isArray(data.contests) ? data.contests : [];
      setContests(list);

      if (list.length > 0 && !leaderboardContestId) {
        const ongoingOrFirst = list.find((c) => c.status === "Ongoing") || list[0];
        setLeaderboardContestId(ongoingOrFirst.id);
      }
    } catch (err) {
      setError(err.message || "Could not load contests.");
    } finally {
      setLoading(false);
    }
  }, [leaderboardContestId]);

  useEffect(() => {
    loadContests();
  }, [loadContests, isLoggedIn]);

  useEffect(() => {
    if (!leaderboardContestId) return;
    apiRequest(`/api/contests/${leaderboardContestId}/leaderboard`)
      .then((data) => {
        setLeaderboardRows(Array.isArray(data.leaderboard) ? data.leaderboard : []);
      })
      .catch(() => {
        setLeaderboardRows([]);
      });
  }, [leaderboardContestId]);

  useEffect(() => {
    const timer = setInterval(() => setNowTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!leaderboardModalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setLeaderboardModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [leaderboardModalOpen]);

  async function handleRegister(contest) {
    const token = getToken();
    if (!token) {
      setActionError("Please log in to register for contests.");
      return;
    }

    setActionError("");
    setRegisteringId(contest.id);
    try {
      await apiRequest(`/api/contests/${contest.id}/register`, {
        method: "POST",
        token,
      });
      await loadContests();
      if (leaderboardContestId === contest.id) {
        const lb = await apiRequest(`/api/contests/${contest.id}/leaderboard`);
        setLeaderboardRows(Array.isArray(lb.leaderboard) ? lb.leaderboard : []);
      }
    } catch (err) {
      setActionError(err.message || "Could not register for this contest.");
    } finally {
      setRegisteringId(null);
    }
  }

  function handleViewResults(contestId) {
    setLeaderboardContestId(contestId);
    setLeaderboardModalOpen(true);
  }

  const featuredContest =
    contests.find((c) => c.status === "Ongoing") ||
    contests.find((c) => c.status === "Upcoming") ||
    contests[0] ||
    null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const categoryCounts = {
    Ongoing: contests.filter((c) => c.status === "Ongoing").length,
    Upcoming: contests.filter((c) => c.status === "Upcoming").length,
    Past: contests.filter((c) => c.status === "Past").length,
  };

  const visibleContests = contests.filter((contest) => {
    const matchesCategory = contest.status === activeCategory;
    const matchesSearch =
      normalizedQuery === "" ||
      contest.title.toLowerCase().includes(normalizedQuery) ||
      (contest.description || "").toLowerCase().includes(normalizedQuery) ||
      (contest.levelLabel || "").toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  // eslint-disable-next-line no-unused-vars
  const _tick = nowTick;
  const countdown = featuredContest
    ? splitCountdown(
        featuredContest.status === "Ongoing"
          ? featuredContest.endTime
          : featuredContest.startTime
      )
    : { hours: "00", minutes: "00", seconds: "00" };

  const activeLeaderboardContest = contests.find((c) => c.id === leaderboardContestId);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* A. Page Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Timed Competitions
          </p>
          <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Contests
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Compete in timed coding rounds, solve problems under pressure, and
            climb the live contest standings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {isLoggedIn && user ? (
            <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
              Your progress:{" "}
              <strong className="font-semibold text-foreground">
                Level {user.level ?? 1}
              </strong>
              <span className="mx-1.5 text-border">|</span>
              <strong className="font-semibold tabular-nums text-secondary">
                {Number(user.xp || 0).toLocaleString()} XP
              </strong>
            </span>
          ) : (
            <Link
              href="/login"
              className="rounded-lg border border-primary/50 bg-primary/15 px-3 py-1.5 font-semibold text-primary hover:bg-primary/25"
            >
              Log in to register
            </Link>
          )}
        </div>
      </header>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/10 px-4 py-2.5 text-xs text-[#FBCFE8]"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <section className="flex items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14">
          <p className="text-sm text-text-muted">Loading contests...</p>
        </section>
      ) : error ? (
        <section
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-[#FB7185]/45 bg-surface px-6 py-14 text-center"
        >
          <p className="text-sm text-text-muted">{error}</p>
          <button
            type="button"
            onClick={loadContests}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background"
          >
            Try again
          </button>
        </section>
      ) : (
        <>
          {/* B. Featured Contest Card */}
          {featuredContest && (
            <section
              aria-label="Featured contest"
              className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        STATUS_BADGE[featuredContest.status]
                      }`}
                    >
                      {featuredContest.status === "Ongoing" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      )}
                      {featuredContest.status}
                    </span>
                    <span className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
                      {featuredContest.levelLabel}
                    </span>
                    <span className="rounded-md border border-secondary/30 bg-secondary/10 px-2.5 py-0.5 text-[11px] font-semibold text-secondary">
                      +{featuredContest.prizeXp} XP prize
                    </span>
                    <span className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                      Min Level {featuredContest.minLevel} · {featuredContest.minXp} XP
                    </span>
                  </div>

                  <h2 className="font-brand mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {featuredContest.title}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-text-muted sm:text-sm">
                    {featuredContest.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-muted">
                    <span>
                      Start:{" "}
                      <strong className="font-semibold text-foreground">
                        {formatIstDateTime(featuredContest.startTime)}
                      </strong>
                    </span>
                    <span>
                      End:{" "}
                      <strong className="font-semibold text-foreground">
                        {formatIstDateTime(featuredContest.endTime)}
                      </strong>
                    </span>
                    <span>
                      Duration:{" "}
                      <strong className="font-semibold text-foreground">
                        {featuredContest.durationMinutes} min
                      </strong>
                    </span>
                    <span>
                      Participants:{" "}
                      <strong className="font-semibold tabular-nums text-foreground">
                        {featuredContest.participantCount}
                      </strong>
                    </span>
                  </div>

                  {isLoggedIn && !featuredContest.eligible && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-3 py-1.5 text-xs text-[#FBCFE8]">
                      <LockIcon className="h-3.5 w-3.5 shrink-0 text-[#FB7185]" />
                      {featuredContest.eligibilityReason}
                    </p>
                  )}
                </div>

                {/* Countdown + Main Action */}
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                  {featuredContest.status !== "Past" && (
                    <div className="rounded-xl border border-border bg-background/80 px-4 py-2.5 text-left lg:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                        {featuredContest.status === "Ongoing" ? "Ends in" : "Starts in"}
                      </p>
                      <p className="font-brand mt-0.5 text-lg font-bold tabular-nums text-secondary sm:text-xl">
                        {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {featuredContest.status !== "Past" && !featuredContest.isRegistered && (
                      <button
                        type="button"
                        disabled={!isLoggedIn || !featuredContest.eligible || registeringId === featuredContest.id}
                        onClick={() => handleRegister(featuredContest)}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                      >
                        {registeringId === featuredContest.id ? "Registering..." : "Register Now"}
                      </button>
                    )}

                    <Link
                      href={`/contests/${featuredContest.id}`}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-5 text-xs font-semibold text-foreground transition-colors hover:border-primary/60 hover:text-primary sm:text-sm"
                    >
                      {featuredContest.status === "Ongoing" ? "Open Contest →" : "View Details"}
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* C. Contest Categories + Search */}
          <section
            aria-label="Filter contests"
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div
              role="tablist"
              aria-label="Contest categories"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category.key)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                      isActive
                        ? "border-primary bg-primary/20 text-primary"
                        : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                    }`}
                  >
                    <span>{category.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isActive
                          ? "bg-primary/20 text-primary"
                          : "bg-background text-text-muted"
                      }`}
                    >
                      {categoryCounts[category.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search contests..."
                aria-label="Search contests"
                className="h-9 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-xs text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 sm:text-sm"
              />
            </div>
          </section>

          {/* D. Contest Cards + Compact Leaderboard */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section
              aria-label={`${activeCategory} contests`}
              className="space-y-4 lg:col-span-8"
            >
              {visibleContests.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {visibleContests.map((contest) => {
                    const levelStyle =
                      LEVEL_STYLES[contest.levelLabel] ?? LEVEL_STYLES["All Levels"];
                    const isRegistered = contest.isRegistered;

                    return (
                      <article
                        key={contest.id}
                        className={`flex flex-col justify-between gap-4 rounded-2xl border border-border border-b-4 bg-surface p-5 transition-colors duration-150 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87] ${levelStyle.cardBorder}`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                STATUS_BADGE[contest.status]
                              }`}
                            >
                              {contest.status === "Ongoing" && (
                                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                              )}
                              {contest.status}
                            </span>

                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${levelStyle.badge}`}
                            >
                              {contest.levelLabel}
                            </span>
                          </div>

                          <h3 className="font-brand mt-3 text-lg font-bold tracking-tight text-foreground">
                            {contest.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-[13px]">
                            {contest.description}
                          </p>

                          <div className="mt-3.5 space-y-1.5 rounded-xl border border-border/70 bg-surface-secondary/70 p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-text-muted">Start</span>
                              <span className="font-medium text-foreground">
                                {formatIstDateTime(contest.startTime)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-text-muted">End</span>
                              <span className="font-medium text-foreground">
                                {formatIstDateTime(contest.endTime)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-text-muted">Duration</span>
                              <span className="font-medium text-foreground">
                                {contest.durationMinutes} min · {contest.problemCount} problems
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-text-muted">Required</span>
                              <span className="font-semibold text-secondary">
                                Lvl {contest.minLevel} · {contest.minXp} XP
                              </span>
                            </div>
                          </div>

                          {isLoggedIn && !contest.eligible && contest.status !== "Past" && (
                            <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-2.5 py-2 text-[11px] text-[#FBCFE8]">
                              <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FB7185]" />
                              <span>{contest.eligibilityReason}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5">
                          <span className="text-xs text-text-muted">
                            <strong className="font-semibold tabular-nums text-foreground">
                              {contest.participantCount}
                            </strong>{" "}
                            registered
                          </span>

                          <div className="flex items-center gap-2">
                            {contest.status === "Past" ? (
                              <button
                                type="button"
                                onClick={() => handleViewResults(contest.id)}
                                className="rounded-xl border border-border bg-surface-secondary px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#8B7CF6]"
                              >
                                View Results
                              </button>
                            ) : isRegistered ? (
                              <Link
                                href={`/contests/${contest.id}`}
                                className="inline-flex items-center rounded-xl bg-success/15 border border-success/50 px-4 py-1.5 text-xs font-bold text-success transition-colors hover:bg-success/25"
                              >
                                {contest.status === "Ongoing" ? "Enter Contest →" : "Registered ✓"}
                              </Link>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={!isLoggedIn || !contest.eligible || registeringId === contest.id}
                                  onClick={() => handleRegister(contest)}
                                  className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {registeringId === contest.id ? "Joining..." : "Register"}
                                </button>
                                <Link
                                  href={`/contests/${contest.id}`}
                                  className="rounded-xl border border-border bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-text-muted hover:text-foreground"
                                >
                                  Details
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
                  <h3 className="font-brand text-lg font-bold text-foreground">
                    No {activeCategory.toLowerCase()} contests found
                  </h3>
                  <p className="mt-1 text-sm text-text-muted">
                    Try switching category tabs or clearing your search query.
                  </p>
                </div>
              )}
            </section>

            {/* Compact Leaderboard Preview */}
            <aside aria-label="Leaderboard preview" className="lg:col-span-4">
              <div className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                      Standings
                    </h2>
                    <p className="text-xs text-text-muted">
                      {activeLeaderboardContest
                        ? activeLeaderboardContest.title
                        : "Select a contest"}
                    </p>
                  </div>
                  {leaderboardContestId && (
                    <button
                      type="button"
                      onClick={() => setLeaderboardModalOpen(true)}
                      className="text-xs font-semibold text-primary hover:text-[#FF9F56]"
                    >
                      View Full →
                    </button>
                  )}
                </div>

                {leaderboardRows.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-border bg-surface-secondary p-4 text-center text-xs text-text-muted">
                    No participants on the leaderboard yet.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-[11px] uppercase tracking-wider text-text-muted">
                          <th className="pb-2 font-semibold">#</th>
                          <th className="pb-2 font-semibold">Coder</th>
                          <th className="pb-2 text-right font-semibold">Solved</th>
                          <th className="pb-2 text-right font-semibold">Score</th>
                          <th className="pb-2 text-right font-semibold">Penalty</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {leaderboardRows.slice(0, 8).map((row) => (
                          <tr key={row.userId}>
                            <td className={`py-2.5 font-bold tabular-nums ${getRankColor(row.rank)}`}>
                              {row.rank}
                            </td>
                            <td className="py-2.5 font-medium text-foreground">
                              {row.username}
                            </td>
                            <td className="py-2.5 text-right tabular-nums text-text-muted">
                              {row.problemsSolved}
                            </td>
                            <td className="py-2.5 text-right font-semibold tabular-nums text-secondary">
                              {row.score}
                            </td>
                            <td className="py-2.5 text-right tabular-nums text-text-muted">
                              {formatPenalty(row.penaltyTimeSeconds)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </>
      )}

      {/* Full Leaderboard Modal */}
      {leaderboardModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Full contest leaderboard"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <h2 className="font-brand text-lg font-bold text-foreground">
                  {activeLeaderboardContest?.title || "Contest Leaderboard"}
                </h2>
                <p className="text-xs text-text-muted">
                  Higher score first · ties broken by lower penalty time
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLeaderboardModalOpen(false)}
                className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-text-muted hover:text-foreground"
              >
                Close
              </button>
            </div>

            {leaderboardRows.length === 0 ? (
              <p className="py-10 text-center text-xs text-text-muted">
                No participants yet.
              </p>
            ) : (
              <div className="mt-4 max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-wider text-text-muted">
                      <th className="pb-2 font-semibold">Rank</th>
                      <th className="pb-2 font-semibold">Username</th>
                      <th className="pb-2 text-right font-semibold">Solved</th>
                      <th className="pb-2 text-right font-semibold">Score</th>
                      <th className="pb-2 text-right font-semibold">Penalty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {leaderboardRows.map((row) => (
                      <tr key={row.userId}>
                        <td className={`py-2.5 font-bold tabular-nums ${getRankColor(row.rank)}`}>
                          #{row.rank}
                        </td>
                        <td className="py-2.5 font-medium text-foreground">
                          {row.username}
                        </td>
                        <td className="py-2.5 text-right tabular-nums text-text-muted">
                          {row.problemsSolved}
                        </td>
                        <td className="py-2.5 text-right font-semibold tabular-nums text-secondary">
                          {row.score}
                        </td>
                        <td className="py-2.5 text-right tabular-nums text-text-muted">
                          {formatPenalty(row.penaltyTimeSeconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
