// Holds the active editor context only while the user is in Workspace or Arena.

const MENTOR_CONTEXT_EVENT = "codearena-mentor-context";
let currentMentorContext = null;

export function setMentorContext(ctx) {
  currentMentorContext = ctx || null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MENTOR_CONTEXT_EVENT));
  }
}

export function clearMentorContext() {
  currentMentorContext = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MENTOR_CONTEXT_EVENT));
  }
}

export function getMentorContext() {
  return currentMentorContext;
}

export function subscribeMentorContext(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(MENTOR_CONTEXT_EVENT, callback);
  return () => window.removeEventListener(MENTOR_CONTEXT_EVENT, callback);
}
