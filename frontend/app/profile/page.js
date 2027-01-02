"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

function PixelBuddy({ className = "h-12 w-14" }) {
  return (
    <svg
      viewBox="0 0 8 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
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

function formatJoined(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  });
}

function formatIstDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const HEATMAP_LEVELS = [
  "border border-border bg-background",
  "bg-success/30",
  "bg-success/55",
  "bg-success/80",
  "bg-success",
];

function heatLevel(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

// Formats a Date in Asia/Kolkata (YYYY-MM-DD) so heatmap squares match backend IST dates.
function formatIstDayKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const d = parts.find((p) => p.type === "day")?.value;
  return `${y}-${m}-${d}`;
}

function ActivityHeatmap({ activity }) {
  const counts = {};
  (activity || []).forEach((item) => {
    counts[item.date] = item.count;
  });

  const now = new Date();
  const todayKey = formatIstDayKey(now);
  const todayUtc = new Date(`${todayKey}T00:00:00Z`);
  const startUtc = new Date(todayUtc);
  startUtc.setUTCDate(startUtc.getUTCDate() - 364);
  startUtc.setUTCDate(startUtc.getUTCDate() - startUtc.getUTCDay());

  const days = [];
  for (let d = new Date(startUtc); d <= todayUtc; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    days.push({ key, count: counts[key] || 0 });
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1">
            {week.map((day) => (
              <div
                key={day.key}
                title={`${day.key}: ${day.count} submission${day.count === 1 ? "" : "s"}`}
                className={`h-3 w-3 rounded-sm ${
                  HEATMAP_LEVELS[heatLevel(day.count)]
                }`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-text-muted">
        <span>Less</span>
        {HEATMAP_LEVELS.map((cls, idx) => (
          <span key={idx} className={`h-2.5 w-2.5 rounded-sm ${cls}`} />
        ))}
        <span>More (IST dates)</span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { isLoggedIn, user, stats, recentSubmissions, contestHistory, loading } =
    useCurrentUser();
  const router = useRouter();
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [loading, isLoggedIn, router]);

  useEffect(() => {
    const token = getToken();
    if (!isLoggedIn || !token) return;
    apiRequest("/api/quests/achievements", { token })
      .then((data) => setAchievements(Array.isArray(data.achievements) ? data.achievements : []))
      .catch(() => setAchievements([]));
  }, [isLoggedIn]);

  if (loading || !isLoggedIn || !user) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading your account...</p>
      </main>
    );
  }

  const xp = Number(user.xp) || 0;
  const level = Number(user.level) || 1;
  const nextLevelXp = level * 200;
  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100));
  const displayName = user.fullName || user.username || "Coder";
  const joined = formatJoined(user.createdAt);

  const statCards = [
    {
      label: "Problems solved",
      value: String(stats?.solvedProblems ?? 0),
      valueClass: "text-success",
      borderClass: "border-b-success",
    },
    {
      label: "Total submissions",
      value: String(stats?.totalSubmissions ?? 0),
      valueClass: "text-primary",
      borderClass: "border-b-primary",
    },
    {
      label: "Current streak",
      value: `${stats?.currentStreak ?? 0}d`,
      valueClass: "text-[#8B7CF6]",
      borderClass: "border-b-[#8B7CF6]",
    },
    {
      label: "Total XP",
      value: xp.toLocaleString(),
      valueClass: "text-secondary",
      borderClass: "border-b-secondary",
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      {/* Profile header */}
      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#8B7CF6]/70 bg-surface-secondary">
            {user.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={user.avatarUrl}
                alt={`${displayName} avatar`}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <PixelBuddy className="h-[62%] w-[70%]" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-secondary/40 bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary">
                Level {level}
              </span>
              {joined && (
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                  Joined {joined}
                </span>
              )}
            </div>

            <h1 className="font-brand mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {displayName}
            </h1>
            <p className="text-xs font-medium text-primary">@{user.username}</p>
            {user.bio && (
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-text-muted sm:text-sm">
                {user.bio}
              </p>
            )}

            <div className="mt-4 max-w-md">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-text-muted">
                  Progress to Level {level + 1}
                </span>
                <span className="font-semibold tabular-nums text-secondary">
                  {xp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP (
                  {xpPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/settings"
              className="inline-flex h-10 w-fit shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] sm:text-sm"
            >
              Edit Profile &amp; Settings
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 w-fit shrink-0 items-center justify-center rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#8B7CF6] hover:text-[#C4BBFF] sm:text-sm"
            >
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Coding Statistics */}
      <section aria-label="Account statistics" className="space-y-4">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
            Coding Statistics
          </h2>
          <p className="text-xs text-text-muted">
            Real stats from your saved submissions and XP transactions.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl border border-border border-b-4 bg-surface p-4 ${stat.borderClass}`}
            >
              <p className="truncate text-xs text-text-muted sm:text-sm">
                {stat.label}
              </p>
              <p
                className={`font-brand mt-1 text-2xl font-bold tabular-nums sm:text-3xl ${stat.valueClass}`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Submissions & Contest History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
            Recent Submissions
          </h2>
          {recentSubmissions.length === 0 ? (
            <p className="mt-3 rounded-xl border border-border bg-surface-secondary px-4 py-6 text-center text-xs text-text-muted">
              No practice submissions yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {recentSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary p-3 text-xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/workspace?problem=${encodeURIComponent(sub.problemSlug)}`}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {sub.problemTitle}
                    </Link>
                    <p className="text-[11px] text-text-muted">
                      {sub.language} · {formatIstDateTime(sub.submittedAt)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                      sub.accepted
                        ? "border-success/40 bg-success/15 text-success"
                        : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
            Contest History
          </h2>
          {contestHistory.length === 0 ? (
            <p className="mt-3 rounded-xl border border-border bg-surface-secondary px-4 py-6 text-center text-xs text-text-muted">
              No contests joined yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {contestHistory.map((item) => (
                <Link
                  key={item.contestId}
                  href={`/contests/${item.contestId}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary p-3 text-xs transition-colors hover:border-[#8B7CF6]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="text-[11px] text-text-muted">
                      {formatIstDateTime(item.startTime)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-secondary">{item.score} pts</p>
                    <p className="text-[11px] text-text-muted">
                      {item.problemsSolved} solved
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Activity Heatmap & Streak */}
      <section
        aria-label="Activity and streak"
        className="rounded-2xl border border-border bg-surface p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
              Activity heatmap
            </h2>
            <p className="text-xs text-text-muted">
              One square per day in IST (Asia/Kolkata).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-foreground">
              Current streak:{" "}
              <span className="text-primary">
                {stats?.currentStreak ?? 0} day
                {(stats?.currentStreak ?? 0) === 1 ? "" : "s"}
              </span>
            </span>
            <span className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-foreground">
              Longest streak:{" "}
              <span className="text-secondary">
                {stats?.longestStreak ?? 0} day
                {(stats?.longestStreak ?? 0) === 1 ? "" : "s"}
              </span>
            </span>
            <span className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-foreground">
              Submissions:{" "}
              <span className="text-success">{stats?.totalSubmissions ?? 0}</span>
            </span>
          </div>
        </div>

        <div className="mt-4">
          <ActivityHeatmap activity={stats?.activity} />
        </div>
      </section>

      {/* Achievements */}
      <section
        aria-label="Achievements"
        className="rounded-2xl border border-border bg-surface p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
              Achievements
            </h2>
            <p className="text-xs text-text-muted">
              Unlocked automatically as you solve problems, build streaks, and compete.
            </p>
          </div>
          <span className="text-xs font-semibold text-secondary">
            {achievements.filter((a) => a.unlocked).length}/{achievements.length} unlocked
          </span>
        </div>

        {achievements.length === 0 ? (
          <p className="mt-3 rounded-xl border border-border bg-surface-secondary px-4 py-6 text-center text-xs text-text-muted">
            No achievements loaded yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((ach) => {
              const pct = Math.min(100, Math.round((ach.current / Math.max(1, ach.target)) * 100));
              return (
                <div
                  key={ach.id}
                  className={`rounded-xl border p-4 text-xs ${
                    ach.unlocked
                      ? "border-success/50 bg-surface-secondary"
                      : "border-border bg-background/60 opacity-85"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        ach.unlocked
                          ? "bg-success/15 text-success"
                          : "bg-surface text-text-muted"
                      }`}
                    >
                      {ach.unlocked ? "Unlocked ✓" : ach.category}
                    </span>
                    <span className="font-semibold text-secondary">+{ach.xpReward} XP</span>
                  </div>
                  <p className="font-brand mt-2 text-sm font-bold text-foreground">
                    {ach.title}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">{ach.description}</p>
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[10px] text-text-muted">
                      <span>Progress</span>
                      <span className="font-semibold text-foreground">
                        {ach.current} / {ach.target}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                      <div
                        className={`h-full rounded-full ${ach.unlocked ? "bg-success" : "bg-[#8B7CF6]"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
