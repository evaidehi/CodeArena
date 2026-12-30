"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Static current user data (aligned with the Home Dashboard).
// Replace with real authenticated user data once backend integration is ready.
const CURRENT_USER = {
  name: "Alex",
  level: 14,
  xp: 2450,
};

const CATEGORIES = [
  { key: "Ongoing", label: "Ongoing" },
  { key: "Upcoming", label: "Upcoming" },
  { key: "Past", label: "Past" },
];

// Featured contest data with XP and Level requirements.
const FEATURED_CONTEST = {
  id: "weekly-48",
  title: "Weekly CodeArena #48",
  description:
    "Four rated algorithmic challenges spanning graphs, greedy scheduling, and dynamic programming. Open to all eligible divisions.",
  status: "Upcoming",
  level: "All Levels · Rated",
  dateTime: "Sat, Jan 3 · 08:00 PM IST",
  duration: "90 min",
  participants: 1240,
  minLevel: 10,
  minXp: 1500,
  prizeXp: "+1,000 XP pool",
  // Deterministic starting countdown (17h 48m 45s) to prevent SSR hydration mismatch
  initialCountdownSeconds: 64125,
};

const CONTESTS = [
  {
    id: "live-sprint-19",
    title: "Biweekly Sprint #19",
    description:
      "Fast-paced three-problem round focused on sliding windows, hash maps, and binary search.",
    status: "Ongoing",
    level: "Intermediate",
    dateTime: "Live now · Ends 08:30 PM IST",
    duration: "60 min",
    participants: 684,
    minLevel: 8,
    minXp: 1200,
  },
  {
    id: "grandmaster-blitz-4",
    title: "Elite Grandmaster Blitz #4",
    description:
      "High-tier live contest featuring advanced graph flows, segment trees, and game theory.",
    status: "Ongoing",
    level: "Advanced",
    dateTime: "Live now · Ends 09:30 PM IST",
    duration: "120 min",
    participants: 318,
    minLevel: 18,
    minXp: 3500,
  },
  {
    id: "rookie-clash-11",
    title: "Rookie Warmup Clash #11",
    description:
      "Unrated live session designed for coders practicing arrays, strings, and core loops.",
    status: "Ongoing",
    level: "Beginner",
    dateTime: "Live now · Ends 09:00 PM IST",
    duration: "75 min",
    participants: 412,
    minLevel: 1,
    minXp: 0,
  },
  {
    id: "weekly-48",
    title: "Weekly CodeArena #48",
    description:
      "Our flagship weekly rated round with four balanced problems and full editorial write-ups.",
    status: "Upcoming",
    level: "All Levels",
    dateTime: "Sat, Jan 3 · 08:00 PM IST",
    duration: "90 min",
    participants: 1240,
    minLevel: 10,
    minXp: 1500,
  },
  {
    id: "dp-challenge-6",
    title: "Dynamic Programming Cup",
    description:
      "Tackle state compression, grid transitions, and interval DP across four escalating problems.",
    status: "Upcoming",
    level: "Advanced",
    dateTime: "Tue, Jan 6 · 07:30 PM IST",
    duration: "120 min",
    participants: 618,
    minLevel: 16,
    minXp: 3000,
  },
  {
    id: "starter-round-24",
    title: "Algorithm Starter Round #24",
    description:
      "A friendly weekend contest covering fundamentals with hints unlocked at the halfway mark.",
    status: "Upcoming",
    level: "Beginner",
    dateTime: "Sun, Jan 11 · 10:00 AM IST",
    duration: "60 min",
    participants: 529,
    minLevel: 1,
    minXp: 0,
  },
  {
    id: "weekly-47",
    title: "Weekly CodeArena #47",
    description:
      "Featured shortest-path optimization, monotone stacks, and a tricky tree rerooting finale.",
    status: "Past",
    level: "All Levels",
    dateTime: "Dec 27 · 08:00 PM IST",
    duration: "90 min",
    participants: 1105,
    minLevel: 10,
    minXp: 1500,
  },
  {
    id: "graph-open-5",
    title: "Graph Theory Open #5",
    description:
      "Classic BFS, DFS, DSU, and weighted shortest-path problems scored on speed and accuracy.",
    status: "Past",
    level: "Intermediate",
    dateTime: "Dec 20 · 07:00 PM IST",
    duration: "105 min",
    participants: 892,
    minLevel: 12,
    minXp: 2000,
  },
  {
    id: "winter-cup-2026",
    title: "Winter Invitational Finals",
    description:
      "High-intensity championship round with five original algorithmic problems.",
    status: "Past",
    level: "Advanced",
    dateTime: "Dec 13 · 08:30 PM IST",
    duration: "150 min",
    participants: 740,
    minLevel: 18,
    minXp: 3500,
  },
];

const DEFAULT_LEADERBOARD_KEY = "overall";

const LEADERBOARDS = {
  overall: {
    label: "Season Standings",
    rows: [
      { rank: 1, name: "lin_algo", solved: 4, time: "41:18", score: 1940 },
      { rank: 2, name: "dev_kaito", solved: 4, time: "46:52", score: 1865 },
      { rank: 3, name: "sara_dp", solved: 4, time: "51:09", score: 1790 },
      { rank: 4, name: "maya_codes", solved: 3, time: "38:44", score: 1520 },
      { rank: 5, name: "ravi_cpp", solved: 3, time: "42:10", score: 1475 },
      { rank: 6, name: "nina_py", solved: 3, time: "49:03", score: 1410 },
      { rank: 7, name: "omar_rs", solved: 3, time: "53:27", score: 1365 },
      { rank: 8, name: "priya_dev", solved: 2, time: "29:15", score: 1120 },
      { rank: 9, name: "rahul_nair", solved: 2, time: "34:08", score: 1085 },
      { rank: 10, name: "alex_dev", solved: 2, time: "39:42", score: 1010 },
    ],
  },
  "weekly-47": {
    label: "Weekly CodeArena #47",
    rows: [
      { rank: 1, name: "dev_kaito", solved: 4, time: "44:12", score: 1910 },
      { rank: 2, name: "lin_algo", solved: 4, time: "48:35", score: 1850 },
      { rank: 3, name: "omar_rs", solved: 4, time: "55:19", score: 1760 },
      { rank: 4, name: "sara_dp", solved: 3, time: "39:02", score: 1505 },
      { rank: 5, name: "maya_codes", solved: 3, time: "43:48", score: 1460 },
      { rank: 6, name: "priya_dev", solved: 3, time: "47:11", score: 1405 },
      { rank: 7, name: "nina_py", solved: 2, time: "31:20", score: 1110 },
      { rank: 8, name: "alex_dev", solved: 2, time: "36:54", score: 1045 },
    ],
  },
  "graph-open-5": {
    label: "Graph Theory Open #5",
    rows: [
      { rank: 1, name: "sara_dp", solved: 4, time: "52:04", score: 1880 },
      { rank: 2, name: "ravi_cpp", solved: 4, time: "58:41", score: 1795 },
      { rank: 3, name: "lin_algo", solved: 3, time: "36:29", score: 1560 },
      { rank: 4, name: "dev_kaito", solved: 3, time: "40:15", score: 1515 },
      { rank: 5, name: "rahul_nair", solved: 3, time: "47:50", score: 1430 },
    ],
  },
  "winter-cup-2026": {
    label: "Winter Invitational Finals",
    rows: [
      { rank: 1, name: "lin_algo", solved: 5, time: "98:14", score: 2420 },
      { rank: 2, name: "nina_py", solved: 5, time: "109:42", score: 2310 },
      { rank: 3, name: "maya_codes", solved: 4, time: "87:30", score: 1985 },
      { rank: 4, name: "dev_kaito", solved: 4, time: "94:18", score: 1920 },
      { rank: 5, name: "omar_rs", solved: 4, time: "103:55", score: 1840 },
    ],
  },
};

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

// Checks whether the user meets a contest's minimum level and XP requirement.
function getEligibility(contest, user) {
  const levelsNeeded = Math.max(0, contest.minLevel - user.level);
  const xpNeeded = Math.max(0, contest.minXp - user.xp);
  const eligible = levelsNeeded === 0 && xpNeeded === 0;

  let reason = "";
  if (!eligible) {
    const parts = [];
    if (levelsNeeded > 0) {
      parts.push(
        `reach Level ${contest.minLevel} (+${levelsNeeded} ${
          levelsNeeded === 1 ? "level" : "levels"
        })`
      );
    }
    if (xpNeeded > 0) {
      parts.push(`earn ${xpNeeded.toLocaleString()} more XP`);
    }
    reason = `To participate, ${parts.join(" and ")}.`;
  }

  return { eligible, reason };
}

function splitCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hours = String(Math.floor(safe / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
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
  const [activeCategory, setActiveCategory] = useState("Upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [registeredIds, setRegisteredIds] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(
    FEATURED_CONTEST.initialCountdownSeconds
  );
  const [leaderboardKey, setLeaderboardKey] = useState(DEFAULT_LEADERBOARD_KEY);
  const [leaderboardModalOpen, setLeaderboardModalOpen] = useState(false);

  // Live countdown ticker for upcoming featured contest
  useEffect(() => {
    if (FEATURED_CONTEST.status !== "Upcoming") return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Close full leaderboard modal on Escape
  useEffect(() => {
    if (!leaderboardModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLeaderboardModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [leaderboardModalOpen]);

  function toggleRegistration(contest) {
    const { eligible } = getEligibility(contest, CURRENT_USER);
    if (!eligible) return;

    setRegisteredIds((prev) =>
      prev.includes(contest.id)
        ? prev.filter((id) => id !== contest.id)
        : [...prev, contest.id]
    );
  }

  function handleViewResults(contestId) {
    if (LEADERBOARDS[contestId]) {
      setLeaderboardKey(contestId);
    } else {
      setLeaderboardKey(DEFAULT_LEADERBOARD_KEY);
    }
    setLeaderboardModalOpen(true);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const categoryCounts = {
    Ongoing: CONTESTS.filter((c) => c.status === "Ongoing").length,
    Upcoming: CONTESTS.filter((c) => c.status === "Upcoming").length,
    Past: CONTESTS.filter((c) => c.status === "Past").length,
  };

  const visibleContests = CONTESTS.filter((contest) => {
    const matchesCategory = contest.status === activeCategory;
    const matchesSearch =
      normalizedQuery === "" ||
      contest.title.toLowerCase().includes(normalizedQuery) ||
      contest.description.toLowerCase().includes(normalizedQuery) ||
      contest.level.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  const featuredEligibility = getEligibility(FEATURED_CONTEST, CURRENT_USER);
  const featuredRegistered = registeredIds.includes(FEATURED_CONTEST.id);
  const featuredParticipants =
    FEATURED_CONTEST.participants + (featuredRegistered ? 1 : 0);
  const countdown = splitCountdown(secondsLeft);

  const activeLeaderboard =
    LEADERBOARDS[leaderboardKey] ?? LEADERBOARDS[DEFAULT_LEADERBOARD_KEY];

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
            Compete in rated coding rounds, test your speed under pressure, and
            unlock higher-tier competitions as you level up.
          </p>
        </div>

        {/* Current User Eligibility Profile Chip */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
            Your progress:{" "}
            <strong className="font-semibold text-foreground">
              Level {CURRENT_USER.level}
            </strong>
            <span className="mx-1.5 text-border">|</span>
            <strong className="font-semibold tabular-nums text-secondary">
              {CURRENT_USER.xp.toLocaleString()} XP
            </strong>
          </span>
        </div>
      </header>

      {/* B. Featured Contest Card */}
      <section
        aria-label="Featured contest"
        className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                  STATUS_BADGE[FEATURED_CONTEST.status]
                }`}
              >
                {FEATURED_CONTEST.status === "Ongoing" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                )}
                Featured · {FEATURED_CONTEST.status}
              </span>
              <span className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
                {FEATURED_CONTEST.level}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                  featuredEligibility.eligible
                    ? "border-success/35 bg-success/10 text-success"
                    : "border-[#FB7185]/35 bg-[#FB7185]/10 text-[#FB7185]"
                }`}
              >
                {!featuredEligibility.eligible && (
                  <LockIcon className="h-3 w-3" />
                )}
                Req: Lvl {FEATURED_CONTEST.minLevel} ·{" "}
                {FEATURED_CONTEST.minXp.toLocaleString()} XP
              </span>
            </div>

            <h2 className="font-brand mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {FEATURED_CONTEST.title}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-muted">
              {FEATURED_CONTEST.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-muted">
              <span>
                Starts:{" "}
                <strong className="font-semibold text-foreground">
                  {FEATURED_CONTEST.dateTime}
                </strong>
              </span>
              <span>
                Duration:{" "}
                <strong className="font-semibold text-foreground">
                  {FEATURED_CONTEST.duration}
                </strong>
              </span>
              <span>
                Participants:{" "}
                <strong className="font-semibold tabular-nums text-foreground">
                  {featuredParticipants.toLocaleString()}
                </strong>
              </span>
              <span className="font-semibold text-secondary">
                {FEATURED_CONTEST.prizeXp}
              </span>
            </div>
          </div>

          {/* Countdown + Main Action */}
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:min-w-[235px] lg:flex-col lg:items-stretch">
            {FEATURED_CONTEST.status === "Upcoming" && (
              <div
                aria-label="Countdown to contest start"
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/80 px-4 py-2.5"
              >
                <span className="text-[11px] font-medium uppercase tracking-wide text-text-muted">
                  Starts in
                </span>
                <span className="font-mono text-base font-bold tabular-nums tracking-wider text-foreground">
                  {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                </span>
              </div>
            )}

            {FEATURED_CONTEST.status === "Ongoing" ? (
              featuredEligibility.eligible ? (
                <Link
                  href={`/workspace?contest=${FEATURED_CONTEST.id}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
                >
                  Enter Contest →
                </Link>
              ) : (
                <Link
                  href={`/spectator?contest=${FEATURED_CONTEST.id}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-success/50 bg-success/15 px-6 text-sm font-bold text-success transition-colors duration-150 hover:bg-success/20"
                >
                  Watch Live →
                </Link>
              )
            ) : featuredEligibility.eligible ? (
              <button
                type="button"
                onClick={() => toggleRegistration(FEATURED_CONTEST)}
                aria-pressed={featuredRegistered}
                className={`inline-flex h-11 items-center justify-center rounded-xl px-6 text-sm font-bold transition-colors duration-150 ${
                  featuredRegistered
                    ? "border border-success/50 bg-success/15 text-success hover:bg-success/20"
                    : "bg-primary text-background hover:bg-[#FF9F56]"
                }`}
              >
                {featuredRegistered ? "Registered ✓" : "Register Now"}
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-11 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary px-6 text-sm font-semibold text-text-muted opacity-75"
              >
                <LockIcon className="h-3.5 w-3.5" />
                Locked
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content: Contest Tabs/Cards (left) + Compact Leaderboard Preview (right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          {/* C. Contest Categories + Search */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div
              role="tablist"
              aria-label="Contest categories"
              className="flex flex-wrap gap-1.5 rounded-xl bg-background/70 p-1"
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
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 sm:flex-initial ${
                      isActive
                        ? "bg-primary text-background"
                        : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
                    }`}
                  >
                    <span>{category.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isActive
                          ? "bg-background/20 text-background"
                          : "bg-surface text-text-muted"
                      }`}
                    >
                      {categoryCounts[category.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search contests..."
                aria-label="Search contests"
                className="h-9 w-full rounded-lg border border-border bg-surface-secondary pl-9 pr-3 text-xs text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 sm:text-sm"
              />
            </div>
          </div>

          {/* D. Contest Cards */}
          {visibleContests.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleContests.map((contest) => {
                const levelStyle =
                  LEVEL_STYLES[contest.level] ?? LEVEL_STYLES["All Levels"];
                const { eligible, reason } = getEligibility(
                  contest,
                  CURRENT_USER
                );
                const isRegistered = registeredIds.includes(contest.id);
                const participantCount =
                  contest.participants +
                  (contest.status === "Upcoming" && isRegistered ? 1 : 0);

                return (
                  <article
                    key={contest.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border border-b-4 bg-surface p-5 transition-colors duration-150 ${
                      !eligible && contest.status !== "Past"
                        ? "border-border/80 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87]"
                        : "border-border hover:border-x-[#4B3F87] hover:border-t-[#4B3F87]"
                    } ${levelStyle.cardBorder}`}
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
                          {contest.level}
                        </span>
                      </div>

                      <h3 className="font-brand mt-3 text-lg font-bold tracking-tight text-foreground">
                        {contest.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-[13px]">
                        {contest.description}
                      </p>

                      {/* Schedule, Duration, Participants, Requirement */}
                      <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-border bg-surface-secondary p-3 text-xs">
                        <div className="col-span-2">
                          <dt className="text-[10px] text-text-muted">
                            Schedule
                          </dt>
                          <dd className="mt-0.5 font-medium text-foreground">
                            {contest.dateTime}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-text-muted">
                            Duration
                          </dt>
                          <dd className="mt-0.5 font-semibold text-foreground">
                            {contest.duration}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-text-muted">
                            Participants
                          </dt>
                          <dd className="mt-0.5 font-semibold tabular-nums text-foreground">
                            {participantCount.toLocaleString()}
                          </dd>
                        </div>
                        <div className="col-span-2 flex items-center justify-between gap-2 border-t border-border/70 pt-2">
                          <dt className="text-[10px] uppercase tracking-wide text-text-muted">
                            Requirement
                          </dt>
                          <dd
                            className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                              eligible ? "text-success" : "text-[#FB7185]"
                            }`}
                          >
                            {!eligible && <LockIcon className="h-3 w-3" />}
                            Lvl {contest.minLevel} ·{" "}
                            {contest.minXp.toLocaleString()} XP
                          </dd>
                        </div>
                      </dl>

                      {/* Clear restriction message for ineligible upcoming/ongoing contests */}
                      {!eligible && contest.status !== "Past" && (
                        <div className="mt-3 rounded-lg border border-[#FB7185]/30 bg-[#FB7185]/10 px-3 py-2 text-[11px] leading-snug text-[#FBCFE8]">
                          <span className="font-semibold text-[#FB7185]">
                            Participation locked.
                          </span>{" "}
                          <span className="text-text-muted">{reason}</span>
                          {contest.status === "Ongoing" && (
                            <span className="block pt-0.5 text-success">
                              You can still watch this contest live as a
                              spectator.
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons based on Status + Eligibility */}
                    <div className="border-t border-border/70 pt-3">
                      {contest.status === "Upcoming" &&
                        (eligible ? (
                          <button
                            type="button"
                            onClick={() => toggleRegistration(contest)}
                            aria-pressed={isRegistered}
                            className={`inline-flex h-9 w-full items-center justify-center rounded-xl text-xs font-bold transition-colors duration-150 ${
                              isRegistered
                                ? "border border-success/50 bg-success/15 text-success hover:bg-success/20"
                                : "bg-primary text-background hover:bg-[#FF9F56]"
                            }`}
                          >
                            {isRegistered ? "Registered ✓" : "Register Now"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted opacity-75"
                          >
                            <LockIcon className="h-3.5 w-3.5" />
                            Requires Lvl {contest.minLevel} ·{" "}
                            {contest.minXp.toLocaleString()} XP
                          </button>
                        ))}

                      {contest.status === "Ongoing" &&
                        (eligible ? (
                          <Link
                            href={`/workspace?contest=${contest.id}`}
                            className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-success text-xs font-bold text-background transition-opacity duration-150 hover:opacity-90"
                          >
                            Enter Contest →
                          </Link>
                        ) : (
                          <Link
                            href={`/spectator?contest=${contest.id}`}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-success/50 bg-success/15 text-xs font-bold text-success transition-colors duration-150 hover:bg-success/25"
                          >
                            Watch Live →
                          </Link>
                        ))}

                      {contest.status === "Past" && (
                        <button
                          type="button"
                          onClick={() => handleViewResults(contest.id)}
                          className="inline-flex h-9 w-full items-center justify-center rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-foreground transition-colors duration-150 hover:border-[#8B7CF6] hover:text-[#C4BBFF]"
                        >
                          View Results
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center">
              <p className="font-brand text-base font-bold text-foreground">
                No {activeCategory.toLowerCase()} contests found
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Try a different search keyword or switch tabs.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                Clear search
              </button>
            </div>
          )}
        </section>

        {/* Compact Leaderboard Preview */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-2 pb-3">
              <div>
                <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                  Leaderboard
                </h2>
                <p className="text-[11px] text-text-muted">
                  {activeLeaderboard.label}
                </p>
              </div>
              {leaderboardKey !== DEFAULT_LEADERBOARD_KEY && (
                <button
                  type="button"
                  onClick={() => setLeaderboardKey(DEFAULT_LEADERBOARD_KEY)}
                  className="text-[11px] font-medium text-text-muted transition-colors hover:text-primary"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-secondary text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="py-2.5 pl-3 pr-2">#</th>
                    <th className="py-2.5 px-2">Participant</th>
                    <th className="py-2.5 px-2 text-right">Solved</th>
                    <th className="py-2.5 pl-2 pr-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {activeLeaderboard.rows.slice(0, 5).map((row) => (
                    <tr
                      key={row.rank}
                      className="transition-colors hover:bg-surface-secondary/60"
                    >
                      <td
                        className={`py-2.5 pl-3 pr-2 font-mono font-bold tabular-nums ${getRankColor(
                          row.rank
                        )}`}
                      >
                        {row.rank}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-foreground">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums text-success">
                        {row.solved}
                      </td>
                      <td className="py-2.5 pl-2 pr-3 text-right font-mono font-semibold tabular-nums text-secondary">
                        {row.score.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => setLeaderboardModalOpen(true)}
              className="mt-3.5 inline-flex h-9 w-full items-center justify-center rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
            >
              View Full Leaderboard
            </button>

            <p className="mt-3 text-[11px] text-text-muted">
              Sample data for preview. Spectator mode opens on the separate{" "}
              <Link
                href="/spectator"
                className="font-medium text-success hover:underline"
              >
                Spectator
              </Link>{" "}
              page.
            </p>
          </div>
        </aside>
      </div>

      {/* Full Leaderboard Modal */}
      {leaderboardModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-leaderboard-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0a1a]/80 p-4 backdrop-blur-sm"
          onClick={() => setLeaderboardModalOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Contest Standings
                </p>
                <h2
                  id="full-leaderboard-title"
                  className="font-brand mt-0.5 text-lg font-bold text-foreground"
                >
                  {activeLeaderboard.label}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setLeaderboardModalOpen(false)}
                aria-label="Close leaderboard"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted transition-colors hover:border-primary/50 hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-border bg-surface-secondary text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                    <tr>
                      <th className="py-2.5 pl-4 pr-2">Rank</th>
                      <th className="py-2.5 px-2">Participant</th>
                      <th className="py-2.5 px-2 text-right">Solved</th>
                      <th className="hidden py-2.5 px-2 text-right sm:table-cell">
                        Time
                      </th>
                      <th className="py-2.5 pl-2 pr-4 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {activeLeaderboard.rows.map((row) => (
                      <tr
                        key={row.rank}
                        className="transition-colors hover:bg-surface-secondary/60"
                      >
                        <td
                          className={`py-2.5 pl-4 pr-2 font-mono font-bold tabular-nums ${getRankColor(
                            row.rank
                          )}`}
                        >
                          #{row.rank}
                        </td>
                        <td className="py-2.5 px-2 font-medium text-foreground">
                          {row.name}
                        </td>
                        <td className="py-2.5 px-2 text-right tabular-nums text-success">
                          {row.solved}
                        </td>
                        <td className="hidden py-2.5 px-2 text-right font-mono text-text-muted sm:table-cell">
                          {row.time}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right font-mono font-semibold tabular-nums text-secondary">
                          {row.score.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
