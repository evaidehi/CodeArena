"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest, getToken } from "@/lib/auth";
import { clearMentorContext, setMentorContext } from "@/lib/mentorContext";
import { useCurrentUser } from "@/lib/useCurrentUser";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
];

const STARTER_TEMPLATES = {
  javascript: `// CodeArena — JavaScript (Node.js)
const fs = require("fs");

function main() {
  const input = fs.readFileSync(0, "utf8").trim();
  if (input) {
    console.log("Input:", input);
  } else {
    console.log("Hello, CodeArena!");
  }
}

main();
`,
  python: `# CodeArena — Python
import sys

def main():
    data = sys.stdin.read().strip()
    if data:
        print("Input:", data)
    else:
        print("Hello, CodeArena!")

if __name__ == "__main__":
    main()
`,
  cpp: `// CodeArena — C++
#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    if (getline(cin, line) && !line.empty()) {
        cout << "Input: " << line << "\\n";
    } else {
        cout << "Hello, CodeArena!\\n";
    }
    return 0;
}
`,
  java: `// CodeArena — Java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLine()) {
            String line = sc.nextLine();
            System.out.println("Input: " + line);
        } else {
            System.out.println("Hello, CodeArena!");
        }
    }
}
`,
};

const MAX_SNIPPETS = 20;

function ArenaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shareParam = searchParams.get("share") || "";
  const { isLoggedIn, user, loading: authLoading } = useCurrentUser();

  const [snippets, setSnippets] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState("Untitled Snippet");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(STARTER_TEMPLATES.javascript);
  const [stdin, setStdin] = useState("");
  const [isShared, setIsShared] = useState(false);
  const [shareCode, setShareCode] = useState("");

  const [sharedSnippet, setSharedSnippet] = useState(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [pageError, setPageError] = useState("");

  const [saveState, setSaveState] = useState("saved"); // saved | saving | unsaved | error
  const [saveError, setSaveError] = useState("");

  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [runError, setRunError] = useState("");

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [forking, setForking] = useState(false);

  const lineGutterRef = useRef(null);
  const runRef = useRef(null);
  const autosaveTimerRef = useRef(null);
  const skipNextAutosaveRef = useRef(false);

  const isReadOnlyShared = Boolean(sharedSnippet && !sharedSnippet.isOwner);
  const draftStorageKey = user ? `codearena_arena_draft_${user.id}` : null;

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [authLoading, isLoggedIn, router]);

  const openSnippetInEditor = useCallback((snip) => {
    skipNextAutosaveRef.current = true;
    setSharedSnippet(null);
    setActiveId(snip.id);
    setTitle(snip.title);
    setLanguage(snip.language);
    setCode(snip.code);
    setStdin(snip.stdin || "");
    setIsShared(Boolean(snip.isShared));
    setShareCode(snip.shareCode || "");
    setSaveState("saved");
    setSaveError("");
    setRunResult(null);
    setRunError("");
  }, []);

  const loadArena = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoadingPage(true);
    setPageError("");
    try {
      const listRes = await apiRequest("/api/arena/snippets", { token });
      const list = listRes.snippets || [];
      setSnippets(list);

      if (shareParam) {
        const shRes = await apiRequest(`/api/arena/share/${encodeURIComponent(shareParam)}`, { token });
        const sh = shRes.snippet;
        skipNextAutosaveRef.current = true;
        setSharedSnippet(sh);
        setActiveId(sh.isOwner ? sh.id : null);
        setTitle(sh.title);
        setLanguage(sh.language);
        setCode(sh.code);
        setStdin(sh.stdin || "");
        setIsShared(Boolean(sh.isShared));
        setShareCode(sh.shareCode || "");
        setRunResult(null);
        setRunError("");
        return;
      }

      setSharedSnippet(null);
      if (list.length > 0) {
        openSnippetInEditor(list[0]);
      } else if (draftStorageKey) {
        try {
          const raw = window.localStorage.getItem(draftStorageKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            skipNextAutosaveRef.current = true;
            setActiveId(null);
            setTitle(parsed.title || "Untitled Snippet");
            setLanguage(parsed.language || "javascript");
            setCode(typeof parsed.code === "string" ? parsed.code : STARTER_TEMPLATES.javascript);
            setStdin(typeof parsed.stdin === "string" ? parsed.stdin : "");
          }
        } catch {
          // ignore invalid localStorage draft
        }
      }
    } catch (err) {
      setPageError(err.message || "Could not load Arena.");
    } finally {
      setLoadingPage(false);
    }
  }, [shareParam, openSnippetInEditor, draftStorageKey]);

  useEffect(() => {
    if (isLoggedIn) {
      loadArena();
    }
  }, [isLoggedIn, loadArena]);

  // Autosave to localStorage (unsaved draft) + backend (active saved snippet)
  useEffect(() => {
    if (!isLoggedIn || isReadOnlyShared || loadingPage) return;

    if (draftStorageKey && !activeId) {
      try {
        window.localStorage.setItem(
          draftStorageKey,
          JSON.stringify({ title, language, code, stdin })
        );
      } catch {
        // ignore storage quota errors
      }
    }

    if (!activeId) return;

    if (skipNextAutosaveRef.current) {
      skipNextAutosaveRef.current = false;
      return;
    }

    setSaveState("unsaved");
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = setTimeout(async () => {
      const token = getToken();
      if (!token) return;
      setSaveState("saving");
      setSaveError("");
      try {
        const res = await apiRequest(`/api/arena/snippets/${activeId}`, {
          method: "PATCH",
          token,
          body: { title: title.trim() || "Untitled Snippet", language, code, stdin },
        });
        setSnippets((prev) => prev.map((s) => (s.id === activeId ? res.snippet : s)));
        setSaveState("saved");
      } catch (err) {
        setSaveState("error");
        setSaveError(err.message || "Autosave failed.");
      }
    }, 800);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [title, language, code, stdin, activeId, isLoggedIn, isReadOnlyShared, loadingPage, draftStorageKey]);

  const handleRun = useCallback(async () => {
    const token = getToken();
    if (!token || isRunning) return;
    if (!code.trim()) {
      setRunError("Write some code first, then run.");
      return;
    }
    setIsRunning(true);
    setRunError("");
    try {
      const res = await apiRequest("/api/arena/run", {
        method: "POST",
        token,
        body: { code, language, stdin },
      });
      setRunResult(res);
    } catch (err) {
      setRunError(err.message || "Could not run your code.");
    } finally {
      setIsRunning(false);
    }
  }, [code, language, stdin, isRunning]);

  runRef.current = isRunning ? null : handleRun;

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "'") {
        event.preventDefault();
        if (runRef.current) runRef.current();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Share current Arena code with AI Mentor.
  useEffect(() => {
    if (!isLoggedIn) {
      clearMentorContext();
      return () => clearMentorContext();
    }
    const lastErr = runError || runResult?.compileOutput || runResult?.stderr || "";
    setMentorContext({
      page: "arena",
      problemTitle: title || "Arena Snippet",
      language,
      code,
      lastVerdict: runResult?.verdict || "",
      lastError: lastErr,
    });
    return () => clearMentorContext();
  }, [isLoggedIn, title, language, code, runResult, runError]);

  async function handleCreateSnippet() {
    const token = getToken();
    if (!token) return;
    if (snippets.length >= MAX_SNIPPETS) {
      setSaveError(`Maximum ${MAX_SNIPPETS} saved snippets reached. Delete one first.`);
      return;
    }
    setSaveError("");
    try {
      const nextNum = snippets.length + 1;
      const res = await apiRequest("/api/arena/snippets", {
        method: "POST",
        token,
        body: {
          title: `Snippet ${nextNum}`,
          language,
          code: STARTER_TEMPLATES[language],
          stdin: "",
        },
      });
      setSnippets((prev) => [res.snippet, ...prev]);
      openSnippetInEditor(res.snippet);
      if (shareParam) router.replace("/arena");
    } catch (err) {
      setSaveError(err.message || "Could not create snippet.");
    }
  }

  async function handleSaveCurrentAsNew() {
    const token = getToken();
    if (!token) return;
    setSaveError("");
    try {
      const res = await apiRequest("/api/arena/snippets", {
        method: "POST",
        token,
        body: {
          title: title.trim() || "Untitled Snippet",
          language,
          code,
          stdin,
        },
      });
      setSnippets((prev) => [res.snippet, ...prev]);
      openSnippetInEditor(res.snippet);
    } catch (err) {
      setSaveError(err.message || "Could not save snippet.");
    }
  }

  async function handleRenameSubmit(id) {
    const token = getToken();
    const clean = renameDraft.trim();
    if (!token || !clean) {
      setRenamingId(null);
      return;
    }
    try {
      const res = await apiRequest(`/api/arena/snippets/${id}`, {
        method: "PATCH",
        token,
        body: { title: clean },
      });
      setSnippets((prev) => prev.map((s) => (s.id === id ? res.snippet : s)));
      if (activeId === id) {
        skipNextAutosaveRef.current = true;
        setTitle(res.snippet.title);
      }
    } catch (err) {
      setSaveError(err.message || "Could not rename snippet.");
    } finally {
      setRenamingId(null);
    }
  }

  async function handleConfirmDelete() {
    const token = getToken();
    if (!token || !deleteTarget) return;
    const id = deleteTarget.id;
    try {
      await apiRequest(`/api/arena/snippets/${id}`, { method: "DELETE", token });
      const remaining = snippets.filter((s) => s.id !== id);
      setSnippets(remaining);
      setDeleteTarget(null);
      if (activeId === id) {
        if (remaining.length > 0) {
          openSnippetInEditor(remaining[0]);
        } else {
          skipNextAutosaveRef.current = true;
          setActiveId(null);
          setTitle("Untitled Snippet");
          setLanguage("javascript");
          setCode(STARTER_TEMPLATES.javascript);
          setStdin("");
          setIsShared(false);
          setShareCode("");
        }
      }
    } catch (err) {
      setSaveError(err.message || "Could not delete snippet.");
      setDeleteTarget(null);
    }
  }

  async function handleToggleShare(nextShared) {
    const token = getToken();
    if (!token || !activeId) return;
    try {
      const res = await apiRequest(`/api/arena/snippets/${activeId}/share`, {
        method: "PATCH",
        token,
        body: { isShared: nextShared },
      });
      const updated = res.snippet;
      setIsShared(Boolean(updated.isShared));
      setShareCode(updated.shareCode || "");
      setSnippets((prev) => prev.map((s) => (s.id === activeId ? updated : s)));
    } catch (err) {
      setSaveError(err.message || "Could not update sharing.");
    }
  }

  async function handleForkShared() {
    const token = getToken();
    if (!token || !shareParam || forking) return;
    setForking(true);
    setSaveError("");
    try {
      const res = await apiRequest(`/api/arena/share/${encodeURIComponent(shareParam)}/fork`, {
        method: "POST",
        token,
      });
      setSnippets((prev) => [res.snippet, ...prev]);
      openSnippetInEditor(res.snippet);
      router.replace("/arena");
    } catch (err) {
      setSaveError(err.message || "Could not make a copy.");
    } finally {
      setForking(false);
    }
  }

  function handleLanguageChange(nextLang) {
    if (isReadOnlyShared) return;
    const currentIsTemplate = Object.values(STARTER_TEMPLATES).some(
      (tpl) => tpl.trim() === code.trim()
    );
    setLanguage(nextLang);
    if (!code.trim() || currentIsTemplate) {
      setCode(STARTER_TEMPLATES[nextLang]);
    }
  }

  function handleEditorKeyDown(event) {
    if (isReadOnlyShared) return;
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.slice(0, start) + "  " + code.slice(end);
      setCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard failure
    }
  }

  async function handleCopyShareLink() {
    if (!shareCode) return;
    const url = `${window.location.origin}/arena?share=${shareCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  }

  const lineCount = useMemo(() => Math.max(1, code.split("\n").length), [code]);

  if (authLoading || !isLoggedIn) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading Arena...</p>
      </main>
    );
  }

  const shareUrl =
    shareCode && typeof window !== "undefined"
      ? `${window.location.origin}/arena?share=${shareCode}`
      : "";

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Arena</h1>
          <p className="text-xs text-text-muted">
            Write and run full standalone programs in JavaScript, Python, C++, or Java.
          </p>
        </div>

        {isReadOnlyShared && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-foreground">
            <span>
              Read-only shared snippet by{" "}
              <strong className="text-accent">@{sharedSnippet?.ownerUsername}</strong>
            </span>
            <button
              type="button"
              onClick={handleForkShared}
              disabled={forking}
              className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {forking ? "Copying..." : "Make a Copy"}
            </button>
          </div>
        )}
      </div>

      {pageError && (
        <div className="rounded-xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FB7185]">
          {pageError}
        </div>
      )}

      {saveError && (
        <div className="rounded-xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-4 py-2.5 text-xs text-[#FB7185]">
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[270px_1fr]">
        {/* Saved Snippets Sidebar */}
        <aside className="flex flex-col rounded-2xl border border-border bg-surface p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              My Snippets ({snippets.length}/{MAX_SNIPPETS})
            </span>
            <button
              type="button"
              onClick={handleCreateSnippet}
              disabled={snippets.length >= MAX_SNIPPETS}
              className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              + New
            </button>
          </div>

          {loadingPage ? (
            <p className="py-6 text-center text-xs text-text-muted">Loading snippets...</p>
          ) : snippets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface-secondary/50 p-4 text-center">
              <p className="text-xs text-text-muted">No saved snippets yet.</p>
              <button
                type="button"
                onClick={handleSaveCurrentAsNew}
                className="mt-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary"
              >
                Save Current Code
              </button>
            </div>
          ) : (
            <ul className="flex max-h-[540px] flex-col gap-1.5 overflow-y-auto pr-0.5">
              {snippets.map((snip) => {
                const isSelected = activeId === snip.id && !isReadOnlyShared;
                return (
                  <li
                    key={snip.id}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isSelected
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-surface-secondary/60 hover:border-primary/35"
                    }`}
                  >
                    {renamingId === snip.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleRenameSubmit(snip.id);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          maxLength={120}
                          autoFocus
                          className="w-full rounded-md border border-primary bg-surface px-2 py-1 text-xs text-foreground focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-primary px-2 py-1 text-[11px] font-semibold text-white"
                        >
                          OK
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (shareParam) router.replace("/arena");
                            openSnippetInEditor(snip);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-xs font-semibold text-foreground">
                            {snip.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-text-muted">
                            {LANGUAGES.find((l) => l.id === snip.language)?.label || snip.language}
                            {snip.isShared ? " • Shared" : " • Private"}
                          </p>
                        </button>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(snip.id);
                              setRenameDraft(snip.title);
                            }}
                            title="Rename"
                            className="rounded p-1 text-[11px] text-text-muted hover:bg-surface hover:text-foreground"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(snip)}
                            title="Delete"
                            className="rounded p-1 text-[11px] text-text-muted hover:bg-surface hover:text-[#FB7185]"
                          >
                            Del
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Main Editor & IO Column */}
        <section className="flex min-w-0 flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isReadOnlyShared}
                maxLength={120}
                aria-label="Snippet title"
                className="w-44 rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none disabled:opacity-70 sm:w-56"
              />

              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={isReadOnlyShared}
                aria-label="Language"
                className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none disabled:opacity-70"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.label}
                  </option>
                ))}
              </select>

              {!isReadOnlyShared && (
                <span className="text-[11px] text-text-muted">
                  {activeId
                    ? saveState === "saving"
                      ? "Saving..."
                      : saveState === "unsaved"
                        ? "Unsaved"
                        : saveState === "error"
                          ? "Save failed"
                          : "Autosaved"
                    : "Draft"}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!activeId && !isReadOnlyShared && (
                <button
                  type="button"
                  onClick={handleSaveCurrentAsNew}
                  className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary"
                >
                  Save Snippet
                </button>
              )}

              {!isReadOnlyShared && (
                <button
                  type="button"
                  onClick={() => setCode(STARTER_TEMPLATES[language])}
                  className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-muted hover:text-foreground"
                >
                  Reset
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyCode}
                className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-muted hover:text-foreground"
              >
                {copiedCode ? "Copied" : "Copy"}
              </button>

              {activeId && !isReadOnlyShared && (
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isShared
                      ? "border-accent/50 bg-accent/15 text-accent"
                      : "border-border bg-surface-secondary text-foreground hover:border-primary"
                  }`}
                >
                  {isShared ? "Shared" : "Share"}
                </button>
              )}

              <button
                type="button"
                onClick={handleRun}
                disabled={isRunning}
                title="Run (Ctrl + ')"
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {isRunning ? "Running..." : "Run"}
              </button>
            </div>
          </div>

          {/* Code Editor */}
          <div className="flex h-[380px] overflow-hidden rounded-2xl border border-border bg-surface">
            <div
              ref={lineGutterRef}
              aria-hidden="true"
              className="w-12 shrink-0 select-none overflow-hidden border-r border-border bg-surface-secondary/70 py-3 pr-2.5 text-right font-mono text-xs leading-6 text-text-muted"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              onScroll={(e) => {
                if (lineGutterRef.current) {
                  lineGutterRef.current.scrollTop = e.currentTarget.scrollTop;
                }
              }}
              readOnly={isReadOnlyShared}
              spellCheck={false}
              aria-label="Arena code editor"
              className="h-full w-full resize-none bg-transparent p-3 font-mono text-xs leading-6 text-foreground focus:outline-none"
            />
          </div>

          {/* Input & Output Panels */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* Stdin */}
            <div className="flex flex-col rounded-2xl border border-border bg-surface p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="arena-stdin"
                  className="text-xs font-semibold uppercase tracking-wider text-text-muted"
                >
                  Input (stdin)
                </label>
                {!isReadOnlyShared && stdin && (
                  <button
                    type="button"
                    onClick={() => setStdin("")}
                    className="text-[11px] text-text-muted hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
              </div>
              <textarea
                id="arena-stdin"
                rows={6}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                readOnly={isReadOnlyShared}
                placeholder="Enter program input here..."
                className="w-full flex-1 resize-none rounded-xl border border-border bg-surface-secondary p-3 font-mono text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
              />
            </div>

            {/* Output */}
            <div className="flex flex-col rounded-2xl border border-border bg-surface p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Output
                </span>
                {runResult && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-semibold ${
                        runResult.verdict === "Finished"
                          ? "border-accent/40 bg-accent/15 text-accent"
                          : "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                      }`}
                    >
                      {runResult.verdict}
                    </span>
                    {runResult.time !== null && (
                      <span className="text-text-muted">{runResult.time}s</span>
                    )}
                    {runResult.memory !== null && (
                      <span className="text-text-muted">{runResult.memory} KB</span>
                    )}
                  </div>
                )}
              </div>

              <div className="min-h-[144px] flex-1 overflow-auto rounded-xl border border-border bg-surface-secondary p-3 font-mono text-xs">
                {runError ? (
                  <p className="whitespace-pre-wrap text-[#FB7185]">{runError}</p>
                ) : !runResult ? (
                  <p className="text-text-muted">
                    Click <strong>Run</strong> or press <strong>Ctrl + &apos;</strong> to execute.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {runResult.compileOutput && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold text-[#FB7185]">
                          Compile Error
                        </p>
                        <pre className="whitespace-pre-wrap text-[#FB7185]">
                          {runResult.compileOutput}
                        </pre>
                      </div>
                    )}
                    {runResult.stderr && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold text-[#FB7185]">
                          Errors
                        </p>
                        <pre className="whitespace-pre-wrap text-[#FB7185]">
                          {runResult.stderr}
                        </pre>
                      </div>
                    )}
                    {runResult.stdout ? (
                      <pre className="whitespace-pre-wrap text-foreground">
                        {runResult.stdout}
                      </pre>
                    ) : !runResult.compileOutput && !runResult.stderr ? (
                      <p className="text-text-muted">(No output)</p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Share Modal */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-xl">
            <h2 className="text-base font-bold text-foreground">Share Snippet</h2>
            <p className="mt-1 text-xs text-text-muted">
              Snippets are private by default. Enable sharing to let logged-in users view this code
              read-only and make their own copy.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5">
              <span className="text-xs font-semibold text-foreground">
                {isShared ? "Public Read-Only Link Enabled" : "Private (Only You)"}
              </span>
              <button
                type="button"
                onClick={() => handleToggleShare(!isShared)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                  isShared ? "bg-[#FB7185] hover:opacity-90" : "bg-primary hover:bg-primary/90"
                }`}
              >
                {isShared ? "Make Private" : "Enable Share Link"}
              </button>
            </div>

            {isShared && shareUrl && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="w-full rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-[#151128]"
                >
                  {copiedLink ? "Copied" : "Copy"}
                </button>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="rounded-lg border border-border bg-surface-secondary px-4 py-1.5 text-xs font-medium text-foreground"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-xl">
            <h2 className="text-base font-bold text-foreground">Delete Snippet?</h2>
            <p className="mt-1 text-xs text-text-muted">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This cannot be
              undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-border bg-surface-secondary px-3.5 py-1.5 text-xs font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-[#FB7185] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ArenaPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
          <p className="text-sm text-text-muted">Loading Arena...</p>
        </main>
      }
    >
      <ArenaContent />
    </Suspense>
  );
}
