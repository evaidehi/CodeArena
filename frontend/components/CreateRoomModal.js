"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const DURATIONS = ["15 min", "30 min", "45 min", "60 min"];
const MAX_PLAYERS_OPTIONS = [2, 4, 8, 12, 16];
const TOPICS = [
  "Mixed",
  "Arrays",
  "Strings",
  "Hash Maps",
  "Trees",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
];

// Mock friends list for private room invitations.
const MOCK_FRIENDS = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya_dev",
    initials: "PS",
    status: "Online",
    avatarClass: "bg-success text-background",
    statusClass: "text-success",
  },
  {
    id: "rahul",
    name: "Rahul Nair",
    handle: "@rahul_cpp",
    initials: "RN",
    status: "In battle",
    avatarClass: "bg-primary text-background",
    statusClass: "text-primary",
  },
  {
    id: "maya",
    name: "Maya Lin",
    handle: "@maya_codes",
    initials: "ML",
    status: "Online",
    avatarClass: "bg-[#8B7CF6] text-background",
    statusClass: "text-success",
  },
  {
    id: "kaito",
    name: "Kaito Sato",
    handle: "@dev_kaito",
    initials: "KS",
    status: "Online",
    avatarClass: "bg-secondary text-background",
    statusClass: "text-success",
  },
  {
    id: "sneha",
    name: "Sneha Patel",
    handle: "@sneha_dp",
    initials: "SP",
    status: "Offline",
    avatarClass: "bg-[#FB7185] text-background",
    statusClass: "text-text-muted",
  },
  {
    id: "ravi",
    name: "Ravi Verma",
    handle: "@ravi_js",
    initials: "RV",
    status: "Offline",
    avatarClass: "bg-success/80 text-background",
    statusClass: "text-text-muted",
  },
];

const DIFFICULTY_ACTIVE = {
  Easy: "border-success bg-success/20 text-success",
  Medium: "border-secondary bg-secondary/20 text-secondary",
  Hard: "border-[#FB7185] bg-[#FB7185]/20 text-[#FB7185]",
};

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ARENA-${code}`;
}

export default function CreateRoomModal({
  isOpen,
  initialRoomType = "public",
  onClose,
}) {
  const [stage, setStage] = useState(1);
  const [roomType, setRoomType] = useState(initialRoomType);
  const [roomName, setRoomName] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [duration, setDuration] = useState("30 min");
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [topic, setTopic] = useState("Graphs");
  const [friendSearch, setFriendSearch] = useState("");
  const [selectedFriendIds, setSelectedFriendIds] = useState([]);
  const [roomCode, setRoomCode] = useState("");
  const [copied, setCopied] = useState(false);

  // Close modal with Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isPrivate = roomType === "private";
  const resolvedRoomName =
    roomName.trim() ||
    (isPrivate ? "Private Squad Duel" : "Open Arena Clash");

  const steps = isPrivate
    ? [
        { num: 1, label: "Room Type" },
        { num: 2, label: "Settings" },
        { num: 3, label: "Invite" },
        { num: 4, label: "Ready" },
      ]
    : [
        { num: 1, label: "Room Type" },
        { num: 2, label: "Settings" },
        { num: 4, label: "Ready" },
      ];

  const filteredFriends = MOCK_FRIENDS.filter((friend) => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      friend.name.toLowerCase().includes(q) ||
      friend.handle.toLowerCase().includes(q)
    );
  });

  const selectedFriends = MOCK_FRIENDS.filter((friend) =>
    selectedFriendIds.includes(friend.id)
  );

  function toggleFriend(friendId) {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId]
    );
  }

  function handleCreateRoom() {
    if (!roomCode) {
      setRoomCode(generateRoomCode());
    }
    setCopied(false);
    setStage(4);
  }

  function handleStage2Next() {
    if (isPrivate) {
      setStage(3);
    } else {
      handleCreateRoom();
    }
  }

  async function handleCopyCode() {
    if (!roomCode) return;

    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers or contexts where Clipboard API is restricted
      const input = document.createElement("textarea");
      input.value = roomCode;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-room-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0a1a]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              Create Battle Room
            </p>
            <h2
              id="create-room-title"
              className="font-brand mt-0.5 text-lg font-bold text-foreground sm:text-xl"
            >
              {stage === 1 && "Choose Room Type"}
              {stage === 2 && "Configure Room Settings"}
              {stage === 3 && "Invite Friends"}
              {stage === 4 && "Room Created Successfully"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted transition-colors hover:border-primary/50 hover:text-foreground"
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

        {/* Step Indicator */}
        <div className="flex items-center gap-2 border-b border-border/70 bg-surface-secondary/50 px-5 py-2.5 sm:px-6">
          {steps.map((step, index) => {
            const isCurrent = stage === step.num;
            const isDone =
              (stage === 4 && step.num !== 4) ||
              (stage === 3 && step.num < 3) ||
              (stage === 2 && step.num < 2);

            return (
              <div
                key={step.num}
                className={`flex items-center gap-2 ${
                  index < steps.length - 1 ? "flex-1" : ""
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    isCurrent
                      ? "bg-primary text-background"
                      : isDone
                        ? "bg-success/25 text-success"
                        : "bg-background text-text-muted"
                  }`}
                >
                  {isDone ? "✓" : index + 1}
                </span>
                <span
                  className={`hidden text-xs font-medium sm:inline ${
                    isCurrent ? "text-foreground" : "text-text-muted"
                  }`}
                >
                  {step.label}
                </span>
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px flex-1 ${
                      isDone ? "bg-success/50" : "bg-border"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Stage 1: Choose Room Type */}
          {stage === 1 && (
            <div className="space-y-4">
              <p className="text-xs text-text-muted sm:text-sm">
                Pick whether anyone on CodeArena can join your battle or only
                invited friends with your room code.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRoomType("public")}
                  aria-pressed={roomType === "public"}
                  className={`flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-colors ${
                    roomType === "public"
                      ? "border-success bg-success/10"
                      : "border-border bg-surface-secondary hover:border-[#4B3F87]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="rounded-md border border-success/40 bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                      Open Lobby
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        roomType === "public"
                          ? "border-success bg-success"
                          : "border-text-muted/50"
                      }`}
                    />
                  </div>
                  <h3 className="font-brand mt-1 text-base font-bold text-foreground">
                    Public Room
                  </h3>
                  <p className="text-xs leading-relaxed text-text-muted">
                    Listed in Available Battles so any coder can discover and
                    join. Skips friend invitations.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRoomType("private")}
                  aria-pressed={roomType === "private"}
                  className={`flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-colors ${
                    roomType === "private"
                      ? "border-[#8B7CF6] bg-[#8B7CF6]/15"
                      : "border-border bg-surface-secondary hover:border-[#4B3F87]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="rounded-md border border-[#8B7CF6]/40 bg-[#8B7CF6]/20 px-2 py-0.5 text-[11px] font-semibold text-[#C4BBFF]">
                      Invite Only
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        roomType === "private"
                          ? "border-[#8B7CF6] bg-[#8B7CF6]"
                          : "border-text-muted/50"
                      }`}
                    />
                  </div>
                  <h3 className="font-brand mt-1 text-base font-bold text-foreground">
                    Private Room
                  </h3>
                  <p className="text-xs leading-relaxed text-text-muted">
                    Hidden from the public list. Invite selected friends and
                    share a unique room code.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Stage 2: Configure Room Settings */}
          {stage === 2 && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="room-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Room Name
                </label>
                <input
                  id="room-name"
                  type="text"
                  value={roomName}
                  onChange={(event) => setRoomName(event.target.value)}
                  placeholder={
                    isPrivate ? "Private Squad Duel" : "Open Arena Clash"
                  }
                  className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-foreground">
                  Difficulty
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((level) => {
                    const active = difficulty === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        aria-pressed={active}
                        className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                          active
                            ? DIFFICULTY_ACTIVE[level]
                            : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="room-duration"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Battle Duration
                  </label>
                  <select
                    id="room-duration"
                    value={duration}
                    onChange={(event) => setDuration(event.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  >
                    {DURATIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="room-max-players"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Maximum Players
                  </label>
                  <select
                    id="room-max-players"
                    value={maxPlayers}
                    onChange={(event) =>
                      setMaxPlayers(Number(event.target.value))
                    }
                    className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  >
                    {MAX_PLAYERS_OPTIONS.map((count) => (
                      <option key={count} value={count}>
                        {count} players
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-foreground">
                  Topic
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        aria-pressed={active}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-[#8B7CF6] bg-[#8B7CF6]/20 text-foreground"
                            : "border-border bg-background/60 text-text-muted hover:bg-surface-secondary hover:text-foreground"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Stage 3: Private Room - Invite Friends */}
          {stage === 3 && (
            <div className="space-y-4">
              {/* If returning from Stage 4, display the generated code for quick copying */}
              {roomCode && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8B7CF6]/40 bg-[#8B7CF6]/10 px-3.5 py-2.5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C4BBFF]">
                      Room Code
                    </p>
                    <p className="font-mono text-sm font-bold tracking-wider text-foreground">
                      {roomCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                  >
                    {copied ? "Copied!" : "Copy Code"}
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="friend-search"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Search Friends
                </label>
                <input
                  id="friend-search"
                  type="search"
                  value={friendSearch}
                  onChange={(event) => setFriendSearch(event.target.value)}
                  placeholder="Search by name or @handle..."
                  className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              {/* Selected friends chips */}
              {selectedFriends.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                    Selected ({selectedFriends.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedFriends.map((friend) => (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => toggleFriend(friend.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-primary/25"
                      >
                        <span>{friend.name.split(" ")[0]}</span>
                        <span aria-hidden="true" className="text-primary">
                          ×
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Available friends list */}
              <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {filteredFriends.length > 0 ? (
                  filteredFriends.map((friend) => {
                    const isSelected = selectedFriendIds.includes(friend.id);

                    return (
                      <li key={friend.id}>
                        <button
                          type="button"
                          onClick={() => toggleFriend(friend.id)}
                          aria-pressed={isSelected}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? "border-primary/60 bg-primary/10"
                              : "border-border bg-surface-secondary hover:border-[#4B3F87]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${friend.avatarClass}`}
                            >
                              {friend.initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {friend.name}
                              </p>
                              <p className="truncate text-[11px] text-text-muted">
                                {friend.handle} ·{" "}
                                <span className={friend.statusClass}>
                                  {friend.status}
                                </span>
                              </p>
                            </div>
                          </div>

                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                              isSelected
                                ? "border-primary bg-primary text-background"
                                : "border-border bg-background text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </button>
                      </li>
                    );
                  })
                ) : (
                  <li className="rounded-xl border border-border bg-surface-secondary px-4 py-6 text-center text-xs text-text-muted">
                    No friends matched &ldquo;{friendSearch}&rdquo;.
                  </li>
                )}
              </ul>

              {!roomCode && (
                <p className="text-[11px] text-text-muted">
                  A unique shareable room code will be generated as soon as you
                  create the room.
                </p>
              )}
            </div>
          )}

          {/* Stage 4: Room Created Successfully */}
          {stage === 4 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-success/40 bg-success/10 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success text-base font-bold text-background">
                  ✓
                </span>
                <div>
                  <h3 className="font-brand text-base font-bold text-foreground">
                    {resolvedRoomName} is ready!
                  </h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {isPrivate ? "Private" : "Public"} · {difficulty} ·{" "}
                    {duration} · Up to {maxPlayers} players · {topic}
                    {isPrivate &&
                      selectedFriends.length > 0 &&
                      ` · ${selectedFriends.length} invited`}
                  </p>
                </div>
              </div>

              {/* Room Code Box */}
              <div className="rounded-2xl border border-border bg-surface-secondary p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Shareable Room Code
                </p>
                <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="rounded-xl border border-border bg-background px-4 py-2.5 text-center font-mono text-lg font-bold tracking-[0.18em] text-secondary sm:text-left">
                    {roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                  >
                    {copied ? "Copied ✓" : "Copy Room Code"}
                  </button>
                </div>
              </div>

              {/* Invited friends recap for private rooms */}
              {isPrivate && (
                <div className="rounded-xl border border-border bg-surface-secondary/70 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      Invited Friends ({selectedFriends.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setStage(3)}
                      className="font-semibold text-[#C4BBFF] transition-colors hover:text-primary"
                    >
                      Invite Friends
                    </button>
                  </div>
                  {selectedFriends.length > 0 ? (
                    <p className="mt-1.5 text-text-muted">
                      {selectedFriends.map((f) => f.name).join(", ")}
                    </p>
                  ) : (
                    <p className="mt-1 text-text-muted">
                      No friends invited yet. Share the room code or click
                      Invite Friends.
                    </p>
                  )}
                </div>
              )}

              <p className="text-[11px] text-text-muted">
                Note: This is a frontend mock flow — real-time multiplayer room
                sync is not connected yet.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-secondary/40 px-5 py-3.5 sm:px-6">
          {stage === 1 && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted transition-colors hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setStage(2)}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                Next →
              </button>
            </>
          )}

          {stage === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStage(1)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-[#4B3F87]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleStage2Next}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                {isPrivate ? "Next →" : "Create Room"}
              </button>
            </>
          )}

          {stage === 3 && (
            <>
              <button
                type="button"
                onClick={() => setStage(roomCode ? 4 : 2)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-[#4B3F87]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleCreateRoom}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                {roomCode ? "Done" : "Create Room"}
              </button>
            </>
          )}

          {stage === 4 && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted transition-colors hover:text-foreground"
              >
                Close
              </button>
              <div className="flex items-center gap-2">
                {isPrivate && (
                  <button
                    type="button"
                    onClick={() => setStage(3)}
                    className="rounded-xl border border-[#8B7CF6]/50 bg-[#8B7CF6]/15 px-4 py-2 text-xs font-semibold text-[#C4BBFF] transition-colors hover:bg-[#8B7CF6]/25"
                  >
                    Invite Friends
                  </button>
                )}
                <Link
                  href={`/workspace?room=${encodeURIComponent(roomCode)}`}
                  onClick={onClose}
                  className="inline-flex items-center rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                >
                  Go to Room →
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
