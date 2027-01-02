"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

const DIFFICULTY_BADGE = {
  Easy: "border-success/40 bg-success/15 text-success",
  Medium: "border-secondary/40 bg-secondary/15 text-secondary",
  Hard: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
};

const STATUS_BADGE = {
  Ongoing: "border-success/40 bg-success/15 text-success",
  Upcoming: "border-secondary/40 bg-secondary/15 text-secondary",
  Past: "border-border bg-surface-secondary text-text-muted",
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
      year: "numeric",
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

export default function ContestDetailPage() {
  const params = useParams();
  const contestId = params?.id;
  const { isLoggedIn } = useCurrentUser();

  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState("");

  const loadContest = useCallback(async () => {
    if (!contestId) return;
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const data = await apiRequest(`/api/contests/${contestId}`, {
        token: token || undefined,
      });
      setContest(data.contest || null);
    } catch (err) {
      setError(err.message || "Could not load this contest.");
    } finally {
      setLoading(false);
    }
  }, [contestId]);

  useEffect(() => {
    loadContest();
  }, [loadContest, isLoggedIn]);

  async function handleRegister() {
    const token = getToken();
    if (!token) {
      setRegError("Please log in to register.");
      return;
    }
    setRegError("");
    setRegistering(true);
    try {
      await apiRequest(`/api/contests/${contestId}/register`, {
        method: "POST",
        token,
      });
      await loadContest();
    } catch (err) {
      setRegError(err.message || "Could not register.");
    } finally {
      setRegistering(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading contest...</p>
      </main>
    );
  }

  if (error || !contest) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-3 px-4 py-16">
        <p className="text-sm text-[#FBCFE8]">{error || "Contest not found."}</p>
        <Link
          href="/contests"
          className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background"
        >
          Back to Contests
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/contests"
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted hover:text-foreground"
        >
          ← Back to Contests
        </Link>
      </div>

      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  STATUS_BADGE[contest.status]
                }`}
              >
                {contest.status}
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2.5 py-0.5 text-[11px] text-text-muted">
                {contest.levelLabel} · Min Level {contest.minLevel} · {contest.minXp} XP
              </span>
            </div>

            <h1 className="font-brand mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              {contest.title}
            </h1>
            <p className="mt-1.5 text-sm text-text-muted">{contest.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-muted">
              <span>Start: <strong className="text-foreground">{formatIstDateTime(contest.startTime)}</strong></span>
              <span>End: <strong className="text-foreground">{formatIstDateTime(contest.endTime)}</strong></span>
              <span>Participants: <strong className="text-foreground">{contest.participantCount}</strong></span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            {contest.status !== "Past" && (
              contest.isRegistered ? (
                <span className="rounded-xl border border-success/50 bg-success/15 px-4 py-2 text-xs font-bold text-success">
                  Registered ✓
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!isLoggedIn || !contest.eligible || registering}
                  onClick={handleRegister}
                  className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {registering ? "Registering..." : "Register Now"}
                </button>
              )
            )}
            {regError && <p className="text-xs text-[#FB7185]">{regError}</p>}
            {isLoggedIn && !contest.eligible && contest.status !== "Past" && (
              <p className="text-xs text-[#FBCFE8]">{contest.eligibilityReason}</p>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Problems */}
        <section className="space-y-3 rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
            Contest Problems
          </h2>

          {contest.problemsHidden ? (
            <div className="rounded-xl border border-border bg-surface-secondary p-6 text-center text-xs text-text-muted">
              Problems are hidden until the contest starts at{" "}
              <strong className="text-foreground">
                {formatIstDateTime(contest.startTime)}
              </strong>
              .
            </div>
          ) : contest.problems.length === 0 ? (
            <p className="text-xs text-text-muted">No problems in this contest yet.</p>
          ) : (
            <div className="space-y-2.5">
              {contest.problems.map((prob) => (
                <div
                  key={prob.problemId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {prob.problemCode}
                      </span>
                      <span className="font-brand text-sm font-bold text-foreground">
                        {prob.title}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          DIFFICULTY_BADGE[prob.difficulty] || ""
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      {prob.solved && (
                        <span className="rounded-md border border-success/40 bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
                          Solved ✓
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-text-muted">
                      {prob.topic} · {prob.points} points
                    </p>
                  </div>

                  {contest.status === "Ongoing" && contest.isRegistered ? (
                    <Link
                      href={`/workspace?contest=${contest.id}&problem=${encodeURIComponent(prob.slug)}`}
                      onClick={() => {
                        document.documentElement?.requestFullscreen?.().catch(() => {});
                      }}
                      className="rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-background hover:bg-[#FF9F56]"
                    >
                      Solve →
                    </Link>
                  ) : contest.status === "Ongoing" ? (
                    <span className="text-[11px] text-text-muted">
                      Register to submit
                    </span>
                  ) : (
                    <Link
                      href={`/workspace?problem=${encodeURIComponent(prob.slug)}`}
                      className="rounded-xl border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground"
                    >
                      Practice →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Leaderboard */}
        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA]">
              Leaderboard
            </h2>
            <button
              type="button"
              onClick={loadContest}
              className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:text-foreground"
            >
              Refresh
            </button>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Score DESC · Penalty ASC (solve time + 5m per wrong try)
          </p>

          {contest.leaderboard.length === 0 ? (
            <p className="mt-4 rounded-xl border border-border bg-surface-secondary p-4 text-center text-xs text-text-muted">
              No participants yet.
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
                  {contest.leaderboard.map((row) => (
                    <tr key={row.userId}>
                      <td className="py-2.5 font-bold tabular-nums text-secondary">
                        {row.rank}
                      </td>
                      <td className="py-2.5 font-medium text-foreground">
                        {row.username}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-text-muted">
                        {row.problemsSolved}
                      </td>
                      <td className="py-2.5 text-right font-semibold tabular-nums text-foreground">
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
        </section>
      </div>
    </main>
  );
}
