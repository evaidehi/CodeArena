"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { io } from "socket.io-client";
import CodeEditor from "@/components/CodeEditor";
import CoopEditor from "@/components/CoopEditor";
import CoopVoiceChat from "@/components/CoopVoiceChat";
import { LANGUAGES } from "@/lib/workspaceProblems";
import { API_URL, apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

function formatRemaining(endedAtIso) {
  if (!endedAtIso) return "--:--";
  const diffSec = Math.max(0, Math.floor((new Date(endedAtIso).getTime() - Date.now()) / 1000));
  const m = String(Math.floor(diffSec / 60)).padStart(2, "0");
  const s = String(diffSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function BattleRoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomCode = String(params?.code || "").toUpperCase();
  const spectatorQuery = searchParams.get("spectator") === "1";

  const { isLoggedIn, user, loading: authLoading } = useCurrentUser();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [endingRoom, setEndingRoom] = useState(false);
  const [hostEndedMessage, setHostEndedMessage] = useState("");

  const [language, setLanguage] = useState("javascript");
  const [codeByLang, setCodeByLang] = useState({});
  const [customInput, setCustomInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [socketInst, setSocketInst] = useState(null);
  const [nowTick, setNowTick] = useState(0);

  // Copy room code & Invite Friend state
  const [codeCopied, setCodeCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [invitedIds, setInvitedIds] = useState({});
  const [inviteFeedback, setInviteFeedback] = useState("");

  // Focus mode warning on tab switch (no auto-disqualify)
  const [focusWarnings, setFocusWarnings] = useState(0);
  const [warningBanner, setWarningBanner] = useState("");
  const wasAwayRef = useRef(false);
  const socketRef = useRef(null);
  const coopEditorRef = useRef(null);
  const runRef = useRef(null);
  const submitRef = useRef(null);

  const loadRoom = useCallback(async () => {
    if (!roomCode) return;
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      if (!spectatorQuery && token) {
        try {
          const joined = await apiRequest(`/api/battles/${encodeURIComponent(roomCode)}/join`, {
            method: "POST",
            token,
          });
          setRoom(joined.room);
          return;
        } catch {
          // Fall back to read-only GET if full or ended
        }
      }
      const data = await apiRequest(`/api/battles/${encodeURIComponent(roomCode)}`, {
        token: token || undefined,
      });
      setRoom(data.room);
    } catch (err) {
      setError(err.message || "Could not load battle room.");
    } finally {
      setLoading(false);
    }
  }, [roomCode, spectatorQuery]);

  useEffect(() => {
    if (!authLoading) {
      loadRoom();
    }
  }, [authLoading, loadRoom]);

  // Connect Socket.IO with JWT auth so room updates and server timer end arrive live
  useEffect(() => {
    const token = getToken();
    if (!token || !roomCode) return;

    const socket = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;
    setSocketInst(socket);

    socket.on("connect", () => {
      socket.emit("battle:join", { roomCode, asSpectator: spectatorQuery });
    });

    socket.on("battle:state", (incoming) => {
      if (!incoming) return;
      if (incoming.closedByHost) {
        setHostEndedMessage("Host ended the room");
        setInviteOpen(false);
        setEndConfirmOpen(false);
      }
      setRoom((prev) => ({
        ...incoming,
        isHost: Boolean(user && incoming.hostId === user.id),
        isParticipant: Boolean(
          user && Array.isArray(incoming.scoreboard) && incoming.scoreboard.some((p) => p.userId === user.id)
        ),
        problem: incoming.problem || prev?.problem || null,
      }));
    });

    socket.on("battle:ended-by-host", (payload) => {
      setHostEndedMessage(payload?.message || "Host ended the room");
      setInviteOpen(false);
      setEndConfirmOpen(false);
      if (payload?.room) {
        setRoom((prev) => ({
          ...payload.room,
          isHost: Boolean(user && payload.room.hostId === user.id),
          isParticipant: Boolean(
            user && Array.isArray(payload.room.scoreboard) && payload.room.scoreboard.some((p) => p.userId === user.id)
          ),
          problem: payload.room.problem || prev?.problem || null,
        }));
      }
    });

    socket.on("coop:sync-state", (sync) => {
      if (!sync) return;
      if (sync.language) setLanguage(sync.language);
      if (typeof sync.customInput === "string") setCustomInput(sync.customInput);
      if (sync.lastResult !== undefined) setResult(sync.lastResult);
    });

    socket.on("coop:meta-update", (meta) => {
      if (!meta) return;
      if (meta.language) setLanguage(meta.language);
      if (typeof meta.customInput === "string") setCustomInput(meta.customInput);
      if (meta.lastResult !== undefined) setResult(meta.lastResult);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketInst(null);
    };
  }, [roomCode, spectatorQuery, user]);

  // Server-controlled countdown ticker
  useEffect(() => {
    if (!room || room.status !== "Live") return;
    const timer = setInterval(() => setNowTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [room]);

  // Focus Mode tab-switch & fullscreen exit warning while Live for participants (Competitive & Co-op, never spectators)
  useEffect(() => {
    const activeFocus = Boolean(
      room &&
      room.status === "Live" &&
      !room.closedByHost &&
      !hostEndedMessage &&
      room.isParticipant &&
      !spectatorQuery
    );

    if (!activeFocus) {
      setWarningBanner("");
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return;
    }

    const onAway = (msg) => {
      console.warn("[BattleFocusMode]", new Date().toISOString(), msg);
      if (!wasAwayRef.current) {
        wasAwayRef.current = true;
        setFocusWarnings((c) => c + 1);
        setWarningBanner(msg);
      }
    };
    const onVis = () => {
      if (document.hidden) onAway("Tab switch detected during live battle.");
      else wasAwayRef.current = false;
    };
    const onBlur = () => onAway("Window focus lost during live battle.");
    const onFocus = () => {
      wasAwayRef.current = false;
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        onAway("Fullscreen exited during live battle.");
      } else {
        wasAwayRef.current = false;
      }
    };

    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [room, spectatorQuery, hostEndedMessage]);

  useEffect(() => {
    return () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  async function handleStartBattle() {
    const token = getToken();
    if (!token) return;
    document.documentElement?.requestFullscreen?.().catch(() => {});
    setStarting(true);
    setError("");
    try {
      const data = await apiRequest(`/api/battles/${encodeURIComponent(roomCode)}/start`, {
        method: "POST",
        token,
      });
      setRoom(data.room);
    } catch (err) {
      setError(err.message || "Could not start battle.");
    } finally {
      setStarting(false);
    }
  }

  async function handleRunCode() {
    const token = getToken();
    if (!token || !room?.problem) return;

    if (room.battleMode === "Coop") {
      const coopCode = coopEditorRef.current?.getCode() ?? "";
      setIsRunning(true);
      try {
        const data = await apiRequest(
          `/api/battles/${encodeURIComponent(roomCode)}/coop-run`,
          {
            method: "POST",
            body: { code: coopCode, language },
            token,
          }
        );
        setResult(data.result);
      } catch (err) {
        setResult({
          type: "run",
          verdict: "Error",
          message: err.message || "Run failed.",
        });
      } finally {
        setIsRunning(false);
      }
      return;
    }

    const code = codeByLang[language] ?? room.problem.starterCode?.[language] ?? "";
    if (!code.trim()) {
      setResult({
        type: "run",
        verdict: "Error",
        message: "Please write some code before running.",
      });
      return;
    }

    setIsRunning(true);
    try {
      const data = await apiRequest(
        `/api/problems/${encodeURIComponent(room.problem.slug)}/run`,
        {
          method: "POST",
          body: { code, language },
          token,
        }
      );
      setResult({
        type: "run",
        verdict: data.verdict,
        passedCount: data.passedCount,
        totalCount: data.totalCount,
        message: data.message,
      });
    } catch (err) {
      setResult({
        type: "run",
        verdict: "Error",
        message: err.message || "Run failed.",
      });
    } finally {
      setIsRunning(false);
    }
  }

  async function handleSubmitCode() {
    const token = getToken();
    if (!token) {
      setResult({
        type: "submit",
        verdict: "Error",
        reason: "Please log in to submit code.",
      });
      return;
    }
    if (!room?.problem) return;

    const isCoop = room.battleMode === "Coop";
    const code = isCoop
      ? coopEditorRef.current?.getCode() ?? ""
      : codeByLang[language] ?? room.problem.starterCode?.[language] ?? "";

    if (!code.trim()) {
      setResult({
        type: "submit",
        verdict: "Error",
        reason: "Cannot submit empty code.",
      });
      return;
    }

    setIsRunning(true);
    try {
      const data = await apiRequest(
        `/api/battles/${encodeURIComponent(roomCode)}/submit`,
        {
          method: "POST",
          body: { code, language },
          token,
        }
      );
      setResult({
        type: "submit",
        verdict: data.judge?.verdict,
        reason: data.judge?.reason,
        passed: data.judge?.passed,
        total: data.judge?.total,
        xpAwarded: data.xpAwarded,
      });
    } catch (err) {
      setResult({
        type: "submit",
        verdict: "Error",
        reason: err.message || "Submit failed.",
      });
    } finally {
      setIsRunning(false);
    }
  }

  // Global keyboard shortcuts for Competitive mode (and fallback): Ctrl+' runs, Ctrl+Enter submits
  useEffect(() => {
    const handleShortcut = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      if (event.key === "Enter") {
        event.preventDefault();
        if (submitRef.current) submitRef.current();
      } else if (event.key === "'") {
        event.preventDefault();
        if (runRef.current) runRef.current();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  async function handleEndRoom() {
    const token = getToken();
    if (!token) return;
    setEndingRoom(true);
    setError("");
    try {
      const data = await apiRequest(`/api/battles/${encodeURIComponent(roomCode)}/end`, {
        method: "POST",
        token,
      });
      setEndConfirmOpen(false);
      setInviteOpen(false);
      setHostEndedMessage("Host ended the room");
      if (data.room) {
        setRoom(data.room);
      }
    } catch (err) {
      setError(err.message || "Could not end room.");
      setEndConfirmOpen(false);
    } finally {
      setEndingRoom(false);
    }
  }

  function handleCopyRoomCode() {
    navigator.clipboard?.writeText(roomCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 1500);
  }

  async function openInviteModal() {
    setInviteOpen(true);
    setInviteFeedback("");
    const token = getToken();
    if (!token) return;
    setLoadingFriends(true);
    try {
      const data = await apiRequest("/api/friends", { token });
      setFriends(Array.isArray(data.friends) ? data.friends : []);
    } catch (err) {
      setInviteFeedback(err.message || "Could not load friends.");
    } finally {
      setLoadingFriends(false);
    }
  }

  async function handleInviteFriend(friendUserId) {
    const token = getToken();
    if (!token) return;
    setInviteFeedback("");
    try {
      await apiRequest(`/api/battles/${encodeURIComponent(roomCode)}/invite`, {
        method: "POST",
        body: { friendUserId },
        token,
      });
      setInvitedIds((prev) => ({ ...prev, [friendUserId]: true }));
      setInviteFeedback("Invite sent.");
    } catch (err) {
      setInviteFeedback(err.message || "Could not send invite.");
    }
  }

  function handleLanguageChange(nextLang) {
    setLanguage(nextLang);
    if (room?.battleMode === "Coop" && socketRef.current && !isSpectator) {
      socketRef.current.emit("coop:meta-update", {
        roomCode,
        language: nextLang,
      });
    }
  }

  function handleCustomInputChange(nextInput) {
    setCustomInput(nextInput);
    if (room?.battleMode === "Coop" && socketRef.current && !isSpectator) {
      socketRef.current.emit("coop:meta-update", {
        roomCode,
        customInput: nextInput,
      });
    }
  }

  if (loading || authLoading) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center p-8 text-sm text-text-muted">
        Loading battle room...
      </main>
    );
  }

  if (error && !room) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-3 p-8">
        <p className="text-sm text-[#FB7185]">{error}</p>
        <Link href="/battle" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background">
          Back to Battle Arena
        </Link>
      </main>
    );
  }

  if (!room) return null;

  // eslint-disable-next-line no-unused-vars
  const _tick = nowTick;
  const isParticipant = Boolean(
    user && Array.isArray(room.scoreboard) && room.scoreboard.some((p) => p.userId === user.id)
  );
  const isSpectator = spectatorQuery || !isParticipant;
  const isHost = Boolean(user && room.hostId === user.id);
  const activeLang = LANGUAGES.find((l) => l.id === language) || LANGUAGES[0];
  const currentCode = codeByLang[language] ?? room.problem?.starterCode?.[language] ?? "";
  const canRunOrSubmit = room.status === "Live" && !isSpectator && !isRunning;
  runRef.current = canRunOrSubmit ? handleRunCode : null;
  submitRef.current = canRunOrSubmit ? handleSubmitCode : null;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
      {/* Top Room Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/battle"
            className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-xs font-semibold text-text-muted hover:text-foreground"
          >
            ← Arena
          </Link>
          <h1 className="font-brand text-lg font-bold text-foreground sm:text-xl">
            {room.title}
          </h1>
          <span className="rounded border border-border bg-surface-secondary px-2 py-0.5 font-mono text-xs text-secondary">
            {room.roomCode}
          </span>
          <button
            type="button"
            onClick={handleCopyRoomCode}
            className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-xs font-semibold text-text-muted hover:border-primary/50 hover:text-foreground"
          >
            {codeCopied ? "Copied ✓" : "Copy room code"}
          </button>
          <span className="rounded border border-border bg-surface-secondary px-2 py-0.5 text-xs font-semibold text-primary">
            {room.battleMode === "Coop" ? "Co-op" : "Competitive"}
          </span>
          <span className="rounded border border-border bg-surface-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
            {room.status}
          </span>
          {isSpectator && (
            <span className="rounded border border-[#8B7CF6]/40 bg-[#8B7CF6]/15 px-2 py-0.5 text-xs font-semibold text-[#C4BBFF]">
              Spectator (Read-only)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isParticipant && room.status !== "Ended" && !hostEndedMessage && (
            <button
              type="button"
              onClick={openInviteModal}
              className="rounded-xl border border-secondary/50 bg-secondary/15 px-3.5 py-1.5 text-xs font-bold text-secondary hover:bg-secondary/25"
            >
              Invite Friend
            </button>
          )}
          {room.status === "Live" && !hostEndedMessage && (
            <span className="rounded-xl border border-primary/50 bg-primary/15 px-3.5 py-1.5 font-mono text-sm font-bold text-primary">
              {formatRemaining(room.endedAt)}
            </span>
          )}

          {room.status === "Waiting" && isHost && !hostEndedMessage && (
            <button
              type="button"
              onClick={handleStartBattle}
              disabled={starting}
              className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
            >
              {starting ? "Starting..." : "Start Battle"}
            </button>
          )}

          {isHost && room.status !== "Ended" && !hostEndedMessage && (
            <button
              type="button"
              onClick={() => setEndConfirmOpen(true)}
              className="rounded-xl border border-[#FB7185]/60 bg-[#FB7185]/15 px-4 py-2 text-xs font-bold text-[#FB7185] hover:bg-[#FB7185]/25"
            >
              End Room
            </button>
          )}
        </div>
      </header>

      {hostEndedMessage && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FB7185]/50 bg-[#FB7185]/15 px-5 py-4 text-sm text-[#FBCFE8]"
        >
          <div>
            <p className="font-brand text-base font-bold text-[#FB7185]">
              {hostEndedMessage}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              This room is now closed. Edits, Run, and Submit are disabled, and the room code is no longer active.
            </p>
          </div>
          <Link
            href="/battle"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background hover:bg-[#FF9F56]"
          >
            Back to Battle Arena
          </Link>
        </div>
      )}

      {warningBanner && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/15 px-4 py-2 text-xs text-[#FBCFE8]"
        >
          <span>
            <strong className="text-[#FB7185]">Focus Warning ({focusWarnings}):</strong>{" "}
            {warningBanner}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                document.documentElement?.requestFullscreen?.().catch(() => {});
                setWarningBanner("");
              }}
              className="rounded-md border border-[#FB7185]/60 bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary"
            >
              Return to fullscreen
            </button>
            <button type="button" onClick={() => setWarningBanner("")} className="font-semibold underline">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {!isLoggedIn && (
        <div className="rounded-xl border border-border bg-surface p-4 text-xs text-text-muted">
          <Link href="/login" className="font-bold text-primary underline">Log in</Link> to join or submit in this battle.
        </div>
      )}

      {/* Waiting Lobby */}
      {room.status === "Waiting" && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
              Waiting Lobby
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Problem: <strong className="text-foreground">{room.problem?.title}</strong> ({room.difficulty}) · Duration: {room.durationMinutes} min · Max players: {room.maxPlayers}
            </p>
            <p className="mt-3 text-xs text-text-muted">
              {isHost
                ? "Share the room code with players and click Start Battle when everyone is ready."
                : `Waiting for host @${room.hostUsername} to start the battle...`}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-5">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
              Participants ({room.scoreboard.length}/{room.maxPlayers})
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {room.scoreboard.map((p) => (
                <li
                  key={p.userId}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-3 py-2"
                >
                  <span className="font-semibold text-foreground">@{p.username}</span>
                  <span className="text-text-muted">
                    {p.userId === room.hostId ? "Host" : "Joined"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Live or Ended Battle */}
      {room.status !== "Waiting" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Problem + Scoreboard */}
          <div className="space-y-4 lg:col-span-5">
            {room.problem && (
              <section className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-brand text-lg font-bold text-foreground">
                    {room.problem.title}
                  </h2>
                  <span className="text-xs font-semibold text-secondary">
                    {room.problem.difficulty}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-text-muted">
                  {room.problem.description}
                </p>
                {Array.isArray(room.problem.examples) && room.problem.examples.length > 0 && (
                  <div className="mt-3 space-y-2 font-mono text-xs">
                    {room.problem.examples.map((ex) => (
                      <div key={ex.id} className="rounded-xl border border-border bg-surface-secondary p-3">
                        <p><span className="text-text-muted">Input: </span>{ex.input}</p>
                        <p><span className="text-text-muted">Output: </span><span className="text-success">{ex.output}</span></p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
                Live Scoreboard
              </h2>
              <p className="mt-0.5 text-[11px] text-text-muted">
                Accepted first · fewer wrong tries · earlier solve time
              </p>
              <div className="mt-3 space-y-2 text-xs">
                {room.scoreboard.map((p) => (
                  <div key={p.userId} className="rounded-xl border border-border bg-surface-secondary p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        #{p.rank} @{p.username}
                      </span>
                      <span
                        className={`font-semibold ${
                          p.accepted ? "text-success" : "text-text-muted"
                        }`}
                      >
                        {p.lastStatus} · {p.wrongTries} wrong
                      </span>
                    </div>

                    {/* Code becomes visible ONLY after the battle ends */}
                    {room.status === "Ended" && p.code && (
                      <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-border bg-[#120e22] p-2.5 font-mono text-[11px] text-foreground">
                        {p.code}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Shared CodeEditor or Co-op Yjs Editor */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            {room.battleMode === "Coop" && room.status === "Live" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-2.5">
                  <select
                    value={language}
                    disabled={isSpectator}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs text-foreground disabled:opacity-60"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>

                  {!isSpectator ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleRunCode}
                        disabled={isRunning}
                        title="Run (Ctrl + ')"
                        className="h-8 rounded-lg border border-success/50 bg-success/15 px-3.5 text-xs font-bold text-success disabled:opacity-60"
                      >
                        {isRunning ? "Running..." : "Run"}
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmitCode}
                        disabled={isRunning}
                        title="Submit (Ctrl + Enter)"
                        className="h-8 rounded-lg bg-primary px-4 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
                      >
                        Submit
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-[#C4BBFF]">
                      Read-only Spectator View
                    </span>
                  )}
                </div>

                {socketInst && !isSpectator && (
                  <CoopVoiceChat
                    socket={socketInst}
                    roomCode={roomCode}
                    disabled={room.status !== "Live" || Boolean(hostEndedMessage)}
                  />
                )}

                {socketInst && (
                  <CoopEditor
                    ref={coopEditorRef}
                    socket={socketInst}
                    roomCode={roomCode}
                    language={language}
                    languageLabel={activeLang.label}
                    fileExt={activeLang.fileExt}
                    user={user}
                    readOnly={isSpectator}
                    onRun={() => {
                      if (runRef.current) runRef.current();
                    }}
                    onSubmit={() => {
                      if (submitRef.current) submitRef.current();
                    }}
                  />
                )}

                <div className="rounded-2xl border border-border bg-surface p-3">
                  <label className="block text-[11px] font-semibold text-text-muted">
                    Shared Custom Input
                  </label>
                  <textarea
                    rows={2}
                    readOnly={isSpectator}
                    value={customInput}
                    onChange={(e) => handleCustomInputChange(e.target.value)}
                    placeholder="Shared custom input for Run..."
                    className="mt-1 w-full resize-none rounded-xl border border-border bg-surface-secondary p-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {result && (
                  <div className="rounded-2xl border border-border bg-surface p-4 text-xs">
                    <p
                      className={`font-bold ${
                        result.verdict === "Accepted"
                          ? "text-success"
                          : result.verdict === "Error"
                          ? "text-[#FB7185]"
                          : "text-foreground"
                      }`}
                    >
                      {result.verdict}
                    </p>
                    {result.reason && <p className="mt-1 text-text-muted">{result.reason}</p>}
                    {result.message && <p className="mt-1 text-text-muted">{result.message}</p>}
                    {typeof result.passed === "number" && (
                      <p className="mt-1 font-semibold text-secondary">
                        Passed {result.passed} / {result.total} test cases
                      </p>
                    )}
                    {Array.isArray(result.xpAwarded) && result.xpAwarded.length > 0 && (
                      <p className="mt-1 font-semibold text-success">
                        XP awarded to {result.xpAwarded.length} contributor(s)
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : !isSpectator && room.status === "Live" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-2.5">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs text-foreground"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRunCode}
                      disabled={isRunning}
                      title="Run (Ctrl + ')"
                      className="h-8 rounded-lg border border-success/50 bg-success/15 px-3.5 text-xs font-bold text-success disabled:opacity-60"
                    >
                      {isRunning ? "Running..." : "Run"}
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitCode}
                      disabled={isRunning}
                      title="Submit (Ctrl + Enter)"
                      className="h-8 rounded-lg bg-primary px-4 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
                    >
                      Submit
                    </button>
                  </div>
                </div>

                <CodeEditor
                  fileExt={activeLang.fileExt}
                  languageLabel={activeLang.label}
                  code={currentCode}
                  onChange={(val) => setCodeByLang((prev) => ({ ...prev, [language]: val }))}
                  copied={copied}
                  onCopy={() => {
                    navigator.clipboard?.writeText(currentCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  onReset={() =>
                    setCodeByLang((prev) => ({
                      ...prev,
                      [language]: room.problem?.starterCode?.[language] ?? "",
                    }))
                  }
                />

                {result && (
                  <div className="rounded-2xl border border-border bg-surface p-4 text-xs">
                    <p
                      className={`font-bold ${
                        result.verdict === "Accepted"
                          ? "text-success"
                          : result.verdict === "Error"
                          ? "text-[#FB7185]"
                          : "text-foreground"
                      }`}
                    >
                      {result.verdict}
                    </p>
                    {result.reason && <p className="mt-1 text-text-muted">{result.reason}</p>}
                    {result.message && <p className="mt-1 text-text-muted">{result.message}</p>}
                    {typeof result.passed === "number" && (
                      <p className="mt-1 font-semibold text-secondary">
                        Passed {result.passed} / {result.total} test cases
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-text-muted">
                {room.status === "Ended"
                  ? "This battle has ended. Final scoreboard and submitted solutions are shown on the left."
                  : "Spectators have read-only access while the battle is live. Submitted code will be revealed after the battle ends."}
              </div>
            )}
          </div>
        </div>
      )}

      {inviteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-friend-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 id="invite-friend-title" className="font-brand text-base font-bold text-foreground">
                Invite Friend to {room.roomCode}
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-xs text-text-muted hover:text-foreground"
              >
                Close
              </button>
            </div>

            {inviteFeedback && (
              <p className="mt-3 rounded-lg border border-border bg-surface-secondary px-3 py-2 text-xs text-secondary">
                {inviteFeedback}
              </p>
            )}

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {loadingFriends ? (
                <p className="text-xs text-text-muted">Loading accepted friends...</p>
              ) : friends.length === 0 ? (
                <p className="text-xs text-text-muted">
                  No accepted friends yet. Add friends on the{" "}
                  <Link href="/community" className="text-primary underline">Community</Link> page.
                </p>
              ) : (
                friends.map((f) => {
                  const alreadyInRoom = room.scoreboard.some((p) => p.userId === f.id);
                  const isInvited =
                    (Array.isArray(room.invitedUserIds) && room.invitedUserIds.includes(f.id)) ||
                    Boolean(invitedIds[f.id]);
                  return (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-foreground">@{f.username}</p>
                        {f.fullName && <p className="text-[11px] text-text-muted">{f.fullName}</p>}
                      </div>
                      {alreadyInRoom ? (
                        <span className="rounded-lg border border-success/40 bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                          In room
                        </span>
                      ) : isInvited ? (
                        <span className="rounded-lg border border-secondary/40 bg-secondary/10 px-2.5 py-1 text-[11px] font-semibold text-secondary">
                          Invited
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleInviteFriend(f.id)}
                          className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-background hover:bg-[#FF9F56]"
                        >
                          Invite
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {endConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-room-confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-2xl">
            <h2 id="end-room-confirm-title" className="font-brand text-base font-bold text-foreground">
              End Battle Room?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-text-muted">
              This will immediately stop the timer, block further edits, Run, and Submit, cancel pending invites, and close room code <strong className="font-mono text-foreground">{room.roomCode}</strong>. Submissions and XP already earned are kept.
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={endingRoom}
                onClick={() => setEndConfirmOpen(false)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted hover:text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={endingRoom}
                onClick={handleEndRoom}
                className="rounded-xl bg-[#FB7185] px-4 py-2 text-xs font-bold text-background hover:bg-[#fb7185]/90 disabled:opacity-50"
              >
                {endingRoom ? "Ending..." : "Yes, End Room"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
