"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  apiRequest,
  clearAuth,
  getAuthSnapshot,
  getServerAuthSnapshot,
  getStoredUser,
  getToken,
  subscribeAuth,
} from "@/lib/auth";

// Gives the logged-in user. First the cached user from storage, then the fresh
// copy from the backend via /api/auth/me.
export function useCurrentUser() {
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );
  const storedUser = useSyncExternalStore(subscribeAuth, getStoredUser, () => null);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setUser(null);
      setStats(null);
      return;
    }

    const token = getToken();
    if (!token) return;

    let cancelled = false;
    setLoading(true);

    apiRequest("/api/auth/me", { token })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
          setStats(data.stats || null);
        }
      })
      .catch((error) => {
        if (cancelled) return;
        // Token is bad or expired: clear the login so the user can log in again.
        if (/logged in|token|expired|invalid/i.test(error.message)) {
          clearAuth();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  return {
    isLoggedIn,
    user: user || (isLoggedIn ? storedUser : null),
    stats: isLoggedIn ? stats : null,
    loading,
  };
}
