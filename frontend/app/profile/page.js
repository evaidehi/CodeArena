"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/lib/useCurrentUser";

function ratingTitle(rating) {
  if (rating >= 1900) return "Platinum";
  if (rating >= 1600) return "Gold";
  if (rating >= 1300) return "Silver";
  return "Bronze";
}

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
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function EmptyCard({ title, text }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-brand text-base font-bold text-foreground">{title}</h3>
      <p className="mt-2 rounded-xl border border-border bg-surface-secondary px-3 py-5 text-center text-xs text-text-muted">
        {text}
      </p>
    </div>
  );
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

function formatDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function ActivityHeatmap({ activity }) {
  const counts = {};
  (activity || []).forEach((item) => {
    counts[item.date] = item.count;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  start.setDate(start.getDate() - start.getDay());

  const days = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = formatDayKey(d);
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
        <span>More</span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { isLoggedIn, user, stats, loading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [loading, isLoggedIn, router]);

  if (loading || !isLoggedIn || !user) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading your account...</p>
      </main>
    );
  }

  const xp = Number(user.xp) || 0;
  const level = Number(user.level) || 1;
  const rating = Number(user.rating) || 0;
  const rank = ratingTitle(rating);
  const nextLevelXp = level * 200;
  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100));
  const displayName = user.fullName || user.username || "Coder";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const joined = formatJoined(user.createdAt);

  const statCards = [
    {
      label: "Problems solved",
      value: String(stats?.solvedProblems ?? 0),
      valueClass: "text-success",
      borderClass: "border-b-success",
    },
    {
      label: `Battles attended · ${xp.toLocaleString()} XP`,
      value: "0",
      valueClass: "text-primary",
      borderClass: "border-b-primary",
    },
    {
      label: "Contests appeared",
      value: "0",
      valueClass: "text-[#8B7CF6]",
      borderClass: "border-b-[#8B7CF6]",
    },
    {
      label: "Rating",
      value: rank,
      valueClass: "text-secondary",
      borderClass: "border-b-secondary",
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      {/* Profile header: real account data only */}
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
                {rank} · {rating} rating
              </span>
              <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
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
            <p className="mt-1 text-xs text-text-muted">{user.email}</p>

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

          <Link
            href="/"
            className="inline-flex h-10 w-fit shrink-0 items-center justify-center rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#8B7CF6] hover:text-[#C4BBFF] sm:text-sm"
          >
            Back to home
          </Link>
        </div>
      </header>

      {/* Stats: real values only, all zero until features exist */}
      <section aria-label="Account statistics" className="space-y-4">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
            Coding Statistics
          </h2>
          <p className="text-xs text-text-muted">
            These numbers fill in as you solve problems and join battles.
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

      {/* Sections that will use real data later */}
      <section aria-label="History and collections" className="space-y-3">
        <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
          History &amp; Collections
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <EmptyCard
            title="Contests"
            text="No contests yet. Contest history will show here after you join one."
          />
          <EmptyCard
            title="Battles"
            text="No battles yet. Your match results will show here."
          />
          <EmptyCard
            title="Saved problems"
            text="No saved problems yet. Bookmark a problem to see it here."
          />
        </div>
      </section>

      {/* Real activity heatmap and streak from saved submissions */}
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
              One square per day. More submissions make it brighter.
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
    </main>
  );
}
