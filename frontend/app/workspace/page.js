"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LANGUAGES,
  WORKSPACE_PROBLEMS,
  findProblemIndex,
} from "@/lib/workspaceProblems";

const DIFFICULTY_BADGE = {
  Easy: "border-success/40 bg-success/15 text-success",
  Medium: "border-secondary/40 bg-secondary/15 text-secondary",
  Hard: "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]",
};

function WorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const problemParam = searchParams.get("problem");
  const modeParam = searchParams.get("mode");
  const battleParam = searchParams.get("battle");
  const contestParam = searchParams.get("contest");
  const roomParam = searchParams.get("room");

  const problemIndex = findProblemIndex(problemParam);
  const problem = WORKSPACE_PROBLEMS[problemIndex];
  const prevProblem = WORKSPACE_PROBLEMS[problemIndex - 1] ?? null;
  const nextProblem = WORKSPACE_PROBLEMS[problemIndex + 1] ?? null;

  const [language, setLanguage] = useState("javascript");
  // Store code per `${problemId}:${lang}` so edits persist when switching tabs
  const [codeByKey, setCodeByKey] = useState({});
  const [copied, setCopied] = useState(false);

  // Left panel UI state
  const [hintsOpen, setHintsOpen] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);

  // Bottom results panel state
  const [bottomTab, setBottomTab] = useState("cases"); // "cases" | "custom" | "output"
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [executionResult, setExecutionResult] = useState(null);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  // Resizable split panel state (percentage width of left panel on desktop)
  const [leftWidthPct, setLeftWidthPct] = useState(42);
  const splitContainerRef = useRef(null);
  const draggingRef = useRef(false);
  const lineGutterRef = useRef(null);

  // Optional Focus Mode state (never forced during normal practice)
  const [focusMode, setFocusMode] = useState(false);
  const [focusWarnings, setFocusWarnings] = useState(0);
  const [warningBanner, setWarningBanner] = useState("");
  const [fullscreenNote, setFullscreenNote] = useState("");
  const wasAwayRef = useRef(false);

  const editorKey = `${problem.id}:${language}`;
  const currentCode =
    codeByKey[editorKey] ?? problem.starterCode[language] ?? "";
  const activeLanguageMeta =
    LANGUAGES.find((item) => item.id === language) ?? LANGUAGES[0];
  const lineCount = Math.max(12, currentCode.split("\n").length);
  const safeCaseIndex = Math.min(
    activeCaseIndex,
    problem.testCases.length - 1
  );
  const activeCase = problem.testCases[safeCaseIndex];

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

  // Optional Focus Mode listeners: tab switches & window focus loss
  useEffect(() => {
    if (!focusMode) return;

    const handleAway = (reason) => {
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

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [focusMode]);

  function startResizing() {
    draggingRef.current = true;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";
  }

  function handleNavigateProblem(targetProblem) {
    if (!targetProblem) return;
    setAiResponse(null);
    setHintsOpen(false);
    setActiveCaseIndex(0);
    setExecutionResult(null);
    setSubmissionStatus(null);
    router.push(`/workspace?problem=${targetProblem.id}`);
  }

  function handleCodeChange(value) {
    setCodeByKey((prev) => ({ ...prev, [editorKey]: value }));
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
      [editorKey]: problem.starterCode[language] ?? "",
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

  function handleRunCode() {
    setIsRunning(true);
    setBottomTab("output");

    setTimeout(() => {
      const usesCustom = customInput.trim().length > 0;
      const results = usesCustom
        ? [
            {
              id: "custom-1",
              label: "Custom Input",
              input: customInput.trim(),
              expected: "Manual check",
              actual: "Mock stdout: [execution ready for Judge0]",
              passed: true,
            },
          ]
        : problem.testCases.map((tc) => ({
            ...tc,
            actual: tc.expected,
            passed: true,
          }));

      setExecutionResult({
        mode: "run",
        passedCount: results.length,
        totalCount: results.length,
        runtime: "24 ms",
        memory: "42.1 MB",
        results,
        message: usesCustom
          ? "Mock run completed with your custom input."
          : "All sample test cases passed (mock preview).",
      });
      setIsRunning(false);
    }, 350);
  }

  function handleSubmitCode() {
    setIsRunning(true);
    setBottomTab("output");

    setTimeout(() => {
      const results = problem.testCases.map((tc) => ({
        ...tc,
        actual: tc.expected,
        passed: true,
      }));
      const accepted = currentCode.trim().length > 0;

      setExecutionResult({
        mode: "submit",
        passedCount: accepted ? results.length : 0,
        totalCount: results.length,
        runtime: accepted ? "18 ms" : "—",
        memory: accepted ? "41.6 MB" : "—",
        results,
        message: accepted
          ? "Submission Accepted (mock preview — Judge0 execution comes in backend phase)."
          : "Submission Failed: editor is empty.",
      });
      setSubmissionStatus(accepted ? "Accepted" : "Empty Code");
      setIsRunning(false);
    }, 450);
  }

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
            href="/practice"
            className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-primary/50 hover:text-foreground"
          >
            ← {contextLabel}
          </Link>

          <h1 className="font-brand truncate text-sm font-bold text-foreground sm:text-base">
            {problemIndex + 1}. {problem.title}
          </h1>

          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
              DIFFICULTY_BADGE[problem.difficulty]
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

        {/* Right Controls: Focus Mode, Language, Run, Submit */}
        <div className="flex flex-wrap items-center gap-2">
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
            onChange={(event) => setLanguage(event.target.value)}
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
            className="inline-flex h-8 items-center rounded-lg border border-success/50 bg-success/15 px-3.5 text-xs font-bold text-success transition-colors hover:bg-success/25 disabled:opacity-60"
          >
            {isRunning ? "Running..." : "Run Code"}
          </button>

          <button
            type="button"
            onClick={handleSubmitCode}
            disabled={isRunning}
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
              <button
                type="button"
                onClick={() => setWarningBanner("")}
                className="font-semibold text-foreground hover:underline"
              >
                Dismiss
              </button>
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
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  DIFFICULTY_BADGE[problem.difficulty]
                }`}
              >
                {problem.difficulty}
              </span>
              <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
                {problem.topic}
              </span>
              <span className="text-[11px] text-text-muted">
                Acceptance: {problem.acceptance}
              </span>
            </div>

            <h2 className="font-brand mt-3 text-xl font-bold tracking-tight text-foreground">
              {problem.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              {problem.description}
            </p>
          </div>

          {/* Examples */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
              Examples
            </h3>
            {problem.examples.map((ex, idx) => (
              <div
                key={idx}
                className="space-y-1 rounded-xl border border-border bg-surface-secondary p-3.5 font-mono text-xs"
              >
                <p>
                  <span className="font-semibold text-text-muted">Input: </span>
                  <span className="text-foreground">{ex.input}</span>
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
            ))}
          </div>

          {/* Constraints */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B4A9FA]">
              Constraints
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-text-muted">
              {problem.constraints.map((constraint, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  <code className="font-mono text-foreground/90">
                    {constraint}
                  </code>
                </li>
              ))}
            </ul>
          </div>

          {/* Collapsible Hints */}
          <div className="rounded-xl border border-border bg-surface-secondary/70 p-3.5">
            <button
              type="button"
              onClick={() => setHintsOpen((prev) => !prev)}
              aria-expanded={hintsOpen}
              className="flex w-full items-center justify-between text-xs font-semibold text-foreground"
            >
              <span>Hints ({problem.hints.length})</span>
              <span className="text-text-muted">{hintsOpen ? "▲" : "▼"}</span>
            </button>
            {hintsOpen && (
              <ul className="mt-2.5 space-y-2 border-t border-border/70 pt-2.5 text-xs text-text-muted">
                {problem.hints.map((hint, idx) => (
                  <li key={idx}>
                    <strong className="text-secondary">Hint {idx + 1}:</strong>{" "}
                    {hint}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* AI Helper Buttons */}
          <div className="space-y-2.5 border-t border-border/70 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setAiResponse({
                    type: "AI Hint",
                    text: problem.aiHint,
                  })
                }
                className="inline-flex items-center rounded-xl border border-[#8B7CF6]/50 bg-[#8B7CF6]/15 px-3.5 py-2 text-xs font-semibold text-[#C4BBFF] transition-colors hover:bg-[#8B7CF6]/25"
              >
                AI Hint
              </button>
              <button
                type="button"
                onClick={() =>
                  setAiResponse({
                    type: "AI Code Explanation",
                    text: problem.aiExplanation,
                  })
                }
                className="inline-flex items-center rounded-xl border border-secondary/45 bg-secondary/10 px-3.5 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-secondary/20"
              >
                AI Code Explanation
              </button>
            </div>

            {aiResponse && (
              <div className="rounded-xl border border-[#8B7CF6]/40 bg-surface-secondary p-3.5 text-xs leading-relaxed text-text-muted">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#C4BBFF]">
                    {aiResponse.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiResponse(null)}
                    className="text-text-muted hover:text-foreground"
                  >
                    Close
                  </button>
                </div>
                <p>{aiResponse.text}</p>
              </div>
            )}
          </div>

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
          <section
            aria-label="Code editor"
            className="flex min-h-[380px] flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
          >
            {/* Editor toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/60 px-4 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-foreground">
                  {activeLanguageMeta.fileExt}
                </span>
                <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-text-muted">
                  {activeLanguageMeta.label}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-success/50 hover:text-success"
                >
                  {copied ? "Copied ✓" : "Copy Code"}
                </button>
                <button
                  type="button"
                  onClick={handleResetCode}
                  className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-primary/50 hover:text-primary"
                >
                  Reset Code
                </button>
              </div>
            </div>

            {/* Line numbers + Spacious Editor Textarea */}
            <div className="flex flex-1 overflow-hidden bg-[#120e22] font-mono text-[13px] leading-6">
              <div
                ref={lineGutterRef}
                aria-hidden="true"
                className="w-11 shrink-0 overflow-hidden border-r border-border/60 bg-[#17122b] py-3 pr-2.5 text-right text-text-muted/50 select-none"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              <textarea
                value={currentCode}
                onChange={(event) => handleCodeChange(event.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Code editor input"
                className="min-h-[340px] w-full flex-1 resize-none bg-transparent p-3 text-foreground focus:outline-none"
              />
            </div>
          </section>

          {/* D. Bottom Panel — Test Results */}
          <section
            aria-label="Test cases and execution results"
            className="overflow-hidden rounded-2xl border border-border bg-surface"
          >
            {/* Bottom tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/60 px-3 py-2">
              <div role="tablist" className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { key: "cases", label: "Test Cases" },
                  { key: "custom", label: "Custom Test Case" },
                  { key: "output", label: "Execution Output" },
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

              {submissionStatus && (
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                    submissionStatus === "Accepted"
                      ? "border-success/40 bg-success/15 text-success"
                      : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                  }`}
                >
                  {submissionStatus}
                </span>
              )}
            </div>

            <div className="p-4">
              {/* Tab 1: Sample Test Cases */}
              {bottomTab === "cases" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {problem.testCases.map((tc, idx) => (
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

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 font-mono text-xs">
                    <div className="rounded-xl border border-border bg-surface-secondary p-3">
                      <p className="mb-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                        Input
                      </p>
                      <p className="text-foreground">{activeCase.input}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-surface-secondary p-3">
                      <p className="mb-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                        Expected Output
                      </p>
                      <p className="text-success">{activeCase.expected}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Custom Test Case */}
              {bottomTab === "custom" && (
                <div className="space-y-2">
                  <label
                    htmlFor="custom-test-input"
                    className="block text-xs font-semibold text-foreground"
                  >
                    Custom Test Input
                  </label>
                  <textarea
                    id="custom-test-input"
                    rows={3}
                    value={customInput}
                    onChange={(event) => setCustomInput(event.target.value)}
                    placeholder={`Example: ${problem.testCases[0].input}`}
                    className="w-full resize-none rounded-xl border border-border bg-surface-secondary p-3 font-mono text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                  <p className="text-[11px] text-text-muted">
                    Click <strong>Run Code</strong> to preview mock output using
                    this input.
                  </p>
                </div>
              )}

              {/* Tab 3: Execution Output */}
              {bottomTab === "output" && (
                <div className="space-y-3 text-xs">
                  {executionResult ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5">
                        <div>
                          <span
                            className={`font-bold ${
                              executionResult.passedCount ===
                              executionResult.totalCount
                                ? "text-success"
                                : "text-[#FB7185]"
                            }`}
                          >
                            {executionResult.passedCount} /{" "}
                            {executionResult.totalCount} Passed
                          </span>
                          <span className="ml-2 text-text-muted">
                            · {executionResult.message}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-text-muted">
                          {executionResult.runtime} · {executionResult.memory}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {executionResult.results.map((res) => (
                          <div
                            key={res.id}
                            className={`rounded-xl border p-3 font-mono ${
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
                            <p className="mt-1.5 truncate text-[11px] text-text-muted">
                              {res.actual}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="rounded-xl border border-border bg-surface-secondary px-4 py-5 text-center text-text-muted">
                      Click <strong>Run Code</strong> or <strong>Submit</strong>{" "}
                      to see mock execution output here.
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
