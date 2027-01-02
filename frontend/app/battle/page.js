"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import { API_URL, apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

const STATUS_FILTERS = ["All", "Waiting", "Live", "Ended"];

const STATUS_BADGE = {
  Live: "border-success/40 bg-success/15 text-success",
  Waiting: "border-secondary/40 bg-secondary/15 text-secondary",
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
  const router = useRouter();
  const { isLoggedIn } = useCurrentUser();

  const [rooms, setRooms] = useState([]);
  const [pastBattles, setPastBattles] = useState([]);
  const [invites, setInvites] = useState([]);
  const [inviteErr, setInviteErr] = useState("");
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [joinCode, setJoinCode] = useState("");

  // Create room modal
  const [modalOpen, setModalOpen] = useState(false);
  const [roomType, setRoomType] = useState("Public");
  const [battleMode, setBattleMode] = useState("Competitive");
  const [title, setTitle] = useState("");
  const [problemSlug, setProblemSlug] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const [roomsData, probsData, invitesData, pastData] = await Promise.all([
        apiRequest("/api/battles", { token: token || undefined }),
        apiRequest("/api/problems"),
        token ? apiRequest("/api/battles/invites", { token }).catch(() => ({ invites: [] })) : Promise.resolve({ invites: [] }),
        token ? apiRequest("/api/battles/past", { token }).catch(() => ({ battles: [] })) : Promise.resolve({ battles: [] }),
      ]);
      setRooms(Array.isArray(roomsData.rooms) ? roomsData.rooms : []);
      setPastBattles(Array.isArray(pastData.battles) ? pastData.battles : []);
      setInvites(Array.isArray(invitesData.invites) ? invitesData.invites : []);
      const pList = Array.isArray(probsData.problems) ? probsData.problems : [];
      setProblems(pList);
      if (pList.length > 0 && !problemSlug) {
        setProblemSlug(pList[0].slug);
      }
    } catch (err) {
      setError(err.message || "Could not load battle rooms.");
    } finally {
      setLoading(false);
    }
  }, [problemSlug]);

  useEffect(() => {
    loadData();
  }, [loadData, isLoggedIn]);

  // Live Socket.IO listener for incoming battle room invites
  useEffect(() => {
    const token = getToken();
    if (!isLoggedIn || !token) return;

    const socket = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("battle:invite", (invite) => {
      if (!invite?.roomCode) return;
      setInvites((prev) => {
        const rest = prev.filter((item) => item.roomCode !== invite.roomCode);
        return [invite, ...rest];
      });
    });

    socket.on("battle:invite-cancelled", ({ roomCode: cancelledCode } = {}) => {
      if (!cancelledCode) return;
      setInvites((prev) => prev.filter((item) => item.roomCode !== cancelledCode));
    });

    return () => {
      socket.disconnect();
    };
  }, [isLoggedIn]);

  async function handleRespondInvite(code, action) {
    const token = getToken();
    if (!token) return;
    setInviteErr("");
    try {
      await apiRequest(`/api/battles/${encodeURIComponent(code)}/invite/respond`, {
        method: "POST",
        body: { action },
        token,
      });
      setInvites((prev) => prev.filter((inv) => inv.roomCode !== code));
      if (action === "accept") {
        document.documentElement?.requestFullscreen?.().catch(() => {});
        router.push(`/battle/${encodeURIComponent(code)}`);
      }
    } catch (err) {
      setInviteErr(err.message || "Could not respond to invite.");
    }
  }

  function openCreateModal(type) {
    setRoomType(type);
    setTitle("");
    setCreateErr("");
    setModalOpen(true);
  }

  async function handleCreateRoom(event) {
    event.preventDefault();
    const token = getToken();
    if (!token) {
      setCreateErr("Please log in to create a room.");
      return;
    }

    setCreating(true);
    setCreateErr("");
    try {
      const data = await apiRequest("/api/battles", {
        method: "POST",
        body: {
          title: title.trim(),
          roomType,
          battleMode,
          problemSlug,
          durationMinutes: Number(durationMinutes),
          maxPlayers: Number(maxPlayers),
        },
        token,
      });
      setModalOpen(false);
      router.push(`/battle/${data.room.roomCode}`);
    } catch (err) {
      setCreateErr(err.message || "Could not create room.");
    } finally {
      setCreating(false);
    }
  }

  function handleJoinByCode(event) {
    event.preventDefault();
    const clean = joinCode.trim().toUpperCase();
    if (!clean) return;
    document.documentElement?.requestFullscreen?.().catch(() => {});
    router.push(`/battle/${encodeURIComponent(clean)}`);
  }

  const filteredRooms = rooms.filter(
    (room) => statusFilter === "All" || room.status === statusFilter
  );

  const featuredRoom =
    rooms.find((r) => r.status === "Live") ||
    rooms.find((r) => r.status === "Waiting") ||
    null;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* Page Heading */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Battle Arena
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Create a public or private room, compete head-to-head with a
            server-controlled timer, and see live standings.
          </p>
        </div>

        <form onSubmit={handleJoinByCode} className="flex items-center gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Enter room code..."
            aria-label="Room code"
            className="h-9 w-40 rounded-xl border border-border bg-surface px-3 font-mono text-xs uppercase text-foreground placeholder:normal-case placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="h-9 rounded-xl bg-primary px-4 text-xs font-bold text-background hover:bg-[#FF9F56]"
          >
            Join Code
          </button>
        </form>
      </header>

      {/* Pending Room Invites */}
      {invites.length > 0 && (
        <section
          aria-label="Room invites"
          className="rounded-2xl border border-secondary/50 bg-surface p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-brand text-base font-bold text-secondary">
              Battle Room Invites ({invites.length})
            </h2>
            {inviteErr && <p className="text-xs text-[#FB7185]">{inviteErr}</p>}
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {invites.map((inv) => (
              <div
                key={inv.roomCode}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-foreground">{inv.title}</p>
                  <p className="mt-0.5 text-[11px] text-text-muted">
                    {inv.battleMode === "Coop" ? "Co-op" : "Competitive"} · {inv.difficulty} ·{" "}
                    {inv.durationMinutes} min · Invited by @{inv.inviterUsername || inv.hostUsername}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRespondInvite(inv.roomCode, "accept")}
                    className="rounded-lg bg-primary px-3 py-1.5 font-bold text-background hover:bg-[#FF9F56]"
                  >
                    Join
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRespondInvite(inv.roomCode, "decline")}
                    className="rounded-lg border border-border bg-surface px-3 py-1.5 font-semibold text-text-muted hover:text-foreground"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Live / Waiting Battle */}
      {featuredRoom && (
        <section
          aria-label="Featured battle"
          className="rounded-2xl border-2 border-[#8B7CF6]/80 bg-surface-secondary p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                    STATUS_BADGE[featuredRoom.status]
                  }`}
                >
                  {featuredRoom.status === "Live" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  )}
                  {featuredRoom.status}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                    DIFFICULTY_STYLES[featuredRoom.difficulty]?.badge || ""
                  }`}
                >
                  {featuredRoom.difficulty}
                </span>
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-text-muted">
                  Code: {featuredRoom.roomCode}
                </span>
              </div>

              <h2 className="font-brand mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                {featuredRoom.title}
              </h2>
              <p className="mt-1.5 text-sm text-text-muted">
                Problem: <strong className="text-foreground">{featuredRoom.problemTitle}</strong> · Host: @{featuredRoom.hostUsername}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
                  Players:{" "}
                  <strong className="font-semibold tabular-nums text-foreground">
                    {featuredRoom.playerCount}/{featuredRoom.maxPlayers}
                  </strong>
                </span>
                <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted">
                  Duration:{" "}
                  <strong className="font-semibold text-primary">
                    {featuredRoom.durationMinutes} min
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:min-w-[190px] lg:flex-col">
              <Link
                href={`/battle/${featuredRoom.roomCode}`}
                onClick={() => {
                  document.documentElement?.requestFullscreen?.().catch(() => {});
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
              >
                {featuredRoom.isParticipant ? "Rejoin Battle →" : "Open Room →"}
              </Link>
              <Link
                href={`/battle/${featuredRoom.roomCode}?spectator=1`}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-foreground/60 bg-transparent px-6 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-success hover:text-success"
              >
                Watch Live
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Play with Friends */}
      <section aria-label="Play with friends">
        <div className="mb-3">
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
            Host a Battle Room
          </h2>
          <p className="text-xs text-text-muted sm:text-sm">
            Create a public room for anyone to join, or a private room with a shareable code.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border border-l-4 border-l-primary bg-surface p-5">
            <div>
              <h3 className="font-brand text-lg font-bold text-foreground">
                Public Room
              </h3>
              <p className="mt-1 text-xs text-text-muted sm:text-sm">
                Listed in the arena so any logged-in coder can join before the host starts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateModal("Public")}
              disabled={!isLoggedIn}
              className="w-fit rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-50"
            >
              {isLoggedIn ? "Create Public Room" : "Log in to Create"}
            </button>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border border-l-4 border-l-[#8B7CF6] bg-surface p-5">
            <div>
              <h3 className="font-brand text-lg font-bold text-foreground">
                Private Room
              </h3>
              <p className="mt-1 text-xs text-text-muted sm:text-sm">
                Hidden from the public list — share the room code with friends to join.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateModal("Private")}
              disabled={!isLoggedIn}
              className="w-fit rounded-xl border border-[#8B7CF6] bg-[#8B7CF6]/15 px-4 py-2 text-xs font-bold text-[#C4BBFF] hover:bg-[#8B7CF6]/25 disabled:opacity-50"
            >
              {isLoggedIn ? "Create Private Room" : "Log in to Create"}
            </button>
          </div>
        </div>
      </section>

      {/* Available Battles */}
      <section aria-label="Available battles" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
            Battle Rooms ({filteredRooms.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-border bg-surface text-text-muted hover:text-foreground"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted">
            Loading battle rooms...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[#FB7185]/45 bg-surface p-10 text-center text-sm text-[#FBCFE8]">
            {error}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted">
            No battle rooms yet. Create one above!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRooms.map((room) => {
              const style = DIFFICULTY_STYLES[room.difficulty] || DIFFICULTY_STYLES.Easy;
              return (
                <article
                  key={room.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border border-border border-b-4 bg-surface p-5 ${style.cardBorder}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[room.status]
                        }`}
                      >
                        {room.status}
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">
                        {room.battleMode === "Coop" ? "Co-op" : "Competitive"} · {room.roomType} · {room.roomCode}
                      </span>
                    </div>

                    <h3 className="font-brand mt-3 text-lg font-bold text-foreground">
                      {room.title}
                    </h3>
                    <p className="mt-1 text-xs text-text-muted">
                      {room.problemTitle} · {room.difficulty}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-muted">
                      <span>Players: {room.playerCount}/{room.maxPlayers}</span>
                      <span>{room.durationMinutes} min</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <Link
                      href={`/battle/${room.roomCode}?spectator=1`}
                      className="text-xs font-semibold text-text-muted hover:text-foreground"
                    >
                      Watch
                    </Link>
                    <Link
                      href={`/battle/${room.roomCode}`}
                      className="rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-background hover:bg-[#FF9F56]"
                    >
                      {room.isParticipant ? "Rejoin →" : room.status === "Ended" ? "View Results" : "Enter →"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Battles */}
      {isLoggedIn && (
        <section aria-label="Past battles" className="space-y-4">
          <div>
            <h2 className="font-brand text-lg font-bold text-[#B4A9FA] sm:text-xl">
              Past Battles ({pastBattles.length})
            </h2>
            <p className="text-xs text-text-muted sm:text-sm">
              Every ended Competitive or Co-op room you created or joined, including rooms ended by the host.
            </p>
          </div>

          {pastBattles.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-text-muted">
              No past battles yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pastBattles.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-border bg-surface-secondary px-2 py-0.5 font-semibold text-primary">
                        {b.battleMode === "Coop" ? "Co-op" : "Competitive"}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-semibold ${
                          b.myResult === "Win" || b.myResult === "Completed"
                            ? "border-success/40 bg-success/15 text-success"
                            : b.myResult === "Draw"
                              ? "border-secondary/40 bg-secondary/15 text-secondary"
                              : "border-border bg-surface-secondary text-text-muted"
                        }`}
                      >
                        {b.myResult}
                      </span>
                      <span className="font-semibold text-secondary">
                        Score: {b.myScore}
                      </span>
                    </div>
                    <span className="text-[11px] text-text-muted">
                      {b.date
                        ? new Date(b.date).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          }) + " IST"
                        : ""}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-brand text-sm font-bold text-foreground">
                      {b.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      Problem: <strong className="text-foreground">{b.problemTitle}</strong> ({b.difficulty})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
                    <span className="text-[11px] text-text-muted">Participants:</span>
                    {b.participants.map((p) => (
                      <span
                        key={p.userId}
                        className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[10px] font-medium text-foreground"
                      >
                        @{p.username} ({p.score})
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Create Room Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create Battle Room"
        >
          <form
            onSubmit={handleCreateRoom}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-lg font-bold text-foreground">
                Create {roomType} Battle Room
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-xs font-semibold text-text-muted hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted">
                Battle Mode
              </label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {[
                  { key: "Competitive", label: "Competitive (1v1 / FFA)" },
                  { key: "Coop", label: "Co-op (Shared Editor)" },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setBattleMode(m.key)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      battleMode === m.key
                        ? "border-primary bg-primary/20 text-primary"
                        : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted">
                Room Name
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Evening Two-Sum Duel"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted">
                Problem
              </label>
              <select
                value={problemSlug}
                onChange={(e) => setProblemSlug(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {problems.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title} ({p.difficulty})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-text-muted">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted">
                  Max Players
                </label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {createErr && (
              <p className="text-xs font-semibold text-[#FB7185]">{createErr}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
              >
                {creating ? "Creating..." : "Create Room"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
