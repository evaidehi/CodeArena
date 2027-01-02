// Shared auth helpers for the CodeArena frontend.
// Stores the JWT token and the user returned by the backend.

const TOKEN_KEY = "codearena_token";
const USER_KEY = "codearena_user";
const AUTH_CHANGE_EVENT = "codearena-auth-change";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Calls the backend and throws a readable Error for bad responses or network failures.
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Could not reach the server. Please make sure the backend is running."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }

  return data;
}

function clearAuthStorage() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
}

// "Remember me" keeps the login in localStorage. Otherwise it lives until the tab closes.
export function saveAuth({ token, user }, rememberMe) {
  clearAuthStorage();
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuth() {
  clearAuthStorage();
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function updateStoredUser(user) {
  if (!user || typeof window === "undefined") return;
  if (window.localStorage.getItem(TOKEN_KEY)) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else if (window.sessionStorage.getItem(TOKEN_KEY)) {
    window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getToken() {
  const token =
    window.localStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem(TOKEN_KEY);
  if (!token || token === "undefined" || token === "null") return null;
  return token;
}

// Cache the parsed user so repeated calls return the same object.
// React's useSyncExternalStore needs a stable value, or it re-renders forever.
let cachedRawUser = null;
let cachedUser = null;

export function getStoredUser() {
  if (typeof window === "undefined") return null;

  const raw =
    window.localStorage.getItem(USER_KEY) ||
    window.sessionStorage.getItem(USER_KEY);

  if (!raw) {
    cachedRawUser = null;
    cachedUser = null;
    return null;
  }

  if (raw === cachedRawUser) return cachedUser;

  try {
    cachedUser = JSON.parse(raw);
  } catch {
    cachedUser = null;
  }
  cachedRawUser = raw;
  return cachedUser;
}

export function subscribeAuth(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

export function getAuthSnapshot() {
  return Boolean(getToken());
}

export function getServerAuthSnapshot() {
  return false;
}
