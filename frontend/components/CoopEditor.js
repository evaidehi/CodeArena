"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from "y-protocols/awareness";
import { yCollab } from "y-codemirror.next";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";

const CURSOR_COLORS = [
  { color: "#FF8B35", light: "rgba(255, 139, 53, 0.28)" },
  { color: "#2DD4BF", light: "rgba(45, 212, 191, 0.28)" },
  { color: "#FACC15", light: "rgba(250, 204, 21, 0.28)" },
  { color: "#8B7CF6", light: "rgba(139, 124, 246, 0.28)" },
  { color: "#FB7185", light: "rgba(251, 113, 133, 0.28)" },
];

function colorForUser(userId) {
  const idx = Math.abs(Number(userId) || 0) % CURSOR_COLORS.length;
  return CURSOR_COLORS[idx];
}

function langExtension(language) {
  if (language === "python") return python();
  if (language === "cpp") return cpp();
  if (language === "java") return java();
  return javascript();
}

function buildCoopThemeExt(isLight) {
  if (isLight) {
    return EditorView.theme({
      "&": { height: "380px", backgroundColor: "#FAFAFE", color: "#18142C", fontSize: "13px" },
      ".cm-scroller": { overflow: "auto" },
      ".cm-gutters": { backgroundColor: "#F0F1F8", color: "#5B5775", borderRight: "1px solid #D5D8EB" },
      ".cm-cursor": { borderLeftColor: "#18142C" },
    });
  }
  return [
    oneDark,
    EditorView.theme({
      "&": { height: "380px", backgroundColor: "#120e22", fontSize: "13px" },
      ".cm-scroller": { overflow: "auto" },
      ".cm-gutters": { backgroundColor: "#17122b", borderRight: "1px solid #352C61" },
    }),
  ];
}

const CoopEditor = forwardRef(function CoopEditor(
  {
    socket,
    roomCode,
    language,
    languageLabel,
    fileExt,
    user,
    readOnly = false,
    onRun,
    onSubmit,
  },
  ref
) {
  const containerRef = useRef(null);
  const viewRef = useRef(null);
  const ydocRef = useRef(null);
  const awarenessRef = useRef(null);
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);
  const [collaborators, setCollaborators] = useState([]);
  const [copied, setCopied] = useState(false);

  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;

  useImperativeHandle(
    ref,
    () => ({
      getCode: () => (ydocRef.current ? ydocRef.current.getText("codemirror").toString() : ""),
    }),
    []
  );

  useEffect(() => {
    if (!socket || !roomCode || !containerRef.current) return;

    const ydoc = new Y.Doc();
    const awareness = new Awareness(ydoc);
    ydocRef.current = ydoc;
    awarenessRef.current = awareness;

    if (!readOnly && user) {
      const palette = colorForUser(user.id);
      awareness.setLocalStateField("user", {
        name: user.username || user.fullName || "Coder",
        color: palette.color,
        colorLight: palette.light,
      });
    } else {
      awareness.setLocalState(null);
    }

    const ytext = ydoc.getText("codemirror");
    const undoManager = new Y.UndoManager(ytext);

    const shortcutKeymap = Prec.highest(
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            if (onSubmitRef.current) onSubmitRef.current();
            return true;
          },
        },
        {
          key: "Mod-'",
          run: () => {
            if (onRunRef.current) onRunRef.current();
            return true;
          },
        },
      ])
    );

    const themeCompartment = new Compartment();
    const isLightInit =
      typeof document !== "undefined" &&
      document.documentElement.getAttribute("data-theme") === "light";

    const state = EditorState.create({
      doc: ytext.toString(),
      extensions: [
        shortcutKeymap,
        basicSetup,
        keymap.of([indentWithTab]),
        themeCompartment.of(buildCoopThemeExt(isLightInit)),
        langExtension(language),
        yCollab(ytext, awareness, { undoManager }),
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    const onThemeChange = () => {
      const nextLight =
        typeof document !== "undefined" &&
        document.documentElement.getAttribute("data-theme") === "light";
      view.dispatch({
        effects: themeCompartment.reconfigure(buildCoopThemeExt(nextLight)),
      });
    };
    window.addEventListener("codearena-theme-change", onThemeChange);

    const onYdocUpdate = (update, origin) => {
      if (origin === "server-sync" || readOnly) return;
      socket.emit("coop:yjs-update", {
        roomCode,
        update: Array.from(update),
      });
    };
    ydoc.on("update", onYdocUpdate);

    const onAwarenessUpdate = ({ added, updated, removed }, origin) => {
      const states = [];
      awareness.getStates().forEach((st, clientId) => {
        if (st && st.user && st.user.name) {
          states.push({ clientId, ...st.user });
        }
      });
      setCollaborators(states);

      if (origin === "server-sync" || readOnly) return;
      const changed = added.concat(updated).concat(removed);
      if (changed.length > 0) {
        const encoded = encodeAwarenessUpdate(awareness, changed);
        socket.emit("coop:awareness-update", {
          roomCode,
          update: Array.from(encoded),
        });
      }
    };
    awareness.on("update", onAwarenessUpdate);

    const onServerSync = ({ update }) => {
      if (!Array.isArray(update)) return;
      Y.applyUpdate(ydoc, new Uint8Array(update), "server-sync");
    };
    const onRemoteUpdate = ({ update }) => {
      if (!Array.isArray(update)) return;
      Y.applyUpdate(ydoc, new Uint8Array(update), "server-sync");
    };
    const onRemoteAwareness = ({ update }) => {
      if (!Array.isArray(update)) return;
      applyAwarenessUpdate(awareness, new Uint8Array(update), "server-sync");
    };

    socket.on("coop:sync-state", onServerSync);
    socket.on("coop:yjs-update", onRemoteUpdate);
    socket.on("coop:awareness-update", onRemoteAwareness);

    socket.emit("coop:sync-request", { roomCode });

    return () => {
      window.removeEventListener("codearena-theme-change", onThemeChange);
      socket.off("coop:sync-state", onServerSync);
      socket.off("coop:yjs-update", onRemoteUpdate);
      socket.off("coop:awareness-update", onRemoteAwareness);
      ydoc.off("update", onYdocUpdate);
      awareness.off("update", onAwarenessUpdate);
      awareness.destroy();
      view.destroy();
      ydoc.destroy();
      viewRef.current = null;
      ydocRef.current = null;
      awarenessRef.current = null;
    };
  }, [socket, roomCode, language, readOnly, user]);

  function handleCopy() {
    const text = ydocRef.current ? ydocRef.current.getText("codemirror").toString() : "";
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section
      aria-label="Shared Co-op code editor"
      className="flex min-h-[400px] flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/60 px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold text-foreground">{fileExt}</span>
          <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-text-muted">
            {languageLabel} · Shared Co-op
          </span>
          {collaborators.map((c) => (
            <span
              key={c.clientId}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold text-foreground"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              {c.name}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:border-success/50 hover:text-success"
        >
          {copied ? "Copied ✓" : "Copy Code"}
        </button>
      </div>

      <div ref={containerRef} className="flex-1 bg-editor-bg" />
    </section>
  );
});

export default CoopEditor;
