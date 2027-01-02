"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

export default function AdminPanelPage() {
  const { isLoggedIn, user, loading: authLoading } = useCurrentUser();
  const [tab, setTab] = useState("questions"); // "questions" | "problems" | "reports"

  const [submissions, setSubmissions] = useState([]);
  const [problems, setProblems] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [rejectReasons, setRejectReasons] = useState({});

  const isAdmin = Boolean(isLoggedIn && user?.role === "admin");

  const loadAll = useCallback(async () => {
    const token = getToken();
    if (!token || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [qRes, pRes, rRes] = await Promise.all([
        apiRequest("/api/admin/questions", { token }),
        apiRequest("/api/admin/problems", { token }),
        apiRequest("/api/admin/reports", { token }),
      ]);
      setSubmissions(Array.isArray(qRes.submissions) ? qRes.submissions : []);
      setProblems(Array.isArray(pRes.problems) ? pRes.problems : []);
      setReports(Array.isArray(rRes.reports) ? rRes.reports : []);
    } catch (err) {
      setError(err.message || "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      loadAll();
    }
  }, [authLoading, loadAll]);

  async function handleSaveEdit(id) {
    const token = getToken();
    if (!token) return;
    setError("");
    setFeedback("");
    try {
      await apiRequest(`/api/admin/questions/${id}`, {
        method: "PATCH",
        body: editDraft,
        token,
      });
      setEditingId(null);
      setFeedback("Submission updated.");
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not update submission.");
    }
  }

  async function handleApprove(id) {
    const token = getToken();
    if (!token) return;
    setError("");
    setFeedback("");
    try {
      const res = await apiRequest(`/api/admin/questions/${id}/approve`, {
        method: "POST",
        token,
      });
      setFeedback(`Approved! Problem created (${res.slug}) and +${res.xpAwarded} XP awarded.`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not approve submission.");
    }
  }

  async function handleReject(id) {
    const token = getToken();
    if (!token) return;
    const reason = (rejectReasons[id] || "").trim();
    if (!reason) {
      setError("Please enter a rejection reason.");
      return;
    }
    setError("");
    setFeedback("");
    try {
      await apiRequest(`/api/admin/questions/${id}/reject`, {
        method: "POST",
        body: { reason },
        token,
      });
      setFeedback("Submission rejected.");
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not reject submission.");
    }
  }

  async function handleToggleProblemHidden(problem) {
    const token = getToken();
    if (!token) return;
    setError("");
    try {
      await apiRequest(`/api/admin/problems/${problem.id}/visibility`, {
        method: "PATCH",
        body: { isHidden: !problem.isHidden },
        token,
      });
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not update problem visibility.");
    }
  }

  async function handleDeleteReported(reportId) {
    const token = getToken();
    if (!token) return;
    setError("");
    try {
      await apiRequest(`/api/admin/reports/${reportId}/content`, {
        method: "DELETE",
        token,
      });
      setFeedback("Reported content deleted.");
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not delete reported content.");
    }
  }

  if (authLoading) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center p-8 text-sm text-text-muted">
        Checking permissions...
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <h1 className="font-brand text-2xl font-bold text-[#FB7185]">
          Admin Access Required
        </h1>
        <p className="text-sm text-text-muted">
          Only administrator accounts can access this panel.
        </p>
        <Link href="/" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background">
          Back to Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-brand text-2xl font-bold text-foreground sm:text-3xl">
            Admin Panel
          </h1>
          <p className="mt-1 text-xs text-text-muted sm:text-sm">
            Review community questions, manage problem visibility, and moderate reported posts or comments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "questions", label: `Questions (${submissions.length})` },
            { id: "problems", label: `Problems (${problems.length})` },
            { id: "reports", label: `Reports (${reports.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                tab === t.id
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border bg-surface text-text-muted hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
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

      {loading ? (
        <p className="text-sm text-text-muted">Loading admin data...</p>
      ) : tab === "questions" ? (
        <section className="space-y-4">
          {submissions.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-text-muted">
              No community question submissions yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <article key={sub.id} className="space-y-3 rounded-2xl border border-border bg-surface p-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-border bg-surface-secondary px-2 py-0.5 font-semibold text-primary">
                      {sub.status}
                    </span>
                    <span className="font-brand text-base font-bold text-foreground">
                      {sub.title}
                    </span>
                    <span className="text-text-muted">
                      by @{sub.authorUsername} · {sub.difficulty} · {sub.topic}
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      sub.judgePassed ? "bg-success/15 text-success" : "bg-[#FB7185]/15 text-[#FB7185]"
                    }`}
                  >
                    {sub.judgeSummary || (sub.judgePassed ? "Judge0 Passed" : "Judge0 Failed")}
                  </span>
                </div>

                {editingId === sub.id ? (
                  <div className="space-y-2 rounded-xl border border-border bg-surface-secondary p-3">
                    <input
                      type="text"
                      value={editDraft.title ?? sub.title}
                      onChange={(e) => setEditDraft((p) => ({ ...p, title: e.target.value }))}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                    />
                    <textarea
                      rows={3}
                      value={editDraft.statement ?? sub.statement}
                      onChange={(e) => setEditDraft((p) => ({ ...p, statement: e.target.value }))}
                      className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(sub.id)}
                        className="rounded-lg bg-primary px-3 py-1.5 font-bold text-background"
                      >
                        Save Edits
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-border bg-surface px-3 py-1.5 text-text-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap text-text-muted">{sub.statement}</p>
                    <details className="rounded-xl border border-border bg-surface-secondary p-3">
                      <summary className="cursor-pointer font-semibold text-foreground">
                        Inspect Examples, Hidden Tests & Reference Solution ({sub.referenceLanguage})
                      </summary>
                      <div className="mt-2 space-y-2">
                        <p className="font-semibold text-secondary">Examples: {sub.examples?.length || 0} · Hidden Tests: {sub.hiddenTests?.length || 0}</p>
                        <pre className="max-h-48 overflow-auto rounded-lg border border-border bg-editor-bg p-2 font-mono text-[11px] text-foreground">
                          {sub.referenceSolution}
                        </pre>
                      </div>
                    </details>
                  </>
                )}

                {sub.status === "Pending" && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(sub.id);
                        setEditDraft({ title: sub.title, statement: sub.statement });
                      }}
                      className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(sub.id)}
                      className="rounded-lg bg-success px-3.5 py-1.5 font-bold text-background"
                    >
                      Approve (+100 XP)
                    </button>
                    <input
                      type="text"
                      placeholder="Rejection reason..."
                      value={rejectReasons[sub.id] || ""}
                      onChange={(e) =>
                        setRejectReasons((p) => ({ ...p, [sub.id]: e.target.value }))
                      }
                      className="h-8 flex-1 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => handleReject(sub.id)}
                      className="rounded-lg bg-[#FB7185] px-3.5 py-1.5 font-bold text-background"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      ) : tab === "problems" ? (
        <section className="space-y-2.5">
          {problems.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-4 text-xs"
            >
              <div>
                <span className="font-semibold text-foreground">{p.title}</span>{" "}
                <span className="text-text-muted">({p.slug} · {p.difficulty} · {p.topic})</span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleProblemHidden(p)}
                className={`rounded-lg border px-3 py-1.5 font-bold ${
                  p.isHidden
                    ? "border-success/50 bg-success/15 text-success"
                    : "border-[#FB7185]/50 bg-[#FB7185]/15 text-[#FB7185]"
                }`}
              >
                {p.isHidden ? "Hidden (Click to Unhide)" : "Hide Problem"}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <section className="space-y-2.5">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-center text-xs text-text-muted">
              No pending reported posts or comments.
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">
                    Reported {r.targetType} by @{r.targetAuthor || "unknown"} (reported by @{r.reporterUsername})
                  </p>
                  <p className="mt-0.5 text-text-muted">Reason: {r.reason}</p>
                  <p className="mt-1 truncate font-mono text-[11px] text-secondary">{r.targetPreview}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReported(r.id)}
                  className="rounded-lg bg-[#FB7185] px-3.5 py-1.5 font-bold text-background"
                >
                  Delete {r.targetType}
                </button>
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}
