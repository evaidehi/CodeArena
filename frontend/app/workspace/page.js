"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LANGUAGES } from "@/lib/workspaceProblems";
import CodeEditor from "@/components/CodeEditor";
import { apiRequest, getStoredUser, getToken, updateStoredUser } from "@/lib/auth";
import { clearMentorContext, setMentorContext } from "@/lib/mentorContext";

const DIFFICULTY_BADGE = {
  Easy: "border-success/40 bg-success/15 text-success",
  Medium: "border-secondary/40 bg-secondary/15 text-secondary",
  Hard: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
};

const SCORE_STYLES = (score) => {
  if (score >= 80) return { text: "text-success", bar: "bg-success" };
  if (score >= 50) return { text: "text-secondary", bar: "bg-secondary" };
  return { text: "text-[#FB7185]", bar: "bg-[#FB7185]" };
};

const LANGUAGE_LABELS = {
  javascript: "JavaScript",
  python: "Python",
  cpp: "C++",
  java: "Java",
};

function languageLabel(id) {
  return LANGUAGE_LABELS[id] || id || "Unknown language";
}

function formatSubmittedAt(value) {
  if (!value) return "Unknown time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTimeMs(ms) {
  if (ms === null || ms === undefined || Number.isNaN(Number(ms))) return "—";
  const value = Number(ms);
  if (value < 1000) return `${Math.round(value)} ms`;
  return `${(value / 1000).toFixed(2)} s`;
}

function formatMemoryKb(kb) {
  if (kb === null || kb === undefined || Number.isNaN(Number(kb))) return "—";
  const value = Number(kb);
  if (value >= 1024) return `${(value / 1024).toFixed(1)} MB`;
  return `${Math.round(value)} KB`;
}

function WorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const problemParam = searchParams.get("problem");
  const modeParam = searchParams.get("mode");
  const battleParam = searchParams.get("battle");
  const contestParam = searchParams.get("contest");
  const roomParam = searchParams.get("room");

  // Real data from the backend
  const [problemList, setProblemList] = useState([]);
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [language, setLanguage] = useState("javascript");
  // Store code per `${slug}:${lang}` so edits persist when switching tabs
  const [codeByKey, setCodeByKey] = useState({});
  const [copied, setCopied] = useState(false);

  // Left panel UI state
  const [leftTab, setLeftTab] = useState("description"); // "description" | "ai"
  const [hintsOpen, setHintsOpen] = useState(false);

  // AI analysis & assistant state
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [aiHint, setAiHint] = useState(null);
  const [hintStep, setHintStep] = useState(1);
  const [aiExplain, setAiExplain] = useState(null);
  const [aiDebug, setAiDebug] = useState(null);
  const [aiTestCases, setAiTestCases] = useState([]);
  const [lastAiAction, setLastAiAction] = useState("review");

  // Past submissions of the logged-in user (left "Submissions" tab)
  const [submissions, setSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsError, setSubmissionsError] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Saved problem state
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [savingProblem, setSavingProblem] = useState(false);

  // Bottom results panel state
  const [bottomTab, setBottomTab] = useState("cases"); // "cases" | "custom" | "output"
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [executionResult, setExecutionResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  // Resizable split panel state (percentage width of left panel on desktop)
  const [leftWidthPct, setLeftWidthPct] = useState(42);
  const splitContainerRef = useRef(null);
  const draggingRef = useRef(false);
  const lineGutterRef = useRef(null);
  const runRef = useRef(null);
  const submitRef = useRef(null);
  const draftTimerRef = useRef(null);
  const languageInitRef = useRef(false);

  // Optional Focus Mode state
  const [focusMode, setFocusMode] = useState(false);
  const [focusWarnings, setFocusWarnings] = useState(0);
  const [warningBanner, setWarningBanner] = useState("");
  const [fullscreenNote, setFullscreenNote] = useState("");
  const wasAwayRef = useRef(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const listData = await apiRequest("/api/problems");
      const list = Array.isArray(listData.problems) ? listData.problems : [];
      setProblemList(list);

      if (list.length === 0) {
        setProblem(null);
        return;
      }

      const wantedSlug = problemParam || list[0].slug;
      const detailData = await apiRequest(
        `/api/problems/${encodeURIComponent(wantedSlug)}`
      );
      setProblem(detailData.problem);

      if (!problemParam) {
        router.replace(`/workspace?problem=${detailData.problem.slug}`);
      }

      const token = getToken();
      if (token) {
        const [savedData, editorState] = await Promise.all([
          apiRequest("/api/problems/saved", { token }).catch(() => null),
          apiRequest(`/api/problems/${encodeURIComponent(wantedSlug)}/editor-state`, { token }).catch(() => null),
        ]);
        if (savedData && Array.isArray(savedData.problems)) {
          setSavedSlugs(savedData.problems.map((item) => item.slug));
        }

        const storedUser = getStoredUser();
        const uid = storedUser?.id || "anon";
        if (!languageInitRef.current) {
          const pref = editorState?.preferredLanguage || storedUser?.preferredLanguage;
          if (pref && LANGUAGES.some((l) => l.id === pref)) {
            setLanguage(pref);
          }
          languageInitRef.current = true;
        }

        const restored = {};
        for (const langObj of LANGUAGES) {
          const lid = langObj.id;
          let localDraft = null;
          try {
            localDraft = window.localStorage.getItem(`codearena_draft:${uid}:${detailData.problem.slug}:${lid}`);
          } catch {
            localDraft = null;
          }
          const serverCode =
            editorState?.draftsByLang?.[lid] ??
            editorState?.latestSubmissionsByLang?.[lid] ??
            null;
          if (typeof localDraft === "string") {
            restored[`${detailData.problem.slug}:${lid}`] = localDraft;
          } else if (typeof serverCode === "string") {
            restored[`${detailData.problem.slug}:${lid}`] = serverCode;
          }
        }
        if (Object.keys(restored).length > 0) {
          setCodeByKey((prev) => ({ ...prev, ...restored }));
        }
      }
    } catch (err) {
      setError(err.message || "Could not load this problem. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [problemParam, router]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const loadSubmissions = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setSubmissions([]);
      setSubmissionsError("Please log in to see your past submissions.");
      return;
    }

    setSubmissionsLoading(true);
    setSubmissionsError("");

    try {
      const data = await apiRequest("/api/submissions", { token });
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    } catch (err) {
      setSubmissions([]);
      setSubmissionsError(
        err.message || "Could not load your submissions. Please try again."
      );
    } finally {
      setSubmissionsLoading(false);
    }
  }, []);

  // Load past submissions whenever the Submissions tab is opened.
  useEffect(() => {
    if (leftTab === "submissions") {
      setSelectedSubmission(null);
      loadSubmissions();
    }
  }, [leftTab, loadSubmissions]);

  async function handleViewSubmission(id) {
    const token = getToken();
    if (!token) return;
    setDetailLoading(true);
    setSubmissionsError("");
    try {
      const data = await apiRequest(`/api/submissions/${id}`, { token });
      setSelectedSubmission(data.submission || null);
    } catch (err) {
      setSubmissionsError(err.message || "Could not load submission details.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleToggleSaveProblem() {
    if (!problem) return;
    const token = getToken();
    if (!token) return;
    const isSaved = savedSlugs.includes(problem.slug);
    setSavingProblem(true);
    try {
      await apiRequest(`/api/problems/${encodeURIComponent(problem.slug)}/save`, {
        method: isSaved ? "DELETE" : "POST",
        token,
      });
      setSavedSlugs((prev) =>
        isSaved ? prev.filter((item) => item !== problem.slug) : [...prev, problem.slug]
      );
    } catch {
      // Ignore transient save errors
    } finally {
      setSavingProblem(false);
    }
  }

  // Clear AI analysis and result state when the problem changes
  useEffect(() => {
    setAnalysis(null);
    setAnalysisError("");
    setAiHint(null);
    setHintStep(1);
    setAiExplain(null);
    setAiDebug(null);
    setAiTestCases([]);
    setLeftTab("description");
    setHintsOpen(false);
    setActiveCaseIndex(0);
    setExecutionResult(null);
    setBottomTab("cases");
    setCustomInput("");
  }, [problemParam]);

  // Handle mouse drag for resizing left & right panels on desktop
  useEffect(() => {
    const handleMouseMove = (event) => {
      if (!draggingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const rawPct = ((event.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(62, Math.max(26, rawPct));
      setLeftWidthPct(clamped);
    };

    const handleMouseUp = () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        document.body.style.userSelect = "";
        document.body.style.cursor = "";
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  // Optional Focus Mode listeners: tab switches, window focus loss, and fullscreen exit
  useEffect(() => {
    if (contestParam) {
      setFocusMode(true);
    }
    return () => {
      if (contestParam && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [contestParam]);

  useEffect(() => {
    if (!focusMode) return;

    const handleAway = (reason) => {
      console.warn("[FocusMode]", new Date().toISOString(), reason);
      if (!wasAwayRef.current) {
        wasAwayRef.current = true;
        setFocusWarnings((count) => count + 1);
        setWarningBanner(reason);
      }
    };

    const handleReturn = () => {
      wasAwayRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleAway(
          "Focus Mode detected that you switched tabs or minimized the browser."
        );
      } else {
        handleReturn();
      }
    };

    const handleWindowBlur = () => {
      handleAway("Focus Mode detected that the window lost focus.");
    };

    const handleWindowFocus = () => {
      handleReturn();
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        handleAway("Fullscreen exited during active session.");
      } else {
        wasAwayRef.current = false;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [focusMode]);

  function startResizing() {
    draggingRef.current = true;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";
  }

  // Keyboard shortcuts: Ctrl/Cmd + ' runs the code, Ctrl/Cmd + Enter submits it.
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

  // Share current Workspace code with AI Mentor (disabled in contest/battle mode).
  useEffect(() => {
    if (!problem || contestParam || battleParam || roomParam) {
      clearMentorContext();
      return () => clearMentorContext();
    }
    const key = `${problem.slug}:${language}`;
    const starter = problem.starterCode || {};
    const liveCode = codeByKey[key] ?? starter[language] ?? "";
    const lastErr =
      executionResult?.judge?.compileMessage ||
      executionResult?.judge?.runtimeMessage ||
      executionResult?.run?.compileMessage ||
      executionResult?.run?.runtimeMessage ||
      "";
    const lastVerdict =
      executionResult?.judge?.verdict || executionResult?.run?.verdict || "";
    setMentorContext({
      page: "workspace",
      problemTitle: problem.title,
      language,
      code: liveCode,
      lastVerdict,
      lastError: lastErr,
    });
    return () => clearMentorContext();
  }, [problem, language, codeByKey, executionResult, contestParam, battleParam, roomParam]);

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center p-8 text-sm text-text-muted">
        Loading workspace...
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <section
          role="alert"
          className="flex w-full max-w-md flex-col items-center rounded-2xl border border-[#FB7185]/45 bg-surface px-6 py-10 text-center"
        >
          <h1 className="font-brand text-lg font-bold text-foreground">
            Could not load this problem
          </h1>
          <p className="mt-1 text-sm text-text-muted">{error}</p>
          <button
            type="button"
            onClick={loadWorkspace}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!problem) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <section className="flex w-full max-w-md flex-col items-center rounded-2xl border border-border bg-surface px-6 py-10 text-center">
          <h1 className="font-brand text-lg font-bold text-foreground">
            No problems yet
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Problems will show here after they are added to the database.
          </p>
          <Link
            href="/practice"
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
          >
            Go to Practice
          </Link>
        </section>
      </main>
    );
  }

  const problemIndex = problemList.findIndex((item) => item.slug === problem.slug);
  const prevProblem = problemIndex > 0 ? problemList[problemIndex - 1] : null;
  const nextProblem =
    problemIndex >= 0 && problemIndex < problemList.length - 1
      ? problemList[problemIndex + 1]
      : null;

  const hints = Array.isArray(problem.hints) ? problem.hints : [];
  const starterCode = problem.starterCode || {};
  const examples = Array.isArray(problem.examples) ? problem.examples : [];
  const sampleCases = examples.map((example, idx) => ({
    id: example.id,
    label: `Case ${idx + 1}`,
    input: example.input,
    expected: example.output,
    explanation: example.explanation,
  }));

  const editorKey = `${problem.slug}:${language}`;
  const currentCode = codeByKey[editorKey] ?? starterCode[language] ?? "";
  const activeLanguageMeta =
    LANGUAGES.find((item) => item.id === language) ?? LANGUAGES[0];
  const lineCount = Math.max(12, currentCode.split("\n").length);
  const safeCaseIndex = sampleCases.length
    ? Math.min(activeCaseIndex, sampleCases.length - 1)
    : 0;
  const activeCase = sampleCases[safeCaseIndex] || null;

  function handleNavigateProblem(targetProblem) {
    if (!targetProblem) return;
    router.push(`/workspace?problem=${targetProblem.slug}`);
  }

  function handleCodeChange(value) {
    setCodeByKey((prev) => ({ ...prev, [editorKey]: value }));
    const storedUser = getStoredUser();
    const uid = storedUser?.id || "anon";
    try {
      window.localStorage.setItem(`codearena_draft:${uid}:${problem.slug}:${language}`, value);
    } catch {
      // Ignore storage errors
    }

    const token = getToken();
    if (!token) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    const slugSnapshot = problem.slug;
    const langSnapshot = language;
    draftTimerRef.current = setTimeout(() => {
      apiRequest(`/api/problems/${encodeURIComponent(slugSnapshot)}/draft`, {
        method: "PUT",
        body: { language: langSnapshot, code: value },
        token,
      }).catch(() => {});
    }, 500);
  }

  function handleLanguageSelect(nextLang) {
    setLanguage(nextLang);
    const token = getToken();
    if (!token) return;
    apiRequest("/api/auth/language", {
      method: "PUT",
      body: { language: nextLang },
      token,
    })
      .then((res) => {
        if (res?.user) updateStoredUser(res.user);
      })
      .catch(() => {});
  }

  function handleEditorKeyDown(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${currentCode.slice(0, start)}  ${currentCode.slice(end)}`;
      handleCodeChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  }

  function handleEditorScroll(event) {
    if (lineGutterRef.current) {
      lineGutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  }

  function handleResetCode() {
    setCodeByKey((prev) => ({
      ...prev,
      [editorKey]: starterCode[language] ?? "",
    }));
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = currentCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  async function toggleFocusMode() {
    if (!focusMode) {
      setFocusMode(true);
      setWarningBanner("");
      setFullscreenNote("");
      wasAwayRef.current = false;

      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        setFullscreenNote(
          "Fullscreen was blocked by your browser, but Focus Mode tab/window detection is active."
        );
      }
    } else {
      setFocusMode(false);
      setWarningBanner("");
      setFullscreenNote("");
      wasAwayRef.current = false;

      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore browser exit fullscreen errors
      }
    }
  }

  async function analyzeCurrentCode() {
    const token = getToken();
    if (!token) {
      throw new Error("Please log in to use AI analysis.");
    }

    const data = await apiRequest(
      `/api/problems/${encodeURIComponent(problem.slug)}/analyze`,
      {
        method: "POST",
        body: { code: currentCode, language },
        token,
      }
    );
    return data.analysis;
  }

  async function submitCurrentCode() {
    const token = getToken();
    if (!token) {
      throw new Error("Please log in to submit your code.");
    }

    if (contestParam) {
      return apiRequest(
        `/api/contests/${encodeURIComponent(contestParam)}/submit`,
        {
          method: "POST",
          body: { problemSlug: problem.slug, code: currentCode, language },
          token,
        }
      );
    }

    return apiRequest(
      `/api/problems/${encodeURIComponent(problem.slug)}/submit`,
      {
        method: "POST",
        body: { code: currentCode, language },
        token,
      }
    );
  }

  async function runCurrentCode() {
    const token = getToken();
    if (!token) {
      throw new Error("Please log in to run your code.");
    }

    return apiRequest(
      `/api/problems/${encodeURIComponent(problem.slug)}/run`,
      {
        method: "POST",
        body: {
          code: currentCode,
          language,
          customInput: customInput.trim() ? customInput : undefined,
        },
        token,
      }
    );
  }

  async function handleRunCode() {
    setBottomTab("output");

    if (!currentCode.trim()) {
      setExecutionResult({
        mode: "run",
        passedCount: 0,
        totalCount: 0,
        verdict: "Editor is empty",
        message: "Write your code first, then click Run.",
        runtime: "—",
        memory: "—",
        results: [],
      });
      return;
    }

    setIsRunning(true);

    try {
      const data = await runCurrentCode();
      setExecutionResult({
        mode: "run",
        verdict: data.verdict,
        passed: data.passed,
        passedCount: data.passedCount ?? 0,
        totalCount: data.totalCount ?? 0,
        message: data.message,
        runtime: data.time ? `${data.time} s` : "0 s",
        memory: data.memory ? `${data.memory} KB` : "—",
        compileMessage: data.compileMessage || "",
        runtimeMessage: data.runtimeMessage || "",
        results: Array.isArray(data.results) ? data.results : [],
      });
    } catch (err) {
      const message = err.message || "Could not run your code. Please try again.";
      setExecutionResult({
        mode: "run",
        verdict: "Could not run code",
        passed: false,
        passedCount: 0,
        totalCount: 0,
        message,
        runtime: "—",
        memory: "—",
        results: [],
      });
    } finally {
      setIsRunning(false);
    }
  }

  async function handleSubmitCode() {
    setBottomTab("output");

    if (!currentCode.trim()) {
      setAnalysis(null);
      setExecutionResult({
        mode: "submit",
        verdict: "Not Accepted",
        accepted: false,
        message: "Editor is empty. Write your solution first.",
        results: [],
      });
      return;
    }

    setIsRunning(true);
    setAnalysisLoading(true);
    setAnalysisError("");

    try {
      const data = await submitCurrentCode();
      const result = data.analysis || null;
      const judge = data.judge || null;
      const accepted = judge ? judge.accepted === true : result ? result.isAccepted === true : false;
      const verdictHeading = judge ? judge.verdict : (accepted ? "Accepted" : "Wrong Answer");
      const xpEarned = Number(data.xpEarned) || 0;
      const pointsEarned = Number(data.pointsEarned) || 0;

      let message = "Submission saved to the database.";
      const storedUser = getStoredUser();
      const uid = storedUser?.id || "anon";
      try {
        window.localStorage.setItem(`codearena_draft:${uid}:${problem.slug}:${language}`, currentCode);
      } catch {
        // Ignore storage errors
      }
      if (data.stats && storedUser) {
        updateStoredUser({
          ...storedUser,
          xp: data.stats.xp,
          level: data.stats.level,
          preferredLanguage: language,
        });
      }
      if (contestParam) {
        if (pointsEarned > 0) {
          message += ` +${pointsEarned} contest points earned.`;
        } else if (accepted) {
          message += " Already solved in this contest (no extra points).";
        }
      } else if (xpEarned > 0) {
        message += ` +${xpEarned} XP earned.`;
      } else if (accepted) {
        message += " You already solved this problem before, so no extra XP.";
      }

      setAnalysis(result);
      setAnalysisError(
        data.aiDisabled
          ? "AI analysis is disabled during contests."
          : !result || data.analysisUnavailable
            ? "AI analysis unavailable"
            : ""
      );
      if (!contestParam) {
        setLeftTab("ai");
      }
      setExecutionResult({
        mode: "submit",
        verdict: verdictHeading,
        reason: judge ? judge.reason : "",
        accepted,
        aiVerdict: result ? result.verdict : "",
        summary: result ? result.summary : "",
        timeComplexity: result ? result.timeComplexity : "",
        spaceComplexity: result ? result.spaceComplexity : "",
        effectivenessScore: result ? result.effectivenessScore : null,
        judge,
        xpEarned,
        stats: data.stats || null,
        message,
        results: [],
      });
    } catch (err) {
      const message = err.message || "Could not submit your code. Please try again.";
      setAnalysis(null);
      setAnalysisError("AI analysis unavailable");
      setExecutionResult({
        mode: "submit",
        verdict: "Submission Failed",
        reason: message,
        accepted: false,
        message,
        results: [],
      });
    } finally {
      setIsRunning(false);
      setAnalysisLoading(false);
    }
  }

  async function handleRetryAnalysis() {
    if (lastAiAction === "hint") return handleAiHint(hintStep);
    if (lastAiAction === "explain") return handleAiExplain();
    if (lastAiAction === "debug") return handleAiDebug();
    if (lastAiAction === "test-cases") return handleAiTestCases();
    if (!currentCode.trim()) return;
    setLastAiAction("review");
    setAnalysisLoading(true);
    setAnalysisError("");
    try {
      const result = await analyzeCurrentCode();
      if (executionResult && executionResult.mode === "submit") {
        // AI must never change the Judge0 verdict.
        result.isAccepted = executionResult.accepted === true;
        if (!executionResult.accepted) result.verdict = executionResult.verdict;
      }
      setAnalysis(result);
    } catch (err) {
      setAnalysis(null);
      setAnalysisError(err.message || "AI analysis unavailable");
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function handleAiHint(stepToFetch = 1) {
    const token = getToken();
    if (!token) {
      setAnalysisError("Please log in to use AI Hint.");
      return;
    }
    setLastAiAction("hint");
    setHintStep(stepToFetch);
    setAnalysisLoading(true);
    setAnalysisError("");
    setLeftTab("ai");
    try {
      const data = await apiRequest(
        `/api/problems/${encodeURIComponent(problem.slug)}/ai/hint`,
        {
          method: "POST",
          body: { code: currentCode, language, step: stepToFetch, contestId: contestParam || undefined },
          token,
        }
      );
      setAiHint(data.hint);
    } catch (err) {
      setAnalysisError(err.message || "Could not load AI Hint.");
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function handleAiExplain() {
    const token = getToken();
    if (!token) {
      setAnalysisError("Please log in to use Explain Code.");
      return;
    }
    if (!currentCode.trim()) {
      setAnalysisError("Write some code first, then click Explain Code.");
      return;
    }
    setLastAiAction("explain");
    setAnalysisLoading(true);
    setAnalysisError("");
    setLeftTab("ai");
    try {
      const data = await apiRequest(
        `/api/problems/${encodeURIComponent(problem.slug)}/ai/explain`,
        {
          method: "POST",
          body: { code: currentCode, language, contestId: contestParam || undefined },
          token,
        }
      );
      setAiExplain(data.explanation);
    } catch (err) {
      setAnalysisError(err.message || "Could not explain your code.");
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function handleAiDebug() {
    const token = getToken();
    if (!token) {
      setAnalysisError("Please log in to use AI Debug.");
      return;
    }
    if (!currentCode.trim()) {
      setAnalysisError("Write some code first, then click Debug.");
      return;
    }
    setLastAiAction("debug");
    setAnalysisLoading(true);
    setAnalysisError("");
    setLeftTab("ai");

    const j = executionResult?.judge || null;
    const judgeError = executionResult
      ? {
          verdict: executionResult.verdict,
          reason: executionResult.reason,
          compileMessage: j?.compileMessage || "",
          runtimeMessage: j?.runtimeMessage || "",
          failedTest: j?.failedTest || executionResult.results?.find((r) => !r.passed) || null,
        }
      : null;

    try {
      const data = await apiRequest(
        `/api/problems/${encodeURIComponent(problem.slug)}/ai/debug`,
        {
          method: "POST",
          body: { code: currentCode, language, judgeError, contestId: contestParam || undefined },
          token,
        }
      );
      setAiDebug(data.debug);
    } catch (err) {
      setAnalysisError(err.message || "Could not debug your code.");
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function handleAiTestCases() {
    const token = getToken();
    if (!token) {
      setAnalysisError("Please log in to generate test cases.");
      return;
    }
    setLastAiAction("test-cases");
    setAnalysisLoading(true);
    setAnalysisError("");
    try {
      const data = await apiRequest(
        `/api/problems/${encodeURIComponent(problem.slug)}/ai/test-cases`,
        {
          method: "POST",
          body: { contestId: contestParam || undefined },
          token,
        }
      );
      const list = Array.isArray(data.testCases) ? data.testCases : [];
      setAiTestCases(list);
      if (list.length > 0) {
        setCustomInput(list[0].input);
        setBottomTab("custom");
      }
    } catch (err) {
      setAnalysisError(err.message || "Could not generate test cases.");
    } finally {
      setAnalysisLoading(false);
    }
  }

  // Keep the shortcut handlers up to date with the latest code and state.
  runRef.current = isRunning ? null : handleRunCode;
  submitRef.current = isRunning ? null : handleSubmitCode;

  const acceptanceLabel =
    problem.acceptanceRate === null || problem.acceptanceRate === undefined
      ? "No submissions yet"
      : `${problem.acceptanceRate}% (${problem.acceptedSubmissions}/${problem.totalSubmissions})`;

  const contextLabel = roomParam
    ? `Room ${roomParam}`
    : battleParam
      ? `Battle`
      : contestParam
        ? `Contest`
        : modeParam === "playground"
          ? "Playground"
          : "Practice";

  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      {/* A. Top Workspace Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border bg-surface px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link
            href={contestParam ? `/contests/${encodeURIComponent(contestParam)}` : "/practice"}
            className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-primary/50 hover:text-foreground"
          >
            ← {contextLabel}
          </Link>

          <h1 className="font-brand truncate text-sm font-bold text-foreground sm:text-base">
            {problemIndex + 1}. {problem.title}
          </h1>

          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
              DIFFICULTY_BADGE[problem.difficulty] || ""
            }`}
          >
            {problem.difficulty}
          </span>

          {/* Previous / Next problem buttons */}
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-border bg-surface-secondary text-[11px]">
            <button
              type="button"
              disabled={!prevProblem}
              onClick={() => handleNavigateProblem(prevProblem)}
              className="px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous problem"
            >
              ‹ Prev
            </button>
            <span className="h-4 w-px bg-border" aria-hidden="true" />
            <button
              type="button"
              disabled={!nextProblem}
              onClick={() => handleNavigateProblem(nextProblem)}
              className="px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next problem"
            >
              Next ›
            </button>
          </div>
        </div>

        {/* Right Controls: Save, Focus Mode, Language, Run, Submit */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSaveProblem}
            disabled={savingProblem}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              savedSlugs.includes(problem.slug)
                ? "border-secondary/50 bg-secondary/15 text-secondary"
                : "border-border bg-surface-secondary text-text-muted hover:border-secondary/50 hover:text-foreground"
            }`}
          >
            {savedSlugs.includes(problem.slug) ? "Saved" : "Save"}
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-pressed={focusMode}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              focusMode
                ? "border-secondary/50 bg-secondary/15 text-secondary hover:bg-secondary/25"
                : "border-border bg-surface-secondary text-text-muted hover:border-[#8B7CF6] hover:text-foreground"
            }`}
          >
            {focusMode
              ? `Exit Focus${focusWarnings > 0 ? ` (${focusWarnings})` : ""}`
              : "Focus Mode"}
          </button>

          <select
            value={language}
            onChange={(event) => handleLanguageSelect(event.target.value)}
            aria-label="Select programming language"
            className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunCode}
            disabled={isRunning}
            title="Run (Ctrl + ')"
            className="inline-flex h-8 items-center rounded-lg border border-success/50 bg-success/15 px-3.5 text-xs font-bold text-success transition-colors hover:bg-success/25 disabled:opacity-60"
          >
            {isRunning ? "Running..." : "Run"}
          </button>

          <button
            type="button"
            onClick={handleSubmitCode}
            disabled={isRunning}
            title="Submit (Ctrl + Enter)"
            className="inline-flex h-8 items-center rounded-lg bg-primary px-4 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] disabled:opacity-60"
          >
            Submit
          </button>
        </div>
      </div>

      {/* Optional Focus Mode Notices */}
      {focusMode && (warningBanner || fullscreenNote) && (
        <div className="space-y-1.5 border-b border-border bg-surface-secondary/70 px-4 py-2 text-xs">
          {warningBanner && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#FB7185]/45 bg-[#FB7185]/15 px-3 py-1.5 text-[#FBCFE8]"
            >
              <span>
                <strong className="font-semibold text-[#FB7185]">
                  Warning ({focusWarnings}):
                </strong>{" "}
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
                <button
                  type="button"
                  onClick={() => setWarningBanner("")}
                  className="font-semibold text-foreground hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {fullscreenNote && (
            <p className="text-[11px] text-secondary">{fullscreenNote}</p>
          )}
        </div>
      )}

      {/* Main Split Area (Left: Problem, Right: Editor + Bottom Test Results) */}
      <div
        ref={splitContainerRef}
        className="flex flex-1 flex-col gap-3 p-3 lg:flex-row lg:gap-0 lg:p-3.5"
      >
        {/* B. Left Panel — Problem Description */}
        <section
          aria-label="Problem description"
          style={{ flexBasis: `${leftWidthPct}%` }}
          className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5 lg:max-h-[calc(100vh-140px)] lg:shrink-0 lg:overflow-y-auto"
        >
          {/* Left panel tabs */}
          <div className="flex shrink-0 gap-1.5 border-b border-border pb-2 text-xs">
            {[
              { key: "description", label: "Description" },
              ...(!contestParam ? [{ key: "ai", label: "AI Analysis" }] : []),
              { key: "submissions", label: "Submissions" },
            ].map((tab) => {
              const active = leftTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setLeftTab(tab.key)}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                    active
                      ? "bg-primary text-background"
                      : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {leftTab === "description" && (
            <>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  DIFFICULTY_BADGE[problem.difficulty] || ""
                }`}
              >
                {problem.difficulty}
              </span>
              {problem.topic && (
                <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
                  {problem.topic}
                </span>
              )}
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
                Acceptance:{" "}
                <strong className="font-semibold text-foreground">
                  {acceptanceLabel}
                </strong>
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
                Reward:{" "}
                <strong className="font-semibold text-foreground">
                  +{problem.xpReward} XP
                </strong>
              </span>
            </div>

            <h2 className="font-brand mt-3 text-xl font-bold tracking-tight text-foreground">
              {problem.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              {problem.description}
            </p>
          </div>

          {/* Input / Output format */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-secondary p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                Input Format
              </p>
              <p className="text-xs text-foreground">{problem.inputFormat}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface-secondary p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                Output Format
              </p>
              <p className="text-xs text-foreground">{problem.outputFormat}</p>
            </div>
          </div>

          {/* Examples */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
              Examples
            </h3>
            {examples.length === 0 ? (
              <p className="rounded-xl border border-border bg-surface-secondary p-3.5 text-xs text-text-muted">
                No examples are added for this problem yet.
              </p>
            ) : (
              examples.map((ex) => (
                <div
                  key={ex.id}
                  className="space-y-1 rounded-xl border border-border bg-surface-secondary p-3.5 font-mono text-xs"
                >
                  <p>
                    <span className="font-semibold text-text-muted">Input: </span>
                    <span className="whitespace-pre-wrap text-foreground">
                      {ex.input}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-text-muted">Output: </span>
                    <span className="text-success">{ex.output}</span>
                  </p>
                  {ex.explanation && (
                    <p className="pt-1 font-sans text-xs text-text-muted">
                      {ex.explanation}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Constraints */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
              Constraints
            </h3>
            <p className="mt-2 rounded-xl border border-border bg-surface-secondary p-3 font-mono text-xs text-foreground/90">
              {problem.constraints}
            </p>
          </div>

          {/* Collapsible Hints */}
          <div className="rounded-xl border border-border bg-surface-secondary/70 p-3.5">
            <button
              type="button"
              onClick={() => setHintsOpen((prev) => !prev)}
              aria-expanded={hintsOpen}
              className="flex w-full items-center justify-between text-xs font-semibold text-foreground"
            >
              <span>Hints ({hints.length})</span>
              <span className="text-text-muted">{hintsOpen ? "▲" : "▼"}</span>
            </button>
            {hintsOpen && (
              <div className="mt-2.5 border-t border-border/70 pt-2.5 text-xs text-text-muted">
                {hints.length === 0 ? (
                  <p>No hints are added for this problem yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {hints.map((hint, idx) => (
                      <li key={idx}>
                        <strong className="text-secondary">Hint {idx + 1}:</strong>{" "}
                        {hint}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

            </>
          )}

          {/* AI Code Analysis & Assistant */}
          {leftTab === "ai" && (
            <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
              AI Assistant
            </h3>

            <p className="text-[11px] text-text-muted">
              Get step-by-step hints, code explanations, Judge0 error debugging,
              or generated custom inputs. AI is disabled during live contests and battles.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                onClick={() => {
                  setLastAiAction("review");
                  handleRetryAnalysis();
                }}
                className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-[11px] font-semibold text-foreground hover:border-primary disabled:opacity-50"
              >
                AI Review
              </button>
              <button
                type="button"
                disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                onClick={() => handleAiHint(1)}
                className="rounded-lg border border-secondary/50 bg-secondary/15 px-2.5 py-1.5 text-[11px] font-semibold text-secondary hover:bg-secondary/25 disabled:opacity-50"
              >
                Hint
              </button>
              <button
                type="button"
                disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                onClick={handleAiExplain}
                className="rounded-lg border border-[#8B7CF6]/50 bg-[#8B7CF6]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#C4BBFF] hover:bg-[#8B7CF6]/25 disabled:opacity-50"
              >
                Explain Code
              </button>
              <button
                type="button"
                disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                onClick={handleAiDebug}
                className="rounded-lg border border-[#FB7185]/50 bg-[#FB7185]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#FB7185] hover:bg-[#FB7185]/25 disabled:opacity-50"
              >
                Debug
              </button>
              <button
                type="button"
                disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                onClick={handleAiTestCases}
                className="rounded-lg border border-success/50 bg-success/15 px-2.5 py-1.5 text-[11px] font-semibold text-success hover:bg-success/25 disabled:opacity-50"
              >
                Generate Test Cases
              </button>
            </div>

            {analysisLoading && (
              <p className="rounded-xl border border-[#8B7CF6]/40 bg-surface-secondary p-3 text-xs text-[#C4BBFF]">
                Working on your AI request...
              </p>
            )}

            {analysisError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/10 p-3 text-xs text-[#FBCFE8]"
              >
                <span>{analysisError}</span>
                <button
                  type="button"
                  onClick={handleRetryAnalysis}
                  disabled={analysisLoading}
                  className="rounded-lg border border-[#FB7185]/50 bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary disabled:opacity-60"
                >
                  Retry
                </button>
              </div>
            )}

            {analysis && (
              <div className="space-y-3 rounded-xl border border-[#8B7CF6]/40 bg-surface-secondary p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p
                      className={`font-bold ${
                        analysis.isAccepted ? "text-success" : "text-[#FB7185]"
                      }`}
                    >
                      {analysis.isAccepted ? "Accepted" : "Not Accepted"}
                    </p>
                    <p className="mt-0.5 font-semibold text-[#C4BBFF]">
                      {analysis.verdict}
                    </p>
                    <p className="mt-0.5 text-text-muted">{analysis.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnalysis(null)}
                    className="text-text-muted hover:text-foreground"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-border bg-background/60 p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                      Time Complexity
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                      {analysis.timeComplexity}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/60 p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                      Space Complexity
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                      {analysis.spaceComplexity}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-text-muted">
                      Code effectiveness
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        SCORE_STYLES(analysis.effectivenessScore).text
                      }`}
                    >
                      {analysis.effectivenessScore} / 100
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-background/70">
                    <div
                      className={`h-full rounded-full ${
                        SCORE_STYLES(analysis.effectivenessScore).bar
                      }`}
                      style={{ width: `${analysis.effectivenessScore}%` }}
                    />
                  </div>
                </div>

                {analysis.strengths.length > 0 && (
                  <div>
                    <p className="font-semibold text-success">What is good</p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-text-muted">
                      {analysis.strengths.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.improvements.length > 0 && (
                  <div>
                    <p className="font-semibold text-[#FB7185]">
                      What can be better
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-text-muted">
                      {analysis.improvements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {aiHint && (
              <div className="space-y-2 rounded-xl border border-secondary/40 bg-surface-secondary p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-secondary">
                    Step {aiHint.step} / 3 · {aiHint.title}
                  </p>
                  {aiHint.step < 3 && (
                    <button
                      type="button"
                      disabled={analysisLoading}
                      onClick={() => handleAiHint(aiHint.step + 1)}
                      className="rounded-lg border border-secondary/50 bg-surface px-2.5 py-1 text-[11px] font-semibold text-secondary hover:bg-secondary/15"
                    >
                      Next Hint →
                    </button>
                  )}
                </div>
                <p className="text-foreground">{aiHint.guidance}</p>
                <p className="text-[11px] italic text-text-muted">{aiHint.nextQuestion}</p>
              </div>
            )}

            {aiExplain && (
              <div className="space-y-2 rounded-xl border border-[#8B7CF6]/40 bg-surface-secondary p-3.5 text-xs">
                <p className="font-bold text-[#C4BBFF]">Code Explanation</p>
                <p className="text-foreground">{aiExplain.overview}</p>
                {aiExplain.stepByStep?.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-text-muted">
                    {aiExplain.stepByStep.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                )}
                <p className="font-mono text-[11px] text-secondary">{aiExplain.complexity}</p>
                {aiExplain.keyTakeaway && (
                  <p className="text-[11px] text-text-muted">{aiExplain.keyTakeaway}</p>
                )}
              </div>
            )}

            {aiDebug && (
              <div className="space-y-2 rounded-xl border border-[#FB7185]/45 bg-surface-secondary p-3.5 text-xs">
                <p className="font-bold text-[#FB7185]">AI Debug</p>
                <p className="text-foreground"><strong>Root cause:</strong> {aiDebug.rootCause}</p>
                <p className="text-text-muted"><strong>Where it fails:</strong> {aiDebug.whereItFails}</p>
                <p className="text-success"><strong>Suggestion:</strong> {aiDebug.fixSuggestion}</p>
              </div>
            )}

            {aiTestCases.length > 0 && (
              <div className="space-y-2 rounded-xl border border-success/40 bg-surface-secondary p-3.5 text-xs">
                <p className="font-bold text-success">
                  Generated Test Inputs (click one to load into Custom Input, then click Run)
                </p>
                <div className="space-y-1.5">
                  {aiTestCases.map((tc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCustomInput(tc.input);
                        setBottomTab("custom");
                      }}
                      className="block w-full rounded-lg border border-border bg-background/70 p-2 text-left hover:border-success"
                    >
                      <span className="font-semibold text-foreground">{tc.label}</span>
                      <pre className="mt-0.5 truncate font-mono text-[11px] text-text-muted">{tc.input}</pre>
                    </button>
                  ))}
                </div>
              </div>
            )}
            </div>
          )}

          {/* Past submissions of the logged-in user */}
          {leftTab === "submissions" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
                  My Submissions
                </h3>
                <button
                  type="button"
                  onClick={loadSubmissions}
                  disabled={submissionsLoading}
                  className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-60"
                >
                  {submissionsLoading ? "Loading..." : "Refresh"}
                </button>
              </div>

              <p className="text-[11px] text-text-muted">
                Your latest practice submissions, newest first.
              </p>

              {submissionsError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/10 p-3 text-xs text-[#FBCFE8]"
                >
                  {submissionsError}
                </p>
              )}

              {!submissionsLoading && !submissionsError && submissions.length === 0 && (
                <p className="rounded-xl border border-border bg-surface-secondary p-3.5 text-xs text-text-muted">
                  No submissions yet. Click Submit on any problem to save your first one.
                </p>
              )}

              {detailLoading && (
                <p className="rounded-xl border border-border bg-surface-secondary p-3 text-xs text-text-muted">
                  Loading submission details...
                </p>
              )}

              {selectedSubmission ? (
                <div className="space-y-3 rounded-xl border border-border bg-surface-secondary p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSubmission(null)}
                      className="font-semibold text-primary hover:underline"
                    >
                      ← Back to list
                    </button>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                        selectedSubmission.accepted
                          ? "border-success/40 bg-success/15 text-success"
                          : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                      }`}
                    >
                      {selectedSubmission.accepted ? "Accepted" : selectedSubmission.status}
                    </span>
                  </div>

                  <div>
                    <p className="font-semibold text-foreground">
                      {selectedSubmission.problemTitle}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-text-muted">
                      <span>{formatSubmittedAt(selectedSubmission.submittedAt)}</span>
                      <span>{languageLabel(selectedSubmission.language)}</span>
                      <span>Time: {formatTimeMs(selectedSubmission.executionTimeMs)}</span>
                      <span>Memory: {formatMemoryKb(selectedSubmission.memoryUsedKb)}</span>
                    </div>
                  </div>

                  <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-[#120e22] p-3 font-mono text-[11px] text-foreground">
                    {selectedSubmission.code}
                  </pre>
                </div>
              ) : (
                submissions.length > 0 && (
                  <div className="space-y-2">
                    {submissions.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-border bg-surface-secondary p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/workspace?problem=${encodeURIComponent(item.problemSlug)}`}
                            className="font-semibold text-foreground hover:text-primary hover:underline"
                          >
                            {item.problemTitle}
                          </Link>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                item.accepted
                                  ? "border-success/40 bg-success/15 text-success"
                                  : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                              }`}
                            >
                              {item.accepted ? "Accepted" : item.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleViewSubmission(item.id)}
                              className="rounded border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold text-text-muted hover:border-primary/50 hover:text-foreground"
                            >
                              View
                            </button>
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-muted">
                          <span>{formatSubmittedAt(item.submittedAt)}</span>
                          <span>{languageLabel(item.language)}</span>
                          <span>Time: {formatTimeMs(item.executionTimeMs)}</span>
                          <span>Memory: {formatMemoryKb(item.memoryUsedKb)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}

          {focusMode && (
            <p className="rounded-lg border border-border bg-surface-secondary/50 px-3 py-2 text-[11px] text-text-muted">
              Focus Mode is optional during normal practice. Browsers can detect
              tab switches and window blur, but cannot fully lock your OS.
            </p>
          )}
        </section>

        {/* Resizable Drag Handle (desktop only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and editor panels"
          onMouseDown={startResizing}
          title="Drag to resize panels"
          className="hidden w-3 shrink-0 cursor-col-resize items-center justify-center lg:flex"
        >
          <span className="h-14 w-1 rounded-full bg-border transition-colors hover:bg-primary" />
        </div>

        {/* C & D. Right Column — Code Editor + Bottom Test Results */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* C. Code Editor */}
          <CodeEditor
            fileExt={activeLanguageMeta.fileExt}
            languageLabel={activeLanguageMeta.label}
            code={currentCode}
            onChange={handleCodeChange}
            onCopy={handleCopyCode}
            onReset={handleResetCode}
            copied={copied}
          />

          {/* D. Bottom Panel — Test Results */}
          <section
            aria-label="Test cases and execution results"
            className="overflow-hidden rounded-2xl border border-border bg-surface"
          >
            {/* Bottom tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/60 px-3 py-2">
              <div role="tablist" className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { key: "cases", label: "Testcases" },
                  { key: "custom", label: "Custom Testcase" },
                  { key: "output", label: "Test Result" },
                ].map((tab) => {
                  const active = bottomTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setBottomTab(tab.key)}
                      className={`rounded-lg px-3 py-1 font-semibold transition-colors ${
                        active
                          ? "bg-primary text-background"
                          : "text-text-muted hover:bg-surface hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4">
              {/* Tab 1: Sample Test Cases */}
              {bottomTab === "cases" && (
                <div className="space-y-3">
                  {sampleCases.length === 0 ? (
                    <p className="rounded-xl border border-border bg-surface-secondary px-4 py-5 text-center text-xs text-text-muted">
                      This problem has no sample test cases yet.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {sampleCases.map((tc, idx) => (
                          <button
                            key={tc.id}
                            type="button"
                            onClick={() => setActiveCaseIndex(idx)}
                            className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                              safeCaseIndex === idx
                                ? "border-[#8B7CF6] bg-[#8B7CF6]/20 text-foreground"
                                : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                            }`}
                          >
                            {tc.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 font-mono text-xs sm:grid-cols-2">
                        <div className="rounded-xl border border-border bg-surface-secondary p-3">
                          <p className="mb-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                            Input
                          </p>
                          <p className="whitespace-pre-wrap text-foreground">
                            {activeCase.input}
                          </p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-secondary p-3">
                          <p className="mb-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                            Expected Output
                          </p>
                          <p className="text-success">{activeCase.expected}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Tab 2: Custom Test Case */}
              {bottomTab === "custom" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="custom-test-input"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Custom Test Input
                    </label>
                    <button
                      type="button"
                      disabled={analysisLoading || Boolean(contestParam || battleParam || roomParam)}
                      onClick={handleAiTestCases}
                      className="rounded-lg border border-success/50 bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success hover:bg-success/25 disabled:opacity-50"
                    >
                      {analysisLoading && lastAiAction === "test-cases" ? "Generating..." : "Generate Test Cases"}
                    </button>
                  </div>
                  <textarea
                    id="custom-test-input"
                    rows={3}
                    value={customInput}
                    onChange={(event) => setCustomInput(event.target.value)}
                    placeholder={
                      sampleCases[0]
                        ? `Example: ${sampleCases[0].input}`
                        : "Type your custom input here"
                    }
                    className="w-full resize-none rounded-xl border border-border bg-surface-secondary p-3 font-mono text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                  <p className="text-[11px] text-text-muted">
                    Custom test input is not run yet. Click <strong>Run</strong>{" "}
                    or <strong>Submit</strong> to check your code with AI.
                  </p>
                </div>
              )}

              {/* Tab 3: Execution Output */}
              {bottomTab === "output" && (
                <div className="space-y-3 text-xs">
                  {executionResult ? (
                    executionResult.mode === "submit" ? (
                      <>
                        <div
                          className={`rounded-xl border p-3.5 ${
                            executionResult.accepted === true
                              ? "border-success/40 bg-success/10"
                              : executionResult.accepted === false
                                ? "border-[#FB7185]/40 bg-[#FB7185]/10"
                                : "border-[#8B7CF6]/40 bg-surface-secondary"
                          }`}
                        >
                          <p
                            className={`text-base font-bold ${
                              executionResult.accepted === true
                                ? "text-success"
                                : executionResult.accepted === false
                                  ? "text-[#FB7185]"
                                  : "text-[#C4BBFF]"
                            }`}
                          >
                            {executionResult.verdict}
                          </p>
                          {executionResult.reason && (
                            <p className="mt-0.5 text-xs text-foreground">
                              {executionResult.reason}
                            </p>
                          )}
                          {executionResult.aiVerdict && (
                            <p className="mt-1 font-semibold text-foreground">
                              {executionResult.aiVerdict}
                            </p>
                          )}
                          {executionResult.summary && (
                            <p className="mt-1 text-text-muted">
                              {executionResult.summary}
                            </p>
                          )}
                          {executionResult.xpEarned > 0 && (
                            <p className="mt-1.5 text-sm font-bold text-secondary">
                              +{executionResult.xpEarned} XP earned
                            </p>
                          )}
                          <p className="mt-2 text-[11px] text-text-muted">
                            {executionResult.message}
                          </p>
                          {executionResult.judge && (
                            <div className="mt-2 space-y-2 border-t border-border/60 pt-2 text-[11px] text-text-muted">
                              <p className="font-semibold text-foreground">
                                Passed {executionResult.judge.passed} / {executionResult.judge.total} test cases
                                {executionResult.judge.time ? ` · ${executionResult.judge.time} s` : ""}
                                {executionResult.judge.memory ? ` · ${executionResult.judge.memory} KB` : ""}
                              </p>

                              {Array.isArray(executionResult.judge.testResults) && executionResult.judge.testResults.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {executionResult.judge.testResults.map((tr) => (
                                    <span
                                      key={tr.testNumber}
                                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                        tr.passed
                                          ? "border-success/40 bg-success/15 text-success"
                                          : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                                      }`}
                                    >
                                      Test {tr.testNumber}: {tr.passed ? "Passed" : "Failed"}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {executionResult.judge.firstFailedTest && (
                                executionResult.judge.firstFailedTest.isHidden ? (
                                  <div className="rounded-lg border border-[#FB7185]/35 bg-surface-secondary p-2.5 text-xs">
                                    <p className="font-semibold text-[#FB7185]">
                                      First Failed Test: Test {executionResult.judge.firstFailedTest.testNumber} (Hidden) — {executionResult.judge.firstFailedTest.verdict}
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-1 rounded-lg border border-[#FB7185]/35 bg-surface-secondary p-2.5 font-mono">
                                    <p className="font-sans font-semibold text-[#FB7185]">
                                      First Failed Test: Test {executionResult.judge.firstFailedTest.testNumber} — {executionResult.judge.firstFailedTest.verdict}
                                    </p>
                                    <p>
                                      <span className="font-sans font-semibold text-text-muted">Input: </span>
                                      <span className="whitespace-pre-wrap text-foreground">{executionResult.judge.firstFailedTest.input}</span>
                                    </p>
                                    <p>
                                      <span className="font-sans font-semibold text-text-muted">Expected output: </span>
                                      <span className="whitespace-pre-wrap text-success">{executionResult.judge.firstFailedTest.expected}</span>
                                    </p>
                                    {executionResult.judge.firstFailedTest.error ? (
                                      <p>
                                        <span className="font-sans font-semibold text-text-muted">Error: </span>
                                        <span className="whitespace-pre-wrap text-[#FB7185]">{executionResult.judge.firstFailedTest.error}</span>
                                      </p>
                                    ) : (
                                      <p>
                                        <span className="font-sans font-semibold text-text-muted">Your output: </span>
                                        <span className="whitespace-pre-wrap text-[#FB7185]">{executionResult.judge.firstFailedTest.got || "(no output)"}</span>
                                      </p>
                                    )}
                                  </div>
                                )
                              )}

                              {executionResult.judge.compileMessage && (
                                <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-border bg-surface-secondary p-2.5 font-mono text-[11px] text-[#FB7185]">
                                  {executionResult.judge.compileMessage}
                                </pre>
                              )}
                              {executionResult.judge.runtimeMessage && !executionResult.judge.compileMessage && (
                                <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-border bg-surface-secondary p-2.5 font-mono text-[11px] text-[#FB7185]">
                                  {executionResult.judge.runtimeMessage}
                                </pre>
                              )}
                            </div>
                          )}
                        </div>

                        {executionResult.timeComplexity && (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div className="rounded-xl border border-border bg-surface-secondary p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                                Time Complexity
                              </p>
                              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                                {executionResult.timeComplexity}
                              </p>
                            </div>
                            <div className="rounded-xl border border-border bg-surface-secondary p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                                Space Complexity
                              </p>
                              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                                {executionResult.spaceComplexity}
                              </p>
                            </div>
                            <div className="rounded-xl border border-border bg-surface-secondary p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                                Code Effectiveness
                              </p>
                              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                                {executionResult.effectivenessScore} / 100
                              </p>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5">
                          <div>
                            <span
                              className={`font-bold ${
                                executionResult.totalCount > 0 &&
                                executionResult.passedCount ===
                                  executionResult.totalCount
                                  ? "text-success"
                                  : "text-[#FB7185]"
                              }`}
                            >
                              {executionResult.totalCount > 0
                                ? `${executionResult.passedCount} / ${executionResult.totalCount} Passed`
                                : executionResult.verdict}
                            </span>
                            <span className="ml-2 text-text-muted">
                              · {executionResult.message}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-text-muted">
                            {executionResult.runtime} · {executionResult.memory}
                          </span>
                        </div>

                        {executionResult.compileMessage && (
                          <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#FB7185]/35 bg-surface-secondary p-3 font-mono text-[11px] text-[#FB7185]">
                            {executionResult.compileMessage}
                          </pre>
                        )}

                        {executionResult.runtimeMessage && !executionResult.compileMessage && (
                          <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#FB7185]/35 bg-surface-secondary p-3 font-mono text-[11px] text-[#FB7185]">
                            {executionResult.runtimeMessage}
                          </pre>
                        )}

                        {executionResult.results.length > 0 && (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {executionResult.results.map((res) => (
                              <div
                                key={res.id}
                                className={`space-y-1.5 rounded-xl border p-3 font-mono ${
                                  res.passed
                                    ? "border-success/35 bg-success/10"
                                    : "border-[#FB7185]/35 bg-[#FB7185]/10"
                                }`}
                              >
                                <div className="flex items-center justify-between font-sans text-[11px] font-semibold">
                                  <span className="text-foreground">
                                    {res.label}
                                  </span>
                                  <span
                                    className={
                                      res.passed
                                        ? "text-success"
                                        : "text-[#FB7185]"
                                    }
                                  >
                                    {res.passed ? "Passed" : "Failed"}
                                  </span>
                                </div>
                                <p className="text-[11px] text-text-muted">
                                  <span className="font-sans font-semibold">Input: </span>
                                  <span className="whitespace-pre-wrap text-foreground">
                                    {res.input}
                                  </span>
                                </p>
                                <p className="text-[11px] text-text-muted">
                                  <span className="font-sans font-semibold">Expected output: </span>
                                  {res.expected === null ? (
                                    <span className="text-[#FB7185]">Check the input format</span>
                                  ) : (
                                    <span className="whitespace-pre-wrap text-success">
                                      {res.expected}
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-text-muted">
                                  <span className="font-sans font-semibold">Your output: </span>
                                  <span
                                    className={`whitespace-pre-wrap ${
                                      res.passed ? "text-foreground" : "text-[#FB7185]"
                                    }`}
                                  >
                                    {res.output || "(no output)"}
                                  </span>
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )
                  ) : (
                    <p className="rounded-xl border border-border bg-surface-secondary px-4 py-5 text-center text-text-muted">
                      Click <strong>Run</strong> or <strong>Submit</strong>{" "}
                      to check your code with AI.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center p-8 text-sm text-text-muted">
          Loading workspace...
        </main>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
