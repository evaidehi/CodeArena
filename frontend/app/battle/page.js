"use client";

import { useState } from "react";
import Link from "next/link";
import CreateRoomModal from "@/components/CreateRoomModal";

const STATUS_FILTERS = ["All", "Live", "Upcoming", "Ended"];

// Static mock data for the Battle Arena.
// Real-time multiplayer & backend sync are not connected yet.
const FEATURED_BATTLE = {
  id: "graph-rush-48",
  title: "Shortest Path Showdown",
  description:
    "Race head-to-head to optimize Dijkstra and BFS variations across weighted grids before the clock hits zero.",
  status: "Live",
  players: 28,
  maxPlayers: 32,
  timeRemaining: "18:42 left",
  difficulty: "Medium",
  topic: "Graphs",
  prizeXp: "+350 XP",
};

const BATTLES = [
  {
    id: "array-blitz-12",
    title: "Two-Pointer Blitz",
    status: "Live",
    players: "14 / 16",
    duration: "20 min",
    difficulty: "Easy",
    topic: "Arrays",
    topScore: "920 pts",
  },
  {
    id: "dp-duel-7",
    title: "Dynamic Programming Clash",
    status: "Live",
    players: "10 / 12",
    duration: "45 min",
    difficulty: "Hard",
    topic: "Dynamic Programming",
    topScore: "1,480 pts",
  },
  {
    id: "tree-sprint-3",
    title: "Binary Tree Sprint",
    status: "Upcoming",
    players: "6 / 16",
    duration: "30 min",
    difficulty: "Medium",
    topic: "Trees",
    topScore: "—",
  },
  {
    id: "hashmap-heat-9",
    title: "Hash Map Relay",
    status: "Upcoming",
    players: "9 / 20",
    duration: "25 min",
    difficulty: "Easy",
    topic: "Hash Maps",
    topScore: "—",
  },
  {
    id: "greedy-showdown-4",
    title: "Greedy Interval Masters",
    status: "Ended",
    players: "16 / 16",
    duration: "30 min",
    difficulty: "Medium",
    topic: "Greedy",
    topScore: "1,310 pts",
  },
  {
    id: "graph-finals-2",
    title: "Graph Theory Finals",
    status: "Ended",
    players: "24 / 24",
    duration: "60 min",
    difficulty: "Hard",
    topic: "Graphs",
    topScore: "1,940 pts",
  },
];

const STATUS_BADGE = {
  Live: "border-success/40 bg-success/15 text-success",
  Upcoming: "border-secondary/40 bg-secondary/15 text-secondary",
  Ended: "border-border bg-surface-secondary text-text-muted",
};

const DIFFICULTY_STYLES = {
  Easy: {
    badge: "border-success/40 bg-success/15 text-success",
    cardBorder: "border-b-success",
  },
  Medium: {
    badge: "border-secondary/40 bg-secondary/15 text-secondary",
    cardBorder: "border-b-secondary",
  },
  Hard: {
    badge: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
    cardBorder: "border-b-[#FB7185]",
  },
};

export default function BattlePage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState("public");
  const [modalKey, setModalKey] = useState(0);
  const [remindedIds, setRemindedIds] = useState([]);

  const filteredBattles = BATTLES.filter(
    (battle) => statusFilter === "All" || battle.status === statusFilter
  );

  function openCreateModal(type) {
    setModalInitialType(type);
    // Increment key so each open starts cleanly at Stage 1
    setModalKey((prev) => prev + 1);
    setModalOpen(true);
  }

  function toggleReminder(battleId) {
    setRemindedIds((prev) =>
      prev.includes(battleId)
        ? prev.filter((id) => id !== battleId)
        : [...prev, battleId]
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* Page Heading */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Hybrid Arena
          </p>
          <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Battle Arena
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Jump into live coding duels or spin up a room to compete with
            friends.
          </p>
        </div>

        <span className="w-fit rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-text-muted">
          Mock preview · Sample rooms
        </span>
      </header>

      {/* 1. Featured Live Battle */}
      <section
        aria-label="Featured live battle"
        className="rounded-2xl border-2 border-[#8B7CF6]/80 bg-surface-secondary p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-success/45 bg-success/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                Live Featured
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  DIFFICULTY_STYLES[FEATURED_BATTLE.difficulty].badge
                }`}
              >
                {FEATURED_BATTLE.difficulty}
              </span>
              <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                {FEATURED_BATTLE.topic}
              </span>
            </div>

            <h2 className="font-brand mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {FEATURED_BATTLE.title}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-muted">
              {FEATURED_BATTLE.description}
            </p>

            {/* Quick metrics */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
                Players:{" "}
                <strong className="font-semibold tabular-nums text-foreground">
                  {FEATURED_BATTLE.players}/{FEATURED_BATTLE.maxPlayers}
                </strong>
              </span>
              <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
                Remaining:{" "}
                <strong className="font-mono font-semibold text-primary">
                  {FEATURED_BATTLE.timeRemaining}
                </strong>
              </span>
              <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
                Reward:{" "}
                <strong className="font-semibold text-secondary">
                  {FEATURED_BATTLE.prizeXp}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col lg:min-w-[190px]">
            <Link
              href={`/workspace?battle=${FEATURED_BATTLE.id}`}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
            >
              Join Battle →
            </Link>
            <Link
              href={`/spectator?battle=${FEATURED_BATTLE.id}`}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-foreground/60 bg-transparent px-6 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-success hover:text-success"
            >
              Watch Live
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Play with Friends */}
      <section aria-label="Play with friends">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Play with Friends
            </h2>
            <p className="text-xs text-text-muted sm:text-sm">
              Host a custom battle room in seconds — open to everyone or invite
              only.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
          {/* Public Room Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border border-l-4 border-l-success bg-surface p-5 transition-colors hover:border-y-[#4B3F87] hover:border-r-[#4B3F87]">
            <div>
              <span className="inline-flex rounded-md border border-success/40 bg-success/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-success">
                Open Lobby
              </span>
              <h3 className="font-brand mt-2.5 text-xl font-bold text-foreground">
                Public Room
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Anyone on CodeArena can discover and join your room from the
                live battles grid. Great for quick community matches.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-text-muted">
                <li>• Listed publicly with live player counter</li>
                <li>• Custom difficulty, topic, and timer</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal("public")}
              className="inline-flex h-10 w-fit items-center justify-center rounded-xl bg-success px-5 text-xs font-bold text-background transition-opacity duration-150 hover:opacity-90 sm:text-sm"
            >
              Create Public Room
            </button>
          </div>

          {/* Private Room Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border border-l-4 border-l-[#8B7CF6] bg-surface p-5 transition-colors hover:border-y-[#4B3F87] hover:border-r-[#4B3F87]">
            <div>
              <span className="inline-flex rounded-md border border-[#8B7CF6]/40 bg-[#8B7CF6]/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#C4BBFF]">
                Invite Only
              </span>
              <h3 className="font-brand mt-2.5 text-xl font-bold text-foreground">
                Private Room
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Only invited participants can join using your unique room code.
                Ideal for squad practice and friendly 1v1 duels.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-text-muted">
                <li>• Search and invite multiple friends</li>
                <li>• Generates a unique shareable room code</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal("private")}
              className="inline-flex h-10 w-fit items-center justify-center rounded-xl bg-[#8B7CF6] px-5 text-xs font-bold text-background transition-opacity duration-150 hover:opacity-90 sm:text-sm"
            >
              Create Private Room
            </button>
          </div>
        </div>
      </section>

      {/* 3. Available Battles */}
      <section aria-label="Available battles" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Available Battles
            </h2>
            <p className="text-xs text-text-muted">
              Showing {filteredBattles.length} of {BATTLES.length} sample rooms
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter battles by status"
            className="flex flex-wrap items-center gap-2"
          >
            {STATUS_FILTERS.map((status) => {
              const isActive = statusFilter === status;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={isActive}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    isActive
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-border bg-surface text-text-muted hover:bg-surface-secondary hover:text-foreground"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filteredBattles.map((battle) => {
            const diffStyle = DIFFICULTY_STYLES[battle.difficulty];
            const isReminded = remindedIds.includes(battle.id);

            return (
              <article
                key={battle.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border border-border border-b-4 bg-surface p-5 transition-colors duration-150 hover:border-x-[#4B3F87] hover:border-t-[#4B3F87] ${diffStyle.cardBorder}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[battle.status]
                      }`}
                    >
                      {battle.status === "Live" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      )}
                      {battle.status}
                    </span>

                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${diffStyle.badge}`}
                    >
                      {battle.difficulty}
                    </span>
                  </div>

                  <h3 className="font-brand mt-3 text-lg font-bold tracking-tight text-foreground">
                    {battle.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    Topic: {battle.topic}
                  </p>

                  <dl className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface-secondary p-2.5 text-center text-xs">
                    <div>
                      <dt className="text-[10px] text-text-muted">Players</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-foreground">
                        {battle.players}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-text-muted">Duration</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-foreground">
                        {battle.duration}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-text-muted">Top Score</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-secondary">
                        {battle.topScore}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-center justify-end border-t border-border/70 pt-3">
                  {battle.status === "Live" && (
                    <Link
                      href={`/workspace?battle=${battle.id}`}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                    >
                      Join Battle →
                    </Link>
                  )}

                  {battle.status === "Upcoming" && (
                    <button
                      type="button"
                      onClick={() => toggleReminder(battle.id)}
                      aria-pressed={isReminded}
                      className={`inline-flex w-full items-center justify-center rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                        isReminded
                          ? "border-secondary/50 bg-secondary/15 text-secondary"
                          : "border-border bg-surface-secondary text-foreground hover:border-secondary hover:text-secondary"
                      }`}
                    >
                      {isReminded ? "Reminder Set ✓" : "Notify Me"}
                    </button>
                  )}

                  {battle.status === "Ended" && (
                    <Link
                      href={`/spectator?battle=${battle.id}`}
                      className="inline-flex w-full items-center justify-center rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted transition-colors hover:border-[#8B7CF6] hover:text-foreground"
                    >
                      View Recap
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4-Stage Room Creation Modal */}
      <CreateRoomModal
        key={modalKey}
        isOpen={modalOpen}
        initialRoomType={modalInitialType}
        onClose={() => setModalOpen(false)}
      />
    </main>
  );
}
