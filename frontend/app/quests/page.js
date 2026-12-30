"use client";

import { useState } from "react";
import Link from "next/link";

// Static mock data for coding quests and milestones.
// Replace with real backend/database data in a future step.
const DAILY_QUESTS = [
  {
    id: "daily-medium-pair",
    title: "Solve 2 Medium Problems",
    description:
      "Complete any two Medium-difficulty problems in Practice with accepted submissions.",
    current: 2,
    target: 2,
    xp: 150,
    href: "/practice",
    actionLabel: "Open Practice",
  },
  {
    id: "daily-challenge",
    title: "Finish the Daily Challenge",
    description:
      "Submit an accepted solution to today's featured Weighted Grid Shortest Path problem.",
    current: 1,
    target: 1,
    xp: 100,
    href: "/workspace",
    actionLabel: "Go to Workspace",
  },
  {
    id: "daily-clean-ac",
    title: "First-Try Accepted",
    description:
      "Pass all test cases on your very first submission without a wrong answer.",
    current: 0,
    target: 1,
    xp: 75,
    href: "/practice",
    actionLabel: "Solve a Problem",
  },
  {
    id: "daily-editorial",
    title: "Review 1 Contest Solution",
    description:
      "Inspect a past contest problem and compare your time complexity with the optimal approach.",
    current: 1,
    target: 1,
    xp: 50,
    href: "/contests",
    actionLabel: "Browse Contests",
  },
];

const WEEKLY_QUESTS = [
  {
    id: "weekly-topics",
    title: "Solve 10 Problems Across 3 Topics",
    description:
      "Build breadth by solving accepted problems from at least three different algorithm categories.",
    current: 10,
    target: 10,
    xp: 400,
    href: "/practice",
    actionLabel: "Open Practice",
  },
  {
    id: "weekly-battles",
    title: "Win 3 Ranked Battles",
    description:
      "Outperform opponents in live 1v1 or squad coding duels inside the Battle Arena.",
    current: 2,
    target: 3,
    xp: 350,
    href: "/battle",
    actionLabel: "Go to Battle",
  },
  {
    id: "weekly-contest",
    title: "Participate in 1 Contest",
    description:
      "Submit at least one solution during any live or rated CodeArena contest round.",
    current: 1,
    target: 1,
    xp: 300,
    href: "/contests",
    actionLabel: "View Contests",
  },
  {
    id: "weekly-streak",
    title: "Maintain a 7-Day Streak",
    description:
      "Submit at least one accepted solution every day for seven consecutive days.",
    current: 5,
    target: 7,
    xp: 500,
    href: "/practice",
    actionLabel: "Keep Streak",
  },
];

const MILESTONE_REWARDS = [
  {
    id: "milestone-3",
    title: "Consistent Coder",
    requiredQuests: 3,
    rewardLabel: "+200 XP · Focus Badge",
    xp: 200,
  },
  {
    id: "milestone-5",
    title: "Problem Solver",
    requiredQuests: 5,
    rewardLabel: "+350 XP · Solver Profile Tag",
    xp: 350,
  },
  {
    id: "milestone-8",
    title: "Arena Challenger",
    requiredQuests: 8,
    rewardLabel: "+600 XP · Streak Freeze Token",
    xp: 600,
  },
  {
    id: "milestone-12",
    title: "Weekly Finisher",
    requiredQuests: 12,
    rewardLabel: "+1,000 XP · Gold Flair",
    xp: 1000,
  },
];

// Previous quests claimed before today (so milestone progress feels realistic)
const PRIOR_CLAIMED_QUESTS = 4;
const INITIAL_CLAIMED_QUEST_IDS = ["daily-editorial"];
const INITIAL_EARNED_XP = 2450;

function CheckIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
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

function QuestCard({ quest, isClaimed, onClaim, accent = "primary" }) {
  const isCompleted = quest.current >= quest.target;
  const percent = Math.min(100, Math.round((quest.current / quest.target) * 100));

  const barColor = isCompleted
    ? "bg-success"
    : accent === "secondary"
      ? "bg-[#8B7CF6]"
      : "bg-primary";

  const statusBadge = isClaimed
    ? "border-border bg-surface-secondary text-text-muted"
    : isCompleted
      ? "border-success/40 bg-success/15 text-success"
      : "border-border bg-background/70 text-text-muted";

  const statusText = isClaimed
    ? "Claimed"
    : isCompleted
      ? "Completed"
      : "In Progress";

  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-2xl border border-b-4 bg-surface p-5 transition-colors duration-150 ${
        isClaimed
          ? "border-border border-b-border/80 opacity-85"
          : isCompleted
            ? "border-border border-b-success hover:border-x-[#4B3F87] hover:border-t-[#4B3F87]"
            : "border-border border-b-primary/70 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87]"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusBadge}`}
          >
            {isClaimed && <CheckIcon className="h-3 w-3" />}
            {statusText}
          </span>
          <span className="rounded-md border border-secondary/35 bg-secondary/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-secondary">
            +{quest.xp} XP
          </span>
        </div>

        <h3 className="font-brand mt-3 text-base font-bold tracking-tight text-foreground sm:text-lg">
          {quest.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-text-muted sm:text-[13px]">
          {quest.description}
        </p>

        {/* Progress Indicator */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-medium text-text-muted">Progress</span>
            <span className="font-semibold tabular-nums text-foreground">
              {quest.current} / {quest.target} ({percent}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-background">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="border-t border-border/70 pt-3">
        {isClaimed ? (
          <button
            type="button"
            disabled
            className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted"
          >
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Reward Claimed
          </button>
        ) : isCompleted ? (
          <button
            type="button"
            onClick={() => onClaim(quest)}
            className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-primary text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
          >
            Claim Reward (+{quest.xp} XP)
          </button>
        ) : (
          <Link
            href={quest.href}
            className="inline-flex h-9 w-full items-center justify-center rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
          >
            {quest.actionLabel} →
          </Link>
        )}
      </div>
    </article>
  );
}

export default function QuestsPage() {
  const [claimedQuestIds, setClaimedQuestIds] = useState(
    INITIAL_CLAIMED_QUEST_IDS
  );
  const [claimedMilestoneIds, setClaimedMilestoneIds] = useState([]);
  const [totalXp, setTotalXp] = useState(INITIAL_EARNED_XP);
  const [lastClaimMessage, setLastClaimMessage] = useState("");

  const allQuests = [...DAILY_QUESTS, ...WEEKLY_QUESTS];
  const completedCount = allQuests.filter((q) => q.current >= q.target).length;
  const overallPercent = Math.round((completedCount / allQuests.length) * 100);

  // Total quests claimed counts toward Milestone Rewards
  const totalClaimedQuests = PRIOR_CLAIMED_QUESTS + claimedQuestIds.length;

  const xpEarnedFromPage =
    allQuests
      .filter((q) => claimedQuestIds.includes(q.id))
      .reduce((sum, q) => sum + q.xp, 0) +
    MILESTONE_REWARDS.filter((m) => claimedMilestoneIds.includes(m.id)).reduce(
      (sum, m) => sum + m.xp,
      0
    );

  const readyQuestsCount = allQuests.filter(
    (q) => q.current >= q.target && !claimedQuestIds.includes(q.id)
  ).length;

  const readyMilestonesCount = MILESTONE_REWARDS.filter(
    (m) =>
      totalClaimedQuests >= m.requiredQuests &&
      !claimedMilestoneIds.includes(m.id)
  ).length;

  const totalReadyCount = readyQuestsCount + readyMilestonesCount;

  function handleClaimQuest(quest) {
    // Prevent claiming the same quest reward more than once
    if (claimedQuestIds.includes(quest.id)) return;
    if (quest.current < quest.target) return;

    setClaimedQuestIds((prev) => [...prev, quest.id]);
    setTotalXp((prev) => prev + quest.xp);
    setLastClaimMessage(`Claimed +${quest.xp} XP from "${quest.title}".`);
  }

  function handleClaimMilestone(milestone) {
    // Prevent claiming the same milestone reward more than once
    if (claimedMilestoneIds.includes(milestone.id)) return;
    if (totalClaimedQuests < milestone.requiredQuests) return;

    setClaimedMilestoneIds((prev) => [...prev, milestone.id]);
    setTotalXp((prev) => prev + milestone.xp);
    setLastClaimMessage(
      `Claimed milestone "${milestone.title}" (+${milestone.xp} XP).`
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-5 sm:px-6 sm:py-6">
      {/* A. Header */}
      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Coding Goals
            </p>
            <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Quests
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-text-muted">
              Complete daily and weekly coding goals to earn XP, build
              consistency, and unlock milestone rewards that help you qualify
              for higher-tier contests.
            </p>

            {lastClaimMessage && (
              <p
                role="status"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-success/40 bg-success/15 px-3 py-1.5 text-xs font-medium text-success"
              >
                <CheckIcon className="h-3.5 w-3.5" />
                {lastClaimMessage}
              </p>
            )}
          </div>

          {/* Summary Progress Panel */}
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto lg:min-w-[380px]">
            <div className="rounded-xl border border-border bg-surface p-3.5">
              <p className="text-[11px] text-text-muted">Quest Progress</p>
              <p className="font-brand mt-1 text-xl font-bold tabular-nums text-foreground">
                {completedCount} / {allQuests.length}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-success"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface p-3.5">
              <p className="text-[11px] text-text-muted">Total XP</p>
              <p className="font-brand mt-1 text-xl font-bold tabular-nums text-secondary">
                {totalXp.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] tabular-nums text-text-muted">
                +{xpEarnedFromPage} claimed
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-border bg-surface p-3.5 sm:col-span-1">
              <p className="text-[11px] text-text-muted">Ready to Claim</p>
              <p
                className={`font-brand mt-1 text-xl font-bold tabular-nums ${
                  totalReadyCount > 0 ? "text-primary" : "text-text-muted"
                }`}
              >
                {totalReadyCount}
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                {totalReadyCount === 1 ? "reward" : "rewards"} waiting
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* B. Daily Quests */}
      <section aria-label="Daily quests" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Daily Quests
            </h2>
            <p className="text-xs text-text-muted">
              Short daily goals to keep your coding streak sharp.
            </p>
          </div>
          <span className="rounded-lg border border-border bg-surface px-3 py-1 font-mono text-xs text-text-muted">
            Resets in{" "}
            <strong className="font-semibold text-foreground">08h 42m</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DAILY_QUESTS.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              isClaimed={claimedQuestIds.includes(quest.id)}
              onClaim={handleClaimQuest}
              accent="primary"
            />
          ))}
        </div>
      </section>

      {/* C. Weekly Quests */}
      <section aria-label="Weekly quests" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Weekly Quests
            </h2>
            <p className="text-xs text-text-muted">
              Larger weekly objectives with higher XP payouts.
            </p>
          </div>
          <span className="rounded-lg border border-border bg-surface px-3 py-1 font-mono text-xs text-text-muted">
            Resets in{" "}
            <strong className="font-semibold text-foreground">3d 14h</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
          {WEEKLY_QUESTS.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              isClaimed={claimedQuestIds.includes(quest.id)}
              onClaim={handleClaimQuest}
              accent="secondary"
            />
          ))}
        </div>
      </section>

      {/* D. Milestone Rewards */}
      <section aria-label="Milestone rewards" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Milestone Rewards
            </h2>
            <p className="text-xs text-text-muted">
              Claim completed quests above to unlock bonus milestone rewards.
            </p>
          </div>
          <span className="rounded-lg border border-border bg-surface px-3 py-1 text-xs text-text-muted">
            Claimed this cycle:{" "}
            <strong className="font-semibold tabular-nums text-foreground">
              {totalClaimedQuests} quests
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MILESTONE_REWARDS.map((milestone) => {
            const isUnlocked = totalClaimedQuests >= milestone.requiredQuests;
            const isClaimed = claimedMilestoneIds.includes(milestone.id);
            const progress = Math.min(
              100,
              Math.round((totalClaimedQuests / milestone.requiredQuests) * 100)
            );
            const remaining = Math.max(
              0,
              milestone.requiredQuests - totalClaimedQuests
            );

            return (
              <article
                key={milestone.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border border-b-4 bg-surface p-5 transition-colors duration-150 ${
                  isClaimed
                    ? "border-border border-b-border/80 opacity-85"
                    : isUnlocked
                      ? "border-secondary/45 border-b-secondary"
                      : "border-border border-b-[#4B3F87]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        isClaimed
                          ? "border-border bg-surface-secondary text-text-muted"
                          : isUnlocked
                            ? "border-success/40 bg-success/15 text-success"
                            : "border-border bg-background/70 text-text-muted"
                      }`}
                    >
                      {isClaimed ? (
                        <>
                          <CheckIcon className="h-3 w-3" />
                          Claimed
                        </>
                      ) : isUnlocked ? (
                        "Unlocked"
                      ) : (
                        <>
                          <LockIcon className="h-3 w-3" />
                          Locked
                        </>
                      )}
                    </span>

                    <span className="text-[11px] font-semibold tabular-nums text-text-muted">
                      {milestone.requiredQuests} quests
                    </span>
                  </div>

                  <h3 className="font-brand mt-3 text-base font-bold text-foreground">
                    {milestone.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-secondary">
                    {milestone.rewardLabel}
                  </p>

                  <div className="mt-3.5">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-text-muted">
                      <span>Requirement</span>
                      <span className="tabular-nums text-foreground">
                        {Math.min(totalClaimedQuests, milestone.requiredQuests)} /{" "}
                        {milestone.requiredQuests}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isUnlocked ? "bg-secondary" : "bg-[#8B7CF6]"
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/70 pt-3">
                  {isClaimed ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted"
                    >
                      <CheckIcon className="h-3.5 w-3.5 text-success" />
                      Reward Claimed
                    </button>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => handleClaimMilestone(milestone)}
                      className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-secondary text-xs font-bold text-background transition-opacity duration-150 hover:opacity-90"
                    >
                      Claim Reward
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted opacity-80"
                    >
                      <LockIcon className="h-3 w-3" />
                      {remaining} more {remaining === 1 ? "quest" : "quests"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <p className="text-[11px] text-text-muted">
        Sample quest data for frontend preview. Progress and reward claims reset
        when you refresh the page until backend persistence is connected.
      </p>
    </main>
  );
}
