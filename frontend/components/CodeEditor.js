"use client";

import { useRef } from "react";

export default function CodeEditor({
  fileExt,
  languageLabel,
  code,
  onChange,
  onCopy,
  onReset,
  copied = false,
  readOnly = false,
}) {
  const lineGutterRef = useRef(null);
  const lineCount = Math.max(12, String(code || "").split("\n").length);

  function handleKeyDown(event) {
    if (readOnly) return;
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${code.slice(0, start)}  ${code.slice(end)}`;
      onChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  }

  function handleScroll(event) {
    if (lineGutterRef.current) {
      lineGutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  }

  return (
    <section
      aria-label="Code editor"
      className="flex min-h-[360px] flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      {/* Editor toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/60 px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold text-foreground">
            {fileExt}
          </span>
          <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-text-muted">
            {languageLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-success/50 hover:text-success"
            >
              {copied ? "Copied ✓" : "Copy Code"}
            </button>
          )}
          {!readOnly && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:border-primary/50 hover:text-primary"
            >
              Reset Code
            </button>
          )}
        </div>
      </div>

      {/* Line numbers + Spacious Editor Textarea */}
      <div className="flex flex-1 overflow-hidden bg-editor-bg font-mono text-[13px] leading-6">
        <div
          ref={lineGutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 overflow-hidden border-r border-border/60 bg-editor-gutter py-3 pr-2.5 text-right text-text-muted/60 select-none"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <textarea
          value={code}
          onChange={(event) => !readOnly && onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="Code editor input"
          className="min-h-[340px] w-full flex-1 resize-none bg-transparent p-3 text-foreground focus:outline-none"
        />
      </div>
    </section>
  );
}
