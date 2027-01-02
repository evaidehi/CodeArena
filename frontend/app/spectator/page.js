"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";

function formatIstDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return (
    date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) + " IST"
  );
}

function SpectatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contestParam = searchParams.get("contest");

  const [contests, setContests] = useState([]);
  const [selectedId, setSelectedId] = useState(contestParam || "");
  const [detail, setDetail] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadContests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const data = await apiRequest("/api/contests", { token: token || undefined });
      const list = Array.isArray(data.contests) ? data.contests : [];
      setContests(list);

      const targetId =
        contestParam && list.some((c) => String(c.id) === String(contestParam))
          ? String(contestParam)
          : list.find((c) => c.status === "Ongoing")?.id || list[0]?.id || "";

      if (targetId) {
        setSelectedId(String(targetId));
      }
    } catch (err) {
      setError(err.message || "Could not load contests.");
    } finally {
      setLoading(false);
    }
  }, [contestParam]);

  useEffect(() => {
    loadContests();
  }, [loadContests]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      setLeaderboard([]);
      return;
    }

    const token = getToken();
    Promise.all([
      apiRequest(`/api/contests/${encodeURIComponent(selectedId)}`, {
        token: token || undefined,
      }),
      apiRequest(`/api/contests/${encodeURIComponent(selectedId)}/leaderboard`),
    ])
      .then(([dRes, lRes]) => {
        setDetail(dRes.contest || null);
        setLeaderboard(Array.isArray(lRes.leaderboard) ? lRes.leaderboard : []);
      })
      .catch(() => {
        setDetail(null);
        setLeaderboard([]);
      });
  }, [selectedId]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#8B7CF6]/40 bg-[#8B7CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C4BBFF]">
            Spectator Mode · Read-only
          </span>
          <h1 className="font-brand mt-2 text-2xl font-bold text-foreground sm:text-3xl">
            Live Contest Spectator
          </h1>
          <p className="mt-1 text-xs text-text-muted sm:text-sm">
            Watch live contest standings and problem sets in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {contests.length > 0 && (
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                router.replace(`/spectator?contest=${encodeURIComponent(e.target.value)}`);
              }}
              aria-label="Select contest"
              className="h-9 rounded-xl border border-border bg-surface-secondary px-3 text-xs text-foreground"
            >
              {contests.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.title} ({c.status})
                </option>
              ))}
            </select>
          )}
          <Link
            href="/contests"
            className="rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary"
          >
            All Contests
          </Link>
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/15 p-4 text-xs text-[#FB7185]">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-text-muted">Loading contests...</p>
      ) : !detail ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-text-muted">
          No contests available to spectate right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-brand text-lg font-bold text-foreground">
                  {detail.title}
                </h2>
                <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-secondary/15 text-secondary">
                  {detail.status}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-text-muted">{detail.description}</p>
              <p className="mt-2 text-[11px] text-text-muted">
                Starts: {formatIstDateTime(detail.startTime)} · Duration: {detail.durationMinutes} min
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-brand text-base font-bold text-[#B4A9FA]">
                Contest Problems
              </h3>
              {!Array.isArray(detail.problems) || detail.problems.length === 0 ? (
                <p className="mt-2 text-xs text-text-muted">
                  Problems remain hidden until the contest starts.
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {detail.problems.map((p, idx) => (
                    <li
                      key={p.slug}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-3 py-2.5"
                    >
                      <span className="font-semibold text-foreground">
                        {idx + 1}. {p.title}
                      </span>
                      <span className="text-[11px] text-secondary">
                        {p.difficulty} · {p.points} pts
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
              Live Leaderboard
            </h2>
            {leaderboard.length === 0 ? (
              <p className="mt-3 rounded-xl border border-border bg-surface-secondary p-4 text-center text-xs text-text-muted">
                No participants scored yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2 text-xs">
                {leaderboard.map((row) => (
                  <div
                    key={row.userId}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-secondary">#{row.rank}</span>
                      <span className="font-semibold text-foreground">@{row.username}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-success">{row.score} pts</span>
                      <span className="ml-3 text-[11px] text-text-muted">
                        {row.problemsSolved} solved · {row.penalty}s penalty
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export default function SpectatorPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center p-8 text-sm text-text-muted">
          Loading spectator view...
        </main>
      }
    >
      <SpectatorContent />
    </Suspense>
  );
}
