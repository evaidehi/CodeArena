"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  apiRequest,
  getAuthSnapshot,
  getServerAuthSnapshot,
  getStoredUser,
  getToken,
  subscribeAuth,
} from "@/lib/auth";
import { getMentorContext, subscribeMentorContext } from "@/lib/mentorContext";

const QUICK_PROMPTS = [
  { label: "Hint", prompt: "Give me a step-by-step hint without spoiling the full solution." },
  { label: "Explain code", prompt: "Explain what my current code is doing and its time/space complexity." },
  { label: "Debug error", prompt: "Help me debug the issue or error in my current code." },
  { label: "Suggest test cases", prompt: "Suggest useful edge cases and test inputs I should try." },
];

function parseMessageSegments(content) {
  const text = String(content || "");
  const parts = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    parts.push({
      type: "code",
      language: match[1] || "code",
      content: match[2].replace(/\n$/, ""),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", content: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: "text", content: text }];
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <div className="my-2 overflow-hidden rounded-xl border border-border bg-background/80">
      <div className="flex items-center justify-between border-b border-border bg-surface px-2.5 py-1 text-[10px]">
        <span className="font-mono uppercase text-text-muted">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded px-1.5 py-0.5 font-semibold text-primary hover:bg-surface-secondary"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function AiMentorChat() {
  const pathname = usePathname();
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );
  const storedUser = useSyncExternalStore(subscribeAuth, getStoredUser, () => null);
  const mentorCtx = useSyncExternalStore(subscribeMentorContext, getMentorContext, () => null);

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const messagesEndRef = useRef(null);
  const userId = storedUser?.id || null;
  const storageKey = userId ? `codearena_mentor_chat_${userId}` : null;

  // Load persisted messages per user
  useEffect(() => {
    if (!storageKey) {
      setMessages([]);
      return;
    }
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setMessages(parsed.slice(-40));
          return;
        }
      }
    } catch {
      // ignore
    }
    setMessages([]);
  }, [storageKey]);

  // Persist messages per user
  useEffect(() => {
    if (!storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
  }, [messages, storageKey]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen, isMinimized]);

  const activeCodeContext = useMemo(() => {
    const isCodePage = pathname?.startsWith("/workspace") || pathname?.startsWith("/arena");
    if (!isCodePage || !mentorCtx) return null;
    return mentorCtx;
  }, [pathname, mentorCtx]);

  if (!isLoggedIn || !userId) {
    return null;
  }

  async function sendMessage(textToSend) {
    const clean = String(textToSend || "").trim();
    if (!clean || isTyping) return;
    const token = getToken();
    if (!token) return;

    const nextUserMsg = { id: `${Date.now()}_u`, role: "user", content: clean };
    const nextHistory = [...messages, nextUserMsg];
    setMessages(nextHistory);
    setInput("");
    setErrorMsg("");
    setIsTyping(true);

    try {
      const res = await apiRequest("/api/ai/mentor/chat", {
        method: "POST",
        token,
        body: {
          message: clean,
          history: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          context: activeCodeContext,
        },
      });
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}_a`, role: "assistant", content: res.reply },
      ]);
    } catch (err) {
      setErrorMsg(err.message || "AI Mentor could not reply right now.");
    } finally {
      setIsTyping(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  }

  function handleClearChat() {
    setMessages([]);
    setErrorMsg("");
    if (storageKey) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  }

  // Floating trigger button (closed or minimized)
  if (!isOpen || isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-label="Open AI Mentor chat"
          className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-surface px-4 py-2.5 text-xs font-bold text-foreground shadow-lg transition-transform hover:scale-[1.02] hover:border-primary"
        >
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span>AI Mentor</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="AI Mentor chat"
      className="fixed bottom-5 right-5 z-50 flex h-[520px] max-h-[calc(100vh-88px)] w-[380px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-secondary px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            <h2 className="text-xs font-bold text-foreground">AI Mentor</h2>
          </div>
          <p className="truncate text-[10px] text-text-muted">
            {activeCodeContext
              ? `Reading ${activeCodeContext.page === "workspace" ? "Workspace" : "Arena"} (${activeCodeContext.language})`
              : "General coding help"}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleClearChat}
            className="rounded-md px-2 py-1 text-[11px] font-medium text-text-muted hover:bg-surface hover:text-foreground"
            title="Clear chat"
          >
            Clear chat
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            aria-label="Minimize AI Mentor"
            title="Minimize"
            className="rounded-md px-2 py-1 text-xs font-bold text-text-muted hover:bg-surface hover:text-foreground"
          >
            _
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close AI Mentor"
            title="Close"
            className="rounded-md px-2 py-1 text-xs font-bold text-text-muted hover:bg-surface hover:text-[#FB7185]"
          >
            ×
          </button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 border-b border-border bg-surface px-3 py-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={isTyping}
            onClick={() => sendMessage(qp.prompt)}
            className="rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3 text-xs">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-secondary/50 p-4 text-center text-text-muted">
            Ask AI Mentor for a hint, explanation, debugging help, or test cases.
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            const segments = isUser ? [{ type: "text", content: msg.content }] : parseMessageSegments(msg.content);
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3 py-2 leading-relaxed ${
                    isUser
                      ? "bg-primary text-white"
                      : "border border-border bg-surface-secondary text-foreground"
                  }`}
                >
                  {segments.map((seg, i) =>
                    seg.type === "code" ? (
                      <CodeBlock key={i} language={seg.language} code={seg.content} />
                    ) : (
                      <p key={i} className="whitespace-pre-wrap break-words">
                        {seg.content}
                      </p>
                    )
                  )}
                </div>
              </div>
            );
          })
        )}

        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-border bg-surface-secondary px-3 py-2 text-xs italic text-text-muted">
              typing...
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-3 py-2 text-[11px] text-[#FB7185]">
            {errorMsg}
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border bg-surface p-2.5">
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI Mentor... (Enter to send, Shift+Enter for newline)"
            className="flex-1 resize-none rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            disabled={isTyping || !input.trim()}
            onClick={() => sendMessage(input)}
            className="h-9 shrink-0 rounded-xl bg-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </aside>
  );
}
