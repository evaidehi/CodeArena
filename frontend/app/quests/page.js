"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken, updateStoredUser } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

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

function QuestCard({ quest, onClaim, claimingId, isLoggedIn, accent = "primary" }) {
  const isClaimed = quest.status === "Claimed";
  const isCompleted = quest.status === "Completed" || quest.current >= quest.target;
  const percent = Math.min(100, Math.round((quest.current / Math.max(1, quest.target)) * 100));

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

  const actionHref =
    quest.code.startsWith("daily_community")
      ? "/community"
      : quest.code.includes("battle") || quest.code.includes("coop")
        ? "/battle"
        : quest.code === "daily_challenge"
          ? "/practice"
          : "/practice";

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
            +{quest.xpReward} XP
          </span>
        </div>

        <h3 className="font-brand mt-3 text-base font-bold tracking-tight text-foreground sm:text-lg">
          {quest.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-sm">
          {quest.description}
        </p>
      </div>

      <div className="space-y-3 border-t border-border/80 pt-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-text-muted">Progress</span>
            <span className="font-semibold tabular-nums text-foreground">
              {quest.current} / {quest.target}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-background">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {isClaimed ? (
          <button
            type="button"
            disabled
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary px-4 text-xs font-semibold text-text-muted"
          >
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Reward Claimed
          </button>
        ) : isCompleted && isLoggedIn ? (
          <button
            type="button"
            disabled={claimingId === quest.id}
            onClick={() => onClaim(quest.id)}
            className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56] disabled:opacity-60 sm:text-sm"
          >
            {claimingId === quest.id ? "Claiming..." : "Claim Reward"}
          </button>
        ) : (
          <Link
            href={isLoggedIn ? actionHref : "/login"}
            className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-border bg-surface-secondary px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary sm:text-sm"
          >
            {isLoggedIn ? "Go to Arena" : "Log in to track"}
          </Link>
        )}
      </div>
    </article>
  );
}

function formatResetCountdown(resetsAtIso) {
  if (!resetsAtIso) return "--:--:--";
  const diffSec = Math.max(0, Math.floor((new Date(resetsAtIso).getTime() - Date.now()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
  const s = String(diffSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function QuestsPage() {
  const { isLoggedIn, user } = useCurrentUser();
  const [dailyQuests, setDailyQuests] = useState([]);
  const [weeklyQuests, setWeeklyQuests] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [dailyBonus, setDailyBonus] = useState({ xp: 25, eligible: false, claimed: false });
  const [resetsAt, setResetsAt] = useState(null);
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [claimingBonus, setClaimingBonus] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resetsAt) return;
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [resetsAt]);

  const loadQuests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const [qData, dcData] = await Promise.all([
        apiRequest("/api/quests", { token: token || undefined }),
        apiRequest("/api/quests/daily-challenge", { token: token || undefined }),
      ]);
      setDailyQuests(Array.isArray(qData.daily) ? qData.daily : []);
      setWeeklyQuests(Array.isArray(qData.weekly) ? qData.weekly : []);
      setMilestones(Array.isArray(qData.milestones) ? qData.milestones : []);
      setDailyBonus(qData.dailyBonus || { xp: 25, eligible: false, claimed: false });
      setResetsAt(qData.resetsAt || dcData.challenge?.resetsAt || null);
      setDailyChallenge(dcData.challenge || null);
    } catch (err) {
      setError(err.message || "Could not load quests.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleClaimDailyBonus() {
    const token = getToken();
    if (!token) return;
    setClaimingBonus(true);
    setFeedback("");
    setError("");
    try {
      const res = await apiRequest("/api/quests/daily-bonus", {
        method: "POST",
        token,
      });
      setFeedback(`Claimed +${res.xpAwarded} XP Daily All-3 Bonus!`);
      const me = await apiRequest("/api/auth/me", { token }).catch(() => null);
      if (me?.user) {
        updateStoredUser(me.user);
      }
      await loadQuests();
    } catch (err) {
      setError(err.message || "Could not claim daily bonus.");
    } finally {
      setClaimingBonus(false);
    }
  }

  useEffect(() => {
    loadQuests();
  }, [loadQuests, isLoggedIn]);

  async function handleClaim(questId) {
    const token = getToken();
    if (!token) return;
    setClaimingId(questId);
    setFeedback("");
    setError("");
    try {
      const res = await apiRequest(`/api/quests/${questId}/claim`, {
        method: "POST",
        token,
      });
      setFeedback(`Claimed +${res.xpAwarded} XP!`);
      const me = await apiRequest("/api/auth/me", { token }).catch(() => null);
      if (me?.user) {
        updateStoredUser(me.user);
      }
      await loadQuests();
    } catch (err) {
      setError(err.message || "Could not claim reward.");
    } finally {
      setClaimingId(null);
    }
  }

  // eslint-disable-next-line no-unused-vars
  const _tick = tick;
  const allQuests = [...dailyQuests, ...weeklyQuests];
  const completedCount = allQuests.filter((q) => q.current >= q.target).length;
  const claimedCount = allQuests.filter((q) => q.status === "Claimed").length;
  const readyToClaim = [...allQuests, ...milestones].filter(
    (q) => q.status === "Completed"
  ).length;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-5 sm:gap-7 sm:px-6 sm:py-6">
      {/* Header */}
      <header className="rounded-2xl border-2 border-[#8B7CF6]/70 bg-surface-secondary p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-brand text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Quests
            </h1>
            <p className="mt-1.5 text-sm text-text-muted">
              Complete daily and weekly coding goals from real Practice, Battle, and
              Daily Challenge submissions, then claim XP rewards.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[360px]">
            <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5">
              <p className="text-[11px] text-text-muted">Your XP</p>
              <p className="font-brand mt-0.5 text-lg font-bold tabular-nums text-secondary sm:text-xl">
                {(Number(user?.xp) || 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5">
              <p className="text-[11px] text-text-muted">Completed</p>
              <p className="font-brand mt-0.5 text-lg font-bold tabular-nums text-success sm:text-xl">
                {completedCount}/{allQuests.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5">
              <p className="text-[11px] text-text-muted">Ready</p>
              <p className="font-brand mt-0.5 text-lg font-bold tabular-nums text-primary sm:text-xl">
                {readyToClaim}
              </p>
            </div>
          </div>
        </div>
      </header>

      {feedback && (
        <div className="rounded-xl border border-success/45 bg-success/15 px-4 py-2.5 text-xs font-semibold text-success">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/15 px-4 py-2.5 text-xs font-semibold text-[#FB7185]">
          {error}
        </div>
      )}

      {/* Today's Daily Challenge */}
      {dailyChallenge && (
        <section
          aria-label="Daily challenge"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/50 bg-surface p-5"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-primary/40 bg-primary/15 px-2 py-0.5 font-bold text-primary">
                Daily Challenge · {dailyChallenge.challengeDate}
              </span>
              <span className="rounded-md border border-secondary/40 bg-secondary/15 px-2 py-0.5 font-semibold text-secondary">
                +40 XP via Daily Quest
              </span>
              {dailyChallenge.solvedToday && (
                <span className="rounded-md border border-success/40 bg-success/15 px-2 py-0.5 font-semibold text-success">
                  Solved Today ✓
                </span>
              )}
            </div>
            <h2 className="font-brand mt-2 text-lg font-bold text-foreground">
              {dailyChallenge.problem.title}
            </h2>
            <p className="mt-0.5 text-xs text-text-muted">
              {dailyChallenge.problem.difficulty} · {dailyChallenge.problem.topic} · Resets at midnight IST
            </p>
          </div>
          <Link
            href={`/workspace?problem=${encodeURIComponent(dailyChallenge.problem.slug)}`}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-background hover:bg-[#FF9F56]"
          >
            {dailyChallenge.solvedToday ? "Review Problem →" : "Solve Daily Challenge →"}
          </Link>
        </section>
      )}

      {loading ? (
        <p className="text-sm text-text-muted">Loading quests...</p>
      ) : (
        <>
          {/* Daily Quests */}
          <section aria-label="Daily quests" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
                  Daily Quests
                </h2>
                <p className="text-xs text-text-muted sm:text-sm">
                  3 daily challenges (20 / 40 / 30 XP) · Resets in{" "}
                  <strong className="font-mono text-primary">
                    {formatResetCountdown(resetsAt)}
                  </strong>{" "}
                  (midnight IST)
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-text-muted">
                  {dailyQuests.filter((q) => q.status === "Claimed").length}/{dailyQuests.length} claimed
                </span>
                {isLoggedIn && (
                  dailyBonus.claimed ? (
                    <span className="rounded-lg border border-success/40 bg-success/15 px-3 py-1.5 text-xs font-semibold text-success">
                      All-3 Bonus (+{dailyBonus.xp} XP) Claimed ✓
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!dailyBonus.eligible || claimingBonus}
                      onClick={handleClaimDailyBonus}
                      className="rounded-lg bg-secondary px-3.5 py-1.5 text-xs font-bold text-background hover:opacity-90 disabled:opacity-45"
                    >
                      {claimingBonus
                        ? "Claiming..."
                        : `Claim +${dailyBonus.xp} XP All-3 Bonus`}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dailyQuests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onClaim={handleClaim}
                  claimingId={claimingId}
                  isLoggedIn={isLoggedIn}
                  accent="primary"
                />
              ))}
            </div>
          </section>

          {/* Weekly Quests */}
          <section aria-label="Weekly quests" className="space-y-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
                  Weekly Quests
                </h2>
                <p className="text-xs text-text-muted sm:text-sm">
                  Larger weekly goals across Practice, Battles, and Streaks.
                </p>
              </div>
              <span className="text-xs font-semibold text-text-muted">
                {weeklyQuests.filter((q) => q.status === "Claimed").length}/{weeklyQuests.length} claimed
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {weeklyQuests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onClaim={handleClaim}
                  claimingId={claimingId}
                  isLoggedIn={isLoggedIn}
                  accent="secondary"
                />
              ))}
            </div>
          </section>

          {/* Milestone Rewards */}
          <section aria-label="Milestone rewards" className="space-y-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
                  Milestone Rewards
                </h2>
                <p className="text-xs text-text-muted sm:text-sm">
                  Claimed quests so far: <strong className="text-foreground">{claimedCount}</strong> (lifetime milestones unlock automatically as you claim quests).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {milestones.map((m) => {
                const isClaimed = m.status === "Claimed";
                const isUnlocked = m.status === "Completed" || isClaimed;
                const percent = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));

                return (
                  <article
                    key={m.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border border-b-4 bg-surface p-5 ${
                      isClaimed
                        ? "border-border border-b-border/80 opacity-85"
                        : isUnlocked
                          ? "border-border border-b-success"
                          : "border-border border-b-[#8B7CF6]/50"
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
                          {isClaimed ? <CheckIcon className="h-3 w-3" /> : !isUnlocked && <LockIcon className="h-3 w-3" />}
                          {isClaimed ? "Claimed" : isUnlocked ? "Unlocked" : "Locked"}
                        </span>
                        <span className="rounded-md border border-secondary/35 bg-secondary/10 px-2 py-0.5 text-[11px] font-semibold text-secondary">
                          {m.rewardLabel}
                        </span>
                      </div>

                      <h3 className="font-brand mt-3 text-base font-bold text-foreground">
                        {m.title}
                      </h3>
                      <p className="mt-1 text-xs text-text-muted">{m.description}</p>
                    </div>

                    <div className="space-y-3 border-t border-border/80 pt-3">
                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-text-muted">Quests claimed</span>
                          <span className="font-semibold tabular-nums text-foreground">
                            {m.current} / {m.target}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                          <div
                            className={`h-full rounded-full ${isUnlocked ? "bg-success" : "bg-[#8B7CF6]"}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      {isClaimed ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted"
                        >
                          <CheckIcon className="h-3.5 w-3.5 text-success" />
                          Reward Claimed
                        </button>
                      ) : isUnlocked && isLoggedIn ? (
                        <button
                          type="button"
                          disabled={claimingId === m.id}
                          onClick={() => handleClaim(m.id)}
                          className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
                        >
                          {claimingId === m.id ? "Claiming..." : "Claim Reward"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-text-muted"
                        >
                          <LockIcon className="h-3.5 w-3.5" />
                          Locked
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
