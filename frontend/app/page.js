"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

function PixelBuddy({ className = "h-16 w-[72px]", ...props }) {
  return (
    <svg
      viewBox="0 0 8 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="0" y="0" width="1.02" height="1.02" fill="#FDBA4D" />
      <rect x="7" y="0" width="1.02" height="1.02" fill="#FDBA4D" />
      <rect x="0" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="1" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="6" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="7" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="0" y="2" width="8" height="1.02" fill="#8B7CF6" />
      <rect x="0" y="3" width="1.02" height="1.02" fill="#8B7CF6" />
      <rect x="1" y="3" width="2.02" height="1.02" fill="#FACC15" />
      <rect x="3" y="3" width="2.02" height="1.02" fill="#8B7CF6" />
      <rect x="5" y="3" width="2.02" height="1.02" fill="#FACC15" />
      <rect x="7" y="3" width="1.02" height="1.02" fill="#8B7CF6" />
      <rect x="0" y="4" width="8" height="1.02" fill="#7C6CF0" />
      <rect x="0" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="3" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="6" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="1" y="6" width="1.02" height="1.02" fill="#EA580C" />
      <rect x="6" y="6" width="1.02" height="1.02" fill="#EA580C" />
    </svg>
  );
}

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

export default function Home() {
  const { isLoggedIn, user, stats, loading } = useCurrentUser();
  const router = useRouter();
  const [contests, setContests] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [questsPreview, setQuestsPreview] = useState([]);

  // Send logged-out visitors straight to the login page.
  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [loading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const token = getToken();
    Promise.all([
      apiRequest("/api/contests").catch(() => ({ contests: [] })),
      apiRequest("/api/auth/leaderboard").catch(() => ({ leaderboard: [] })),
      apiRequest("/api/quests/daily-challenge", { token: token || undefined }).catch(() => ({ challenge: null })),
      apiRequest("/api/quests", { token: token || undefined }).catch(() => ({ daily: [] })),
    ]).then(([cData, lData, dcData, qData]) => {
      setContests(
        (Array.isArray(cData.contests) ? cData.contests : []).filter(
          (c) => c.status === "Ongoing" || c.status === "Upcoming"
        )
      );
      setLeaderboard(Array.isArray(lData.leaderboard) ? lData.leaderboard : []);
      setDailyChallenge(dcData.challenge || null);
      setQuestsPreview(Array.isArray(qData.daily) ? qData.daily.slice(0, 3) : []);
    });
  }, [isLoggedIn]);

  if (loading || !isLoggedIn || !user) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading your account...</p>
      </main>
    );
  }

  const xp = Number(user?.xp) || 0;
  const level = Number(user?.level) || 1;
  const nextLevelXp = level * 200;
  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100));
  const displayName = user?.fullName || user?.username || "Coder";

  const statCards = [
    {
      label: "Problems solved",
      value: String(stats?.solvedProblems ?? 0),
      sub: `${stats?.acceptedSubmissions ?? 0} accepted`,
      valueClass: "text-success",
      borderClass: "border-b-success",
    },
    {
      label: "Current streak (IST)",
      value: `${stats?.currentStreak ?? 0}d`,
      sub: `Longest: ${stats?.longestStreak ?? 0}d`,
      valueClass: "text-primary",
      borderClass: "border-b-primary",
    },
    {
      label: "Total submissions",
      value: String(stats?.totalSubmissions ?? 0),
      sub: "Practice runs & verdicts",
      valueClass: "text-[#8B7CF6]",
      borderClass: "border-b-[#8B7CF6]",
    },
    {
      label: `Level ${level} · Total XP`,
      value: xp.toLocaleString(),
      sub: `${xpPercent}% to Level ${level + 1}`,
      valueClass: "text-secondary",
      borderClass: "border-b-secondary",
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:py-6">
      {/* Welcome Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border-2 border-[#8B7CF6]/80 bg-surface-secondary p-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 sm:p-5 lg:flex-nowrap lg:gap-6 lg:p-6">
        <div className="flex w-full items-center gap-4 sm:flex-1 sm:gap-5">
          <PixelBuddy className="h-12 w-14 shrink-0 sm:h-14 sm:w-16 lg:h-[63px] lg:w-[72px]" />

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary sm:text-xs sm:tracking-[0.16em]">
              Level {level} · {xp.toLocaleString()} XP
            </p>
            <h1 className="font-brand mt-1 text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-[34px]">
              Welcome back, {displayName}!
            </h1>
            <p className="mt-1 text-xs text-text-muted sm:text-sm">
              @{user?.username} · {xp.toLocaleString()} /{" "}
              {nextLevelXp.toLocaleString()} XP to Level {level + 1}
            </p>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-background sm:mt-3 sm:h-3">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:shrink-0 sm:flex-row lg:min-w-[180px] lg:flex-col">
          <Link
            href="/practice"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56] sm:h-11 sm:px-5 sm:text-sm"
          >
            Start practicing
          </Link>
          <Link
            href="/profile"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-foreground/70 bg-transparent px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary sm:h-11 sm:px-5 sm:text-sm"
          >
            View profile
          </Link>
        </div>
      </section>

      {/* Core Stat Cards */}
      <section
        aria-label="Key statistics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
      >
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border border-border border-b-4 bg-surface p-3.5 transition-colors duration-150 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87] sm:p-4 lg:p-5 ${stat.borderClass}`}
          >
            <p className="truncate text-xs text-text-muted sm:text-sm">
              {stat.label}
            </p>
            <p
              className={`font-brand mt-1 text-2xl font-bold tabular-nums sm:text-3xl ${stat.valueClass}`}
            >
              {stat.value}
            </p>
            {stat.sub && (
              <p className="mt-0.5 text-[11px] font-medium text-text-muted">
                {stat.sub}
              </p>
            )}
          </div>
        ))}
      </section>

      {/* Daily Challenge & Daily Quests */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
              Daily Challenge
            </h2>
            {dailyChallenge && (
              <span className="rounded-md border border-secondary/40 bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold text-secondary">
                +40 XP Daily Quest
              </span>
            )}
          </div>
          {!dailyChallenge ? (
            <p className="mt-3 text-xs text-text-muted">No daily challenge available today.</p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-semibold text-primary">
                    {dailyChallenge.problem.difficulty}
                  </span>
                  <span className="text-text-muted">· {dailyChallenge.problem.topic}</span>
                  {dailyChallenge.solvedToday && (
                    <span className="rounded bg-success/15 px-1.5 py-0.5 font-semibold text-success">
                      Solved Today ✓
                    </span>
                  )}
                </div>
                <p className="font-brand mt-1 text-base font-bold text-foreground">
                  {dailyChallenge.problem.title}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Changes at midnight IST ({dailyChallenge.challengeDate})
                </p>
              </div>
              <Link
                href={`/workspace?problem=${encodeURIComponent(dailyChallenge.problem.slug)}`}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background hover:bg-[#FF9F56]"
              >
                {dailyChallenge.solvedToday ? "Review →" : "Solve Now →"}
              </Link>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
              Daily Quests
            </h2>
            <Link href="/quests" className="text-xs font-semibold text-primary hover:underline">
              View all →
            </Link>
          </div>
          {questsPreview.length === 0 ? (
            <p className="mt-3 text-xs text-text-muted">No active quests right now.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {questsPreview.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{q.title}</p>
                    <p className="text-[11px] text-text-muted">
                      {q.current} / {q.target} · +{q.xpReward} XP
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                      q.status === "Claimed"
                        ? "bg-surface text-text-muted"
                        : q.status === "Completed"
                          ? "bg-success/15 text-success"
                          : "bg-primary/15 text-primary"
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Upcoming Contests & Leaderboard Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
              Live &amp; Upcoming Contests
            </h2>
            <Link
              href="/contests"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all →
            </Link>
          </div>

          {contests.length === 0 ? (
            <p className="mt-3 rounded-xl border border-border bg-surface-secondary p-4 text-center text-xs text-text-muted">
              No live or upcoming contests right now.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {contests.slice(0, 3).map((c) => (
                <Link
                  key={c.id}
                  href={`/contests/${c.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary p-3.5 text-xs transition-colors hover:border-[#8B7CF6]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          c.status === "Ongoing"
                            ? "bg-success/15 text-success"
                            : "bg-secondary/15 text-secondary"
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="font-semibold text-foreground">
                        {c.title}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-text-muted">
                      {formatIstDateTime(c.startTime)} · {c.durationMinutes} min
                    </p>
                  </div>
                  <span className="font-semibold text-primary">Open →</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-5">
          <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
            XP Leaderboard
          </h2>
          {leaderboard.length === 0 ? (
            <p className="mt-3 rounded-xl border border-border bg-surface-secondary p-4 text-center text-xs text-text-muted">
              No users yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {leaderboard.slice(0, 5).map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold tabular-nums text-secondary">
                      #{row.rank}
                    </span>
                    <span className="font-semibold text-foreground">
                      @{row.username}
                    </span>
                  </div>
                  <span className="font-semibold tabular-nums text-text-muted">
                    Lvl {row.level} · {row.xp.toLocaleString()} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
