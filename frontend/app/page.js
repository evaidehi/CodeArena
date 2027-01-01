"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

function ratingTitle(rating) {
  if (rating >= 1900) return "Platinum";
  if (rating >= 1600) return "Gold";
  if (rating >= 1300) return "Silver";
  return "Bronze";
}

export default function Home() {
  const { isLoggedIn, user, stats, loading } = useCurrentUser();
  const router = useRouter();

  // Send logged-out visitors straight to the login page.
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

  // Logged in view: real data from the backend only.
  const xp = Number(user?.xp) || 0;
  const level = Number(user?.level) || 1;
  const rating = Number(user?.rating) || 0;
  const nextLevelXp = level * 200;
  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100));
  const displayName = user?.fullName || user?.username || "Coder";

  const statCards = [
    {
      label: "Problems solved",
      value: String(stats?.solvedProblems ?? 0),
      valueClass: "text-success",
      borderClass: "border-b-success",
    },
    {
      label: "Battles attended",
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
      label: `Rank · ${xp.toLocaleString()} XP`,
      value: ratingTitle(rating),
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
              Level {level} · {rating} rating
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

      {/* Core Stat Cards (real values only) */}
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
          </div>
        ))}
      </section>

      {/* Real streak note from saved submissions */}
      <section className="rounded-2xl border border-border bg-surface p-5 text-sm text-text-muted">
        <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
          Your streak
        </h2>
        <p className="mt-1">
          Current streak:{" "}
          <strong className="font-semibold text-foreground">
            {stats?.currentStreak ?? 0} day
            {(stats?.currentStreak ?? 0) === 1 ? "" : "s"}
          </strong>{" "}
          · Longest streak:{" "}
          <strong className="font-semibold text-foreground">
            {stats?.longestStreak ?? 0} day
            {(stats?.longestStreak ?? 0) === 1 ? "" : "s"}
          </strong>{" "}
          · Total submissions:{" "}
          <strong className="font-semibold text-foreground">
            {stats?.totalSubmissions ?? 0}
          </strong>
        </p>
        <p className="mt-1">
          Submit a solution to grow your streak. See the full activity heatmap
          on your profile page.
        </p>
      </section>
    </main>
  );
}
