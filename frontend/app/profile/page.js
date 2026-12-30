"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Static mock profile data (aligned with Dashboard, Contests, and Quests).
// Replace with real backend/database data once authentication is connected.
const INITIAL_PROFILE = {
  displayName: "Alex Mercer",
  username: "alex_dev",
  bio: "Competitive programmer focused on graphs, dynamic programming, and clean JavaScript solutions. Aiming for Platinum tier this season.",
  avatarPreset: "pixel",
  customAvatarUrl: "",
  rankTitle: "Gold Coder",
  bestGlobalRank: 142,
  bestContestRank: 64,
  level: 14,
  xp: 2450,
  nextLevelXp: 3000,
};

const AVATAR_PRESETS = [
  { id: "pixel", label: "Pixel Buddy", className: "bg-surface-secondary" },
  { id: "orange", label: "Ember", className: "bg-primary text-background" },
  { id: "turquoise", label: "Mint", className: "bg-success text-background" },
  { id: "purple", label: "Violet", className: "bg-[#8B7CF6] text-background" },
  { id: "yellow", label: "Gold", className: "bg-secondary text-background" },
];

const DIFFICULTY_BREAKDOWN = [
  { label: "Easy", solved: 72, total: 100, barClass: "bg-success", textClass: "text-success" },
  { label: "Medium", solved: 58, total: 120, barClass: "bg-secondary", textClass: "text-secondary" },
  { label: "Hard", solved: 18, total: 60, barClass: "bg-[#FB7185]", textClass: "text-[#FB7185]" },
];

const SUBMISSION_STATS = [
  { label: "Accepted", count: 296, dotClass: "bg-success" },
  { label: "Wrong Answer", count: 78, dotClass: "bg-[#FB7185]" },
  { label: "Time Limit", count: 24, dotClass: "bg-secondary" },
  { label: "Runtime Error", count: 14, dotClass: "bg-primary" },
];

const ACHIEVEMENTS = [
  {
    id: "first-ac",
    title: "First Accepted",
    description: "Submit your first accepted solution in Practice.",
    earned: true,
    current: 1,
    target: 1,
    tag: "Milestone",
  },
  {
    id: "streak-7",
    title: "7-Day Streak",
    description: "Solve at least one problem for 7 consecutive days.",
    earned: true,
    current: 7,
    target: 7,
    tag: "Consistency",
  },
  {
    id: "battle-vet",
    title: "Battle Veteran",
    description: "Compete in 25 ranked coding battles.",
    earned: true,
    current: 32,
    target: 25,
    tag: "Arena",
  },
  {
    id: "contest-starter",
    title: "Contest Competitor",
    description: "Complete 5 rated CodeArena contests.",
    earned: true,
    current: 9,
    target: 5,
    tag: "Contests",
  },
  {
    id: "dp-specialist",
    title: "DP Specialist",
    description: "Complete all 8 nodes in DP Foundations.",
    earned: false,
    current: 5,
    target: 8,
    tag: "Quests",
  },
  {
    id: "top-100",
    title: "Top 100 Coder",
    description: "Reach a global leaderboard rank inside the top 100.",
    earned: false,
    current: 58,
    target: 100,
    progressLabel: "Currently #142 (42 ranks to go)",
    tag: "Ranking",
  },
];

const CONTEST_HISTORY = [
  {
    id: "weekly-47",
    name: "Weekly CodeArena #47",
    date: "Dec 27",
    rank: "#138",
    solved: "3 / 4",
    score: 1420,
    delta: "+28",
  },
  {
    id: "graph-open-5",
    name: "Graph Theory Open #5",
    date: "Dec 20",
    rank: "#64",
    solved: "4 / 4",
    score: 1810,
    delta: "+52",
  },
  {
    id: "weekly-46",
    name: "Weekly CodeArena #46",
    date: "Dec 13",
    rank: "#205",
    solved: "2 / 4",
    score: 1085,
    delta: "-11",
  },
];

const BATTLE_HISTORY = [
  {
    id: "b-1",
    opponent: "maya_codes",
    problem: "LRU Cache",
    result: "WIN",
    duration: "09:14",
    delta: "+24",
  },
  {
    id: "b-2",
    opponent: "priya_dev",
    problem: "Two-Pointer Sum",
    result: "WIN",
    duration: "06:42",
    delta: "+18",
  },
  {
    id: "b-3",
    opponent: "dev_kaito",
    problem: "Word Ladder II",
    result: "LOSS",
    duration: "14:55",
    delta: "-14",
  },
  {
    id: "b-4",
    opponent: "rahul_nair",
    problem: "Coin Change",
    result: "WIN",
    duration: "11:08",
    delta: "+21",
  },
];

const INITIAL_SAVED_PROBLEMS = [
  { id: "shortest-path-grid", title: "Weighted Grid Shortest Path", difficulty: "Medium" },
  { id: "merge-k-sorted-lists", title: "Merge K Sorted Lists", difficulty: "Hard" },
  { id: "group-anagrams", title: "Group Anagrams", difficulty: "Medium" },
];

const COMPLETED_QUESTS = [
  { title: "Solve 2 Medium Problems", xp: "+150 XP", date: "Today" },
  { title: "Review 1 Contest Solution", xp: "+50 XP", date: "Yesterday" },
  { title: "Participate in 1 Contest", xp: "+300 XP", date: "3 days ago" },
];

const MILESTONES = [
  { title: "Reached Gold Tier", detail: "1,482 arena rating", date: "Dec 2026" },
  { title: "100th Problem Solved", detail: "Dynamic Programming", date: "Nov 2026" },
  { title: "21-Day Longest Streak", detail: "Personal record", date: "Oct 2026" },
];

const PLAYGROUND_SNIPPETS = [
  {
    id: "dijkstra-heap",
    title: "Dijkstra Binary Heap Test",
    language: "JavaScript",
    updated: "2h ago",
  },
  {
    id: "sliding-window-bench",
    title: "Sliding Window Benchmark",
    language: "C++",
    updated: "Yesterday",
  },
  {
    id: "lru-cache-draft",
    title: "LRU Cache Map Draft",
    language: "Python",
    updated: "3 days ago",
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Deterministic 52-week heatmap to prevent SSR/client hydration mismatch.
function buildHeatmap() {
  const weeks = [];
  let total = 0;

  for (let week = 0; week < 52; week++) {
    const days = [];
    for (let day = 0; day < 7; day++) {
      const idx = week * 7 + day;
      const isRecent = idx >= 52 * 7 - 12;
      const seed = (week * 13 + day * 29 + week * day * 3) % 27;

      let count = 0;
      if (isRecent) count = 2 + (seed % 4);
      else if (seed > 22) count = 5 + (seed % 4);
      else if (seed > 17) count = 3 + (seed % 2);
      else if (seed > 11) count = 1 + (seed % 2);

      let level = 0;
      if (count >= 6) level = 4;
      else if (count >= 4) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      total += count;
      days.push({
        id: `${week}-${day}`,
        level,
        label: `${count} ${count === 1 ? "submission" : "submissions"} · ${
          MONTHS[Math.floor((week / 52) * 12)]
        } (Wk ${week + 1})`,
      });
    }
    weeks.push(days);
  }

  return { weeks, total };
}

const HEATMAP_LEVELS = [
  "bg-[#1a1533] border-border/50",
  "bg-[#2DD4BF]/25 border-[#2DD4BF]/20",
  "bg-[#2DD4BF]/50 border-[#2DD4BF]/35",
  "bg-[#2DD4BF]/75 border-[#2DD4BF]/50",
  "bg-[#2DD4BF] border-[#2DD4BF]",
];

const HEATMAP = buildHeatmap();

const DIFF_TEXT = {
  Easy: "text-success",
  Medium: "text-secondary",
  Hard: "text-[#FB7185]",
};

function PixelBuddyAvatar({ className = "h-12 w-14" }) {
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

function AvatarDisplay({ profile, sizeClass = "h-20 w-20 text-2xl" }) {
  const preset =
    AVATAR_PRESETS.find((item) => item.id === profile.avatarPreset) ??
    AVATAR_PRESETS[0];

  const initials = profile.displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (profile.customAvatarUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={profile.customAvatarUrl}
        alt={`${profile.displayName} avatar`}
        className={`${sizeClass} shrink-0 rounded-2xl border-2 border-[#8B7CF6]/70 object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${preset.className} flex shrink-0 items-center justify-center rounded-2xl border-2 border-[#8B7CF6]/70 font-brand font-bold`}
    >
      {preset.id === "pixel" ? (
        <PixelBuddyAvatar className="h-[62%] w-[70%]" />
      ) : (
        initials || "U"
      )}
    </div>
  );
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

export default function ProfilePage() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState(INITIAL_PROFILE);
  const [saveNotice, setSaveNotice] = useState("");
  const [savedProblems, setSavedProblems] = useState(INITIAL_SAVED_PROBLEMS);

  // Close Edit Profile modal on Escape
  useEffect(() => {
    if (!editOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setEditOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editOpen]);

  function openEditModal() {
    setDraft(profile);
    setEditOpen(true);
  }

  function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setDraft((prev) => ({ ...prev, customAvatarUrl: previewUrl }));
  }

  function handleSaveProfile(event) {
    event.preventDefault();
    const cleanedName = draft.displayName.trim() || INITIAL_PROFILE.displayName;
    const cleanedUsername =
      draft.username.trim().replace(/^@+/, "") || INITIAL_PROFILE.username;

    setProfile({
      ...draft,
      displayName: cleanedName,
      username: cleanedUsername,
      bio: draft.bio.trim(),
    });
    setEditOpen(false);
    setSaveNotice("Profile updated (local preview).");
    setTimeout(() => setSaveNotice(""), 2500);
  }

  function removeBookmark(problemId) {
    setSavedProblems((prev) => prev.filter((item) => item.id !== problemId));
  }

  const totalSolved = DIFFICULTY_BREAKDOWN.reduce((sum, d) => sum + d.solved, 0);
  const totalSubmissions = SUBMISSION_STATS.reduce((sum, s) => sum + s.count, 0);
  const acceptedCount = SUBMISSION_STATS[0].count;
  const accuracy = ((acceptedCount / totalSubmissions) * 100).toFixed(1);
  const xpPercent = Math.round((profile.xp / profile.nextLevelXp) * 100);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
      {/* A. Profile Header */}
      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <AvatarDisplay profile={profile} />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-secondary/40 bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary">
                  {profile.rankTitle}
                </span>
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                  Level {profile.level}
                </span>
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                  Global #{profile.bestGlobalRank}
                </span>
              </div>

              <h1 className="font-brand mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {profile.displayName}
              </h1>
              <p className="text-xs font-medium text-primary">
                @{profile.username}
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
                {profile.bio}
              </p>

              {/* Level & XP Progress */}
              <div className="mt-4 max-w-md">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-text-muted">
                    Progress to Level {profile.level + 1}
                  </span>
                  <span className="font-semibold tabular-nums text-secondary">
                    {profile.xp.toLocaleString()} /{" "}
                    {profile.nextLevelXp.toLocaleString()} XP ({xpPercent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>

              {saveNotice && (
                <p
                  role="status"
                  className="mt-3 inline-flex rounded-lg border border-success/40 bg-success/15 px-3 py-1 text-xs font-medium text-success"
                >
                  {saveNotice}
                </p>
              )}
            </div>
          </div>

          {/* Actions: Edit Profile + separate Settings page link */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56] sm:text-sm"
            >
              Edit Profile
            </button>
            <Link
              href="/settings"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-[#8B7CF6] hover:text-[#C4BBFF] sm:text-sm"
            >
              Settings
            </Link>
          </div>
        </div>
      </header>

      {/* B. Coding Statistics */}
      <section aria-label="Coding statistics" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Coding Statistics
            </h2>
            <p className="text-xs text-text-muted">
              Problem-solving breakdown, accuracy, streaks, and activity.
            </p>
          </div>
        </div>

        {/* Summary KPI row */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-border border-b-4 border-b-success bg-surface p-4">
            <p className="text-xs text-text-muted">Problems Solved</p>
            <p className="font-brand mt-1 text-2xl font-bold tabular-nums text-success sm:text-3xl">
              {totalSolved}
            </p>
          </div>
          <div className="rounded-2xl border border-border border-b-4 border-b-secondary bg-surface p-4">
            <p className="text-xs text-text-muted">Submission Accuracy</p>
            <p className="font-brand mt-1 text-2xl font-bold tabular-nums text-secondary sm:text-3xl">
              {accuracy}%
            </p>
            <p className="text-[11px] text-text-muted">
              {acceptedCount} of {totalSubmissions} accepted
            </p>
          </div>
          <div className="rounded-2xl border border-border border-b-4 border-b-primary bg-surface p-4">
            <p className="text-xs text-text-muted">Current Streak</p>
            <p className="font-brand mt-1 text-2xl font-bold tabular-nums text-primary sm:text-3xl">
              12d
            </p>
          </div>
          <div className="rounded-2xl border border-border border-b-4 border-b-[#8B7CF6] bg-surface p-4">
            <p className="text-xs text-text-muted">Longest Streak</p>
            <p className="font-brand mt-1 text-2xl font-bold tabular-nums text-[#C4BBFF] sm:text-3xl">
              21d
            </p>
          </div>
        </div>

        {/* Breakdown + Submissions */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
            <h3 className="font-brand text-base font-bold text-foreground">
              Difficulty Breakdown
            </h3>
            <div className="mt-4 space-y-3.5">
              {DIFFICULTY_BREAKDOWN.map((item) => {
                const pct = Math.round((item.solved / item.total) * 100);
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className={`font-semibold ${item.textClass}`}>
                        {item.label}
                      </span>
                      <span className="tabular-nums text-text-muted">
                        <strong className="text-foreground">
                          {item.solved}
                        </strong>{" "}
                        / {item.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                      <div
                        className={`h-full rounded-full ${item.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="font-brand text-base font-bold text-foreground">
                Submission Summary
              </h3>
              <span className="text-xs text-text-muted">
                {totalSubmissions} total
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {SUBMISSION_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-surface-secondary px-3.5 py-3"
                >
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <span className={`h-2 w-2 rounded-full ${stat.dotClass}`} />
                    {stat.label}
                  </div>
                  <p className="font-brand mt-1 text-xl font-bold tabular-nums text-foreground">
                    {stat.count}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coding Activity Heatmap */}
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <h3 className="font-brand text-base font-bold text-foreground">
                Coding Activity
              </h3>
              <p className="text-xs text-text-muted">
                {HEATMAP.total.toLocaleString()} submissions in the last 12
                months
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
              <span>Less</span>
              {HEATMAP_LEVELS.map((cls, index) => (
                <span
                  key={index}
                  className={`h-3 w-3 rounded-[2px] border ${cls}`}
                />
              ))}
              <span>More</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="inline-block min-w-max">
              <div className="mb-1.5 flex pl-8 text-[10px] font-medium text-text-muted">
                {MONTHS.map((month) => (
                  <span key={month} className="w-[65px] shrink-0">
                    {month}
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5">
                <div className="flex w-6 flex-col justify-between py-0.5 text-[10px] text-text-muted">
                  <span className="h-3">&nbsp;</span>
                  <span className="h-3 leading-3">Mon</span>
                  <span className="h-3">&nbsp;</span>
                  <span className="h-3 leading-3">Wed</span>
                  <span className="h-3">&nbsp;</span>
                  <span className="h-3 leading-3">Fri</span>
                  <span className="h-3">&nbsp;</span>
                </div>
                <div className="flex gap-[3px]">
                  {HEATMAP.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[3px]">
                      {week.map((day) => (
                        <div
                          key={day.id}
                          title={day.label}
                          className={`h-3 w-3 rounded-[2px] border ${HEATMAP_LEVELS[day.level]}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Achievements & Badges */}
      <section aria-label="Achievements and badges" className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Achievements &amp; Badges
            </h2>
            <p className="text-xs text-text-muted">
              Earned badges and progress toward locked milestones.
            </p>
          </div>
          <span className="rounded-lg border border-border bg-surface px-3 py-1 text-xs text-text-muted">
            Earned:{" "}
            <strong className="font-semibold text-secondary">
              {ACHIEVEMENTS.filter((a) => a.earned).length} /{" "}
              {ACHIEVEMENTS.length}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((badge) => {
            const pct = Math.min(
              100,
              Math.round((badge.current / badge.target) * 100)
            );

            return (
              <article
                key={badge.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  badge.earned
                    ? "border-secondary/40 bg-surface"
                    : "border-border bg-surface/75 opacity-90"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      badge.earned
                        ? "border-success/40 bg-success/15 text-success"
                        : "border-border bg-surface-secondary text-text-muted"
                    }`}
                  >
                    {!badge.earned && <LockIcon className="h-3 w-3" />}
                    {badge.earned ? "Earned" : "Locked"}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {badge.tag}
                  </span>
                </div>

                <h3 className="font-brand mt-2.5 text-base font-bold text-foreground">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs text-text-muted">
                  {badge.description}
                </p>

                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-text-muted">
                    <span>
                      {badge.progressLabel ??
                        `${Math.min(badge.current, badge.target)} / ${badge.target}`}
                    </span>
                    <span className="tabular-nums text-foreground">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                    <div
                      className={`h-full rounded-full ${
                        badge.earned ? "bg-secondary" : "bg-[#8B7CF6]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* D. Competitive History */}
      <section aria-label="Competitive history" className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Competitive History
            </h2>
            <p className="text-xs text-text-muted">
              Recent contest results, battle matches, and best leaderboard
              rankings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-border bg-surface px-3 py-1 text-text-muted">
              Best Contest Rank:{" "}
              <strong className="font-semibold text-secondary">
                #{profile.bestContestRank}
              </strong>
            </span>
            <span className="rounded-lg border border-border bg-surface px-3 py-1 text-text-muted">
              Best Global Rank:{" "}
              <strong className="font-semibold text-success">
                #{profile.bestGlobalRank}
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Contest Results */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-brand text-base font-bold text-foreground">
                Contests Participated
              </h3>
              <Link
                href="/contests"
                className="text-xs font-medium text-text-muted hover:text-primary"
              >
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-secondary text-[10px] uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="py-2.5 pl-3 pr-2">Contest</th>
                    <th className="py-2.5 px-2 text-right">Rank</th>
                    <th className="py-2.5 px-2 text-right">Solved</th>
                    <th className="py-2.5 pl-2 pr-3 text-right">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {CONTEST_HISTORY.map((contest) => (
                    <tr key={contest.id}>
                      <td className="py-2.5 pl-3 pr-2">
                        <p className="font-medium text-foreground">
                          {contest.name}
                        </p>
                        <p className="text-[10px] text-text-muted">
                          {contest.date} · {contest.score} pts
                        </p>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold text-secondary">
                        {contest.rank}
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums text-foreground">
                        {contest.solved}
                      </td>
                      <td
                        className={`py-2.5 pl-2 pr-3 text-right font-mono font-semibold ${
                          contest.delta.startsWith("+")
                            ? "text-success"
                            : "text-[#FB7185]"
                        }`}
                      >
                        {contest.delta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Battle History */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-brand text-base font-bold text-foreground">
                Battle History
              </h3>
              <Link
                href="/battle"
                className="text-xs font-medium text-text-muted hover:text-primary"
              >
                Battle Arena →
              </Link>
            </div>
            <ul className="space-y-2">
              {BATTLE_HISTORY.map((battle) => {
                const isWin = battle.result === "WIN";
                return (
                  <li
                    key={battle.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isWin
                              ? "bg-success/15 text-success"
                              : "bg-[#FB7185]/15 text-[#FB7185]"
                          }`}
                        >
                          {battle.result}
                        </span>
                        <span className="truncate font-semibold text-foreground">
                          vs {battle.opponent}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-text-muted">
                        {battle.problem} · {battle.duration}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono font-semibold ${
                        isWin ? "text-success" : "text-[#FB7185]"
                      }`}
                    >
                      {battle.delta}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* E. Personal Collection */}
      <section aria-label="Personal collection" className="space-y-3.5">
        <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
          Personal Collection
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Saved Problems */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-brand text-base font-bold text-foreground">
                Saved Problems
              </h3>
              <Link
                href="/practice"
                className="text-xs font-medium text-text-muted hover:text-primary"
              >
                Browse →
              </Link>
            </div>
            {savedProblems.length > 0 ? (
              <ul className="space-y-2">
                {savedProblems.map((problem) => (
                  <li
                    key={problem.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs"
                  >
                    <Link
                      href={`/workspace?problem=${problem.id}`}
                      className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-primary"
                    >
                      {problem.title}
                    </Link>
                    <span
                      className={`shrink-0 font-semibold ${DIFF_TEXT[problem.difficulty]}`}
                    >
                      {problem.difficulty}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeBookmark(problem.id)}
                      aria-label={`Remove ${problem.title} from bookmarks`}
                      className="ml-1 text-text-muted hover:text-[#FB7185]"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-border bg-surface-secondary px-3 py-5 text-center text-xs text-text-muted">
                No saved problems yet.
              </p>
            )}
          </div>

          {/* Completed Quests */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-brand text-base font-bold text-foreground">
                Completed Quests
              </h3>
              <Link
                href="/quests"
                className="text-xs font-medium text-text-muted hover:text-primary"
              >
                Quests →
              </Link>
            </div>
            <ul className="space-y-2">
              {COMPLETED_QUESTS.map((quest) => (
                <li
                  key={quest.title}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {quest.title}
                    </p>
                    <p className="text-[10px] text-text-muted">{quest.date}</p>
                  </div>
                  <span className="shrink-0 font-semibold text-secondary">
                    {quest.xp}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Coding Milestones */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="font-brand mb-3 text-base font-bold text-foreground">
              Coding Milestones
            </h3>
            <ul className="space-y-2">
              {MILESTONES.map((item) => (
                <li
                  key={item.title}
                  className="rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-foreground">
                      {item.title}
                    </p>
                    <span className="text-[10px] text-text-muted">
                      {item.date}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-text-muted">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* F. Coding Playground */}
      <section
        aria-label="Coding Playground"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-success">
              Sandbox Environment
            </p>
            <h2 className="font-brand mt-0.5 text-lg font-bold text-foreground sm:text-xl">
              Coding Playground
            </h2>
            <p className="mt-0.5 text-xs text-text-muted sm:text-sm">
              Experiment freely with algorithms and data structures using your
              existing Workspace.
            </p>
          </div>
          <Link
            href="/workspace?mode=playground"
            className="inline-flex h-10 w-fit shrink-0 items-center justify-center rounded-xl bg-success px-5 text-xs font-bold text-background transition-opacity hover:opacity-90 sm:text-sm"
          >
            Open Playground →
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PLAYGROUND_SNIPPETS.map((snippet) => (
            <Link
              key={snippet.id}
              href={`/workspace?mode=playground&snippet=${snippet.id}`}
              className="rounded-xl border border-border bg-surface-secondary px-4 py-3 text-xs transition-colors hover:border-success/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold text-success">
                  {snippet.language}
                </span>
                <span className="text-[10px] text-text-muted">
                  {snippet.updated}
                </span>
              </div>
              <p className="mt-2 font-semibold text-foreground">
                {snippet.title}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0a1a]/80 p-4 backdrop-blur-sm"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <h2
                id="edit-profile-title"
                className="font-brand text-lg font-bold text-foreground"
              >
                Edit Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted hover:text-foreground"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-5 py-5">
              {/* Avatar preview & picker */}
              <div className="flex flex-wrap items-center gap-4">
                <AvatarDisplay profile={draft} sizeClass="h-16 w-16 text-xl" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-xs font-semibold text-foreground">
                    Profile Avatar
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_PRESETS.map((preset) => {
                      const active =
                        !draft.customAvatarUrl &&
                        draft.avatarPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              avatarPreset: preset.id,
                              customAvatarUrl: "",
                            }))
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-primary bg-primary/20 text-primary"
                              : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <label className="inline-block cursor-pointer text-[11px] font-semibold text-success hover:underline">
                    Upload custom photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-display-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Display Name
                </label>
                <input
                  id="edit-display-name"
                  type="text"
                  value={draft.displayName}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      displayName: event.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-username"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Username
                </label>
                <div className="flex h-10 items-center rounded-xl border border-border bg-surface-secondary px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25">
                  <span className="mr-1 text-sm text-text-muted">@</span>
                  <input
                    id="edit-username"
                    type="text"
                    value={draft.username}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        username: event.target.value,
                      }))
                    }
                    className="w-full bg-transparent text-sm text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label
                    htmlFor="edit-bio"
                    className="font-semibold text-foreground"
                  >
                    Bio
                  </label>
                  <span className="text-[11px] text-text-muted">
                    {draft.bio.length}/160
                  </span>
                </div>
                <textarea
                  id="edit-bio"
                  rows={3}
                  maxLength={160}
                  value={draft.bio}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, bio: event.target.value }))
                  }
                  className="w-full resize-none rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-secondary/40 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
