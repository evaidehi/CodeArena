import Link from "next/link";

// Static sample data matching the simplified CodeArena dashboard design.
// Replace with real backend data when ready.
const user = {
  name: "Alex",
  level: 14,
  rankTitle: "GOLD CODER",
  rank: "Gold",
  xp: 2450,
  nextLevelXp: 3000,
};

const stats = [
  {
    label: "Problems solved",
    value: "148",
    valueClass: "text-success",
    borderClass: "border-b-success",
  },
  {
    label: "Battles attended",
    value: "32",
    valueClass: "text-primary",
    borderClass: "border-b-primary",
  },
  {
    label: "Contests appeared",
    value: "9",
    valueClass: "text-[#8B7CF6]",
    borderClass: "border-b-[#8B7CF6]",
  },
  {
    label: `Rank · ${user.xp.toLocaleString()} XP`,
    value: user.rank,
    valueClass: "text-secondary",
    borderClass: "border-b-secondary",
  },
];

// Last 14 days (oldest -> today). First 2 inactive, last 12 active.
const streakDays = [
  { cx: 20, cy: 75, active: false },
  { cx: 63, cy: 45, active: false },
  { cx: 106, cy: 75, active: true },
  { cx: 149, cy: 45, active: true },
  { cx: 192, cy: 75, active: true },
  { cx: 235, cy: 45, active: true },
  { cx: 278, cy: 75, active: true },
  { cx: 321, cy: 45, active: true },
  { cx: 364, cy: 75, active: true },
  { cx: 407, cy: 45, active: true },
  { cx: 450, cy: 75, active: true },
  { cx: 493, cy: 45, active: true },
  { cx: 536, cy: 75, active: true },
  { cx: 579, cy: 45, active: true },
];

const friends = [
  {
    name: "Priya",
    initial: "P",
    activity: "Practicing Arrays",
    status: "Online",
    avatarClass: "bg-success text-background",
    statusClass: "text-success",
  },
  {
    name: "Rahul",
    initial: "R",
    activity: "LRU Cache · 1v1 Duel",
    status: "In battle",
    avatarClass: "bg-primary text-background",
    statusClass: "text-primary",
    href: "/spectator",
  },
  {
    name: "Sneha",
    initial: "S",
    activity: "Last active 2h ago",
    status: "Offline",
    avatarClass: "bg-secondary text-background",
    statusClass: "text-text-muted",
  },
];

const dailyChallenge = {
  title: "Weighted Grid Shortest Path",
  topic: "Graphs · Dijkstra",
  difficulty: "Medium",
  xp: "+150 XP",
  resetsIn: "08h 42m",
};

const upcomingContest = {
  title: "Weekly CodeArena #48",
  format: "4 problems · 90 min",
  registered: "1,240 joined",
  startsIn: "17h 48m",
  prize: "+1,000 XP pool",
};

const activeQuest = {
  title: "DP Foundations",
  next: "Memoized Grid Paths",
  completed: 5,
  total: 8,
  reward: "+300 XP",
};

function PixelBuddy({ className = "h-16 w-[72px]", ...props }) {
  return (
    <svg
      viewBox="0 0 8 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Ears */}
      <rect x="0" y="0" width="1.02" height="1.02" fill="#FDBA4D" />
      <rect x="7" y="0" width="1.02" height="1.02" fill="#FDBA4D" />
      <rect x="0" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="1" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="6" y="1" width="1.02" height="1.02" fill="#FF9F43" />
      <rect x="7" y="1" width="1.02" height="1.02" fill="#FF9F43" />

      {/* Forehead */}
      <rect x="0" y="2" width="8" height="1.02" fill="#8B7CF6" />

      {/* Face & Eyes */}
      <rect x="0" y="3" width="1.02" height="1.02" fill="#8B7CF6" />
      <rect x="1" y="3" width="2.02" height="1.02" fill="#FACC15" />
      <rect x="3" y="3" width="2.02" height="1.02" fill="#8B7CF6" />
      <rect x="5" y="3" width="2.02" height="1.02" fill="#FACC15" />
      <rect x="7" y="3" width="1.02" height="1.02" fill="#8B7CF6" />

      {/* Lower Face */}
      <rect x="0" y="4" width="8" height="1.02" fill="#7C6CF0" />

      {/* Feet */}
      <rect x="0" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="3" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="6" y="5" width="2.02" height="1.02" fill="#FF8B35" />
      <rect x="1" y="6" width="1.02" height="1.02" fill="#EA580C" />
      <rect x="6" y="6" width="1.02" height="1.02" fill="#EA580C" />
    </svg>
  );
}

export default function Home() {
  const xpPercent = Math.round((user.xp / user.nextLevelXp) * 100);
  const trailPoints = streakDays.map((d) => `${d.cx},${d.cy}`).join(" ");

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:py-6">
      {/* 1. Welcome Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border-2 border-[#8B7CF6]/80 bg-surface-secondary p-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 sm:p-5 lg:flex-nowrap lg:gap-6 lg:p-6">
        <div className="flex w-full items-center gap-4 sm:flex-1 sm:gap-5">
          <PixelBuddy className="h-12 w-14 shrink-0 sm:h-14 sm:w-16 lg:h-[63px] lg:w-[72px]" />

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary sm:text-xs sm:tracking-[0.16em]">
              Level {user.level} · {user.rankTitle}
            </p>
            <h1 className="font-brand mt-1 text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-[34px]">
              Welcome back, {user.name}!
            </h1>
            <p className="mt-1 text-xs text-text-muted sm:text-sm">
              {user.xp.toLocaleString()} / {user.nextLevelXp.toLocaleString()} XP
              to Level {user.level + 1}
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
            href="/battle"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56] sm:h-11 sm:px-5 sm:text-sm"
          >
            Start a battle
          </Link>
          <Link
            href="/workspace"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-foreground/70 bg-transparent px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary sm:h-11 sm:px-5 sm:text-sm"
          >
            Daily challenge
          </Link>
        </div>
      </section>

      {/* 2. Four Core Stat Cards */}
      <section
        aria-label="Key statistics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
      >
        {stats.map((stat) => (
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

      {/* 3. Streak Trail + Friends */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Your Streak Trail */}
        <section className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 sm:p-5 lg:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                Your streak trail
              </h2>
              <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                12-day active streak
              </span>
            </div>

            <svg
              viewBox="0 0 600 95"
              className="block h-auto w-full"
              role="img"
              aria-label="Coding streak trail showing activity on the last 12 of 14 days"
            >
              <polyline
                points={trailPoints}
                fill="none"
                stroke="#4B3F87"
                strokeWidth="3"
                strokeDasharray="4 5"
              />

              {streakDays.map((day, index) => (
                <circle
                  key={index}
                  cx={day.cx}
                  cy={day.cy}
                  r="11"
                  fill={day.active ? "#FF8B35" : "#352C61"}
                />
              ))}

              {/* Pixel Buddy perched on today's node */}
              <PixelBuddy x="562" y="2" width="34" height="30" className="" />
            </svg>

            <div className="mt-2 flex items-center justify-between text-[11px] text-text-muted sm:text-xs">
              <span>14 days ago</span>
              <span>Today</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3 text-xs text-text-muted">
            <span className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1">
              Active:{" "}
              <strong className="font-semibold text-foreground">12/14 days</strong>
            </span>
            <span className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1">
              Best:{" "}
              <strong className="font-semibold text-primary">21 days</strong>
            </span>
            <span className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1">
              Today:{" "}
              <strong className="font-semibold text-success">Completed</strong>
            </span>
          </div>
        </section>

        {/* Friends */}
        <section className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 sm:p-5 lg:col-span-5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3">
              <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                Friends
              </h2>
              <Link
                href="/community"
                className="text-xs font-medium text-text-muted transition-colors hover:text-primary"
              >
                View all →
              </Link>
            </div>

            <ul className="divide-y divide-border/70">
              {friends.map((friend) => (
                <li
                  key={friend.name}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-1 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${friend.avatarClass}`}
                    >
                      {friend.initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {friend.name}
                      </p>
                      <p className="truncate text-[11px] text-text-muted">
                        {friend.activity}
                      </p>
                    </div>
                  </div>

                  {friend.href ? (
                    <Link
                      href={friend.href}
                      className={`shrink-0 rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 text-xs font-semibold transition-colors hover:bg-primary/20 ${friend.statusClass}`}
                    >
                      Watch
                    </Link>
                  ) : (
                    <span
                      className={`shrink-0 text-xs font-semibold ${friend.statusClass}`}
                    >
                      {friend.status}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* 4. Quick Jump Cards: Daily Challenge, Upcoming Contest, Active Quest */}
      <section
        aria-label="Up next"
        className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {/* Daily Challenge */}
        <article className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-primary/50 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-primary">
                Daily Challenge
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 font-medium text-secondary">
                {dailyChallenge.difficulty}
              </span>
            </div>
            <h3 className="font-brand mt-2 text-base font-bold text-foreground sm:text-lg">
              {dailyChallenge.title}
            </h3>
            <p className="mt-0.5 text-xs text-text-muted">
              {dailyChallenge.topic} · Resets in {dailyChallenge.resetsIn}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
            <span className="font-semibold text-secondary">
              {dailyChallenge.xp}
            </span>
            <Link
              href="/workspace"
              className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
            >
              Solve →
            </Link>
          </div>
        </article>

        {/* Upcoming Contest */}
        <article className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-secondary/50 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-secondary">
                Upcoming Contest
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 font-mono font-medium text-foreground">
                In {upcomingContest.startsIn}
              </span>
            </div>
            <h3 className="font-brand mt-2 text-base font-bold text-foreground sm:text-lg">
              {upcomingContest.title}
            </h3>
            <p className="mt-0.5 text-xs text-text-muted">
              {upcomingContest.format} · {upcomingContest.registered}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
            <span className="font-semibold text-secondary">
              {upcomingContest.prize}
            </span>
            <Link
              href="/contests"
              className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
            >
              Register →
            </Link>
          </div>
        </article>

        {/* Active Quest */}
        <article className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-success/50 sm:p-5 md:col-span-2 lg:col-span-1">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-success">
                Active Quest
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 font-semibold tabular-nums text-foreground">
                {activeQuest.completed}/{activeQuest.total}
              </span>
            </div>
            <h3 className="font-brand mt-2 text-base font-bold text-foreground sm:text-lg">
              {activeQuest.title}
            </h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Next: {activeQuest.next}
            </p>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-success"
                style={{
                  width: `${Math.round((activeQuest.completed / activeQuest.total) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
            <span className="font-semibold text-secondary">
              {activeQuest.reward}
            </span>
            <Link
              href="/quests"
              className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
            >
              Resume →
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
