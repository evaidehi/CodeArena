"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

const STATUS_BADGE = {
  Pending: "border-secondary/40 bg-secondary/15 text-secondary",
  Approved: "border-success/40 bg-success/15 text-success",
  Rejected: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
};

export default function SubmitQuestionPage() {
  const { isLoggedIn, user, loading: authLoading } = useCurrentUser();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [statement, setStatement] = useState("");
  const [difficulty, setDifficulty] = useState("Easy");
  const [topic, setTopic] = useState("Arrays");
  const [constraints, setConstraints] = useState("");
  const [examples, setExamples] = useState([
    { input: "", output: "", explanation: "" },
    { input: "", output: "", explanation: "" },
  ]);
  const [hiddenTests, setHiddenTests] = useState([{ input: "", output: "" }]);
  const [referenceLanguage, setReferenceLanguage] = useState("javascript");
  const [referenceSolution, setReferenceSolution] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [mySubmissions, setMySubmissions] = useState([]);

  const loadMine = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      const data = await apiRequest("/api/question-submissions/mine", { token });
      setMySubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    } catch {
      // Ignore transient load error
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.replace("/login");
    } else if (isLoggedIn) {
      loadMine();
    }
  }, [authLoading, isLoggedIn, router, loadMine]);

  async function handleSubmit(e) {
    e.preventDefault();
    const token = getToken();
    if (!token) return;

    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      const res = await apiRequest("/api/question-submissions", {
        method: "POST",
        body: {
          title,
          statement,
          difficulty,
          topic,
          constraints,
          examples: examples.filter((ex) => ex.input.trim() || ex.output.trim()),
          hiddenTests: hiddenTests.filter((ht) => ht.input.trim() || ht.output.trim()),
          referenceSolution,
          referenceLanguage,
        },
        token,
      });
      const sub = res.submission;
      setFeedback(
        `Submitted "${sub.title}" (${sub.status}). Judge0 check: ${sub.judgeSummary}`
      );
      setTitle("");
      setStatement("");
      setConstraints("");
      setReferenceSolution("");
      await loadMine();
    } catch (err) {
      setError(err.message || "Could not submit question.");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !isLoggedIn || !user) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center p-8 text-sm text-text-muted">
        Loading...
      </main>
    );
  }

  const level = Number(user.level) || 1;
  const eligible = level >= 3;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-brand text-2xl font-bold text-foreground sm:text-3xl">
            Contribute a Problem
          </h1>
          <p className="mt-1 text-xs text-text-muted sm:text-sm">
            Level 3+ coders can submit original problems. Approved problems earn +100 XP (max 3 pending).
          </p>
        </div>
        <Link
          href="/practice"
          className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:border-primary"
        >
          ← Back to Practice
        </Link>
      </header>

      {!eligible ? (
        <div className="rounded-2xl border border-secondary/50 bg-surface p-6 text-sm">
          <p className="font-bold text-secondary">
            Level 3 Required (Your current level: {level})
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Solve Practice problems, Daily Quests, or Battles to reach Level 3 (400 XP) and unlock community question submissions.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-text-muted">
                Problem Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Maximum Subarray Sum with At Most One Skip"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-text-muted">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-2.5 text-xs text-foreground"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted">
                  Topic
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-2.5 text-xs text-foreground"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-muted">
              Problem Statement
            </label>
            <textarea
              required
              rows={4}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Describe the problem, stdin format, and expected stdout format..."
              className="mt-1 w-full rounded-xl border border-border bg-surface-secondary p-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-muted">
              Constraints
            </label>
            <input
              type="text"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g. 1 <= n <= 10^5"
              className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">
                Visible Examples (1–5)
              </span>
              {examples.length < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    setExamples((prev) => [...prev, { input: "", output: "", explanation: "" }])
                  }
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  + Add Example
                </button>
              )}
            </div>
            {examples.map((ex, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-surface-secondary p-3 sm:grid-cols-3">
                <textarea
                  rows={2}
                  placeholder={`Example ${idx + 1} stdin`}
                  value={ex.input}
                  onChange={(e) =>
                    setExamples((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, input: e.target.value } : item))
                    )
                  }
                  className="rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
                />
                <textarea
                  rows={2}
                  placeholder={`Example ${idx + 1} stdout`}
                  value={ex.output}
                  onChange={(e) =>
                    setExamples((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, output: e.target.value } : item))
                    )
                  }
                  className="rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
                />
                <input
                  type="text"
                  placeholder="Explanation (optional)"
                  value={ex.explanation}
                  onChange={(e) =>
                    setExamples((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, explanation: e.target.value } : item
                      )
                    )
                  }
                  className="h-10 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">
                Hidden Test Cases (1–15)
              </span>
              {hiddenTests.length < 15 && (
                <button
                  type="button"
                  onClick={() => setHiddenTests((prev) => [...prev, { input: "", output: "" }])}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  + Add Hidden Test
                </button>
              )}
            </div>
            {hiddenTests.map((ht, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-surface-secondary p-3 sm:grid-cols-2">
                <textarea
                  rows={2}
                  placeholder={`Hidden ${idx + 1} stdin`}
                  value={ht.input}
                  onChange={(e) =>
                    setHiddenTests((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, input: e.target.value } : item))
                    )
                  }
                  className="rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
                />
                <textarea
                  rows={2}
                  placeholder={`Hidden ${idx + 1} expected stdout`}
                  value={ht.output}
                  onChange={(e) =>
                    setHiddenTests((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, output: e.target.value } : item))
                    )
                  }
                  className="rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-text-muted">
                Reference Solution (full stdin/stdout program — verified on Judge0 before review)
              </label>
              <select
                value={referenceLanguage}
                onChange={(e) => setReferenceLanguage(e.target.value)}
                className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs text-foreground"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="cpp">C++</option>
                <option value="java">Java</option>
              </select>
            </div>
            <textarea
              required
              rows={7}
              value={referenceSolution}
              onChange={(e) => setReferenceSolution(e.target.value)}
              placeholder="Paste your complete working solution reading from stdin and printing to stdout..."
              className="w-full rounded-xl border border-border bg-editor-bg p-3 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {feedback && (
            <p className="rounded-xl border border-success/45 bg-success/15 p-3 text-xs font-semibold text-success">
              {feedback}
            </p>
          )}
          {error && (
            <p className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/15 p-3 text-xs font-semibold text-[#FB7185]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
          >
            {submitting ? "Verifying on Judge0 & Submitting..." : "Verify on Judge0 & Submit"}
          </button>
        </form>
      )}

      {/* User's own question submissions */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
          My Question Submissions ({mySubmissions.length})
        </h2>
        {mySubmissions.length === 0 ? (
          <p className="mt-3 text-xs text-text-muted">You have not submitted any questions yet.</p>
        ) : (
          <div className="mt-3 space-y-2.5 text-xs">
            {mySubmissions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary p-3.5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[s.status] || ""}`}>
                      {s.status}
                    </span>
                    <span className="font-semibold text-foreground">{s.title}</span>
                    <span className="text-text-muted">
                      ({s.difficulty} · {s.topic})
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-text-muted">
                    Judge0: {s.judgeSummary || (s.judgePassed ? "Passed" : "Not verified")}
                  </p>
                  {s.status === "Rejected" && s.rejectionReason && (
                    <p className="mt-1 text-[11px] text-[#FB7185]">
                      Reason: {s.rejectionReason}
                    </p>
                  )}
                </div>
                {s.status === "Approved" && s.approvedSlug && (
                  <Link
                    href={`/workspace?problem=${encodeURIComponent(s.approvedSlug)}`}
                    className="rounded-lg bg-primary px-3 py-1.5 font-bold text-background hover:bg-[#FF9F56]"
                  >
                    Open in Practice →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
