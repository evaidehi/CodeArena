"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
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
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [contestHistory, setContestHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const data = await apiRequest("/api/auth/me", { token });
      setUser(data.user || null);
      setStats(data.stats || null);
      setRecentSubmissions(
        Array.isArray(data.recentSubmissions) ? data.recentSubmissions : []
      );
      setContestHistory(
        Array.isArray(data.contestHistory) ? data.contestHistory : []
      );
    } catch (error) {
      if (/logged in|token|expired|invalid|user not found/i.test(error.message)) {
        clearAuth();
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setUser(null);
      setStats(null);
      setRecentSubmissions([]);
      setContestHistory([]);
      return;
    }

    refreshUser();
  }, [isLoggedIn, refreshUser]);

  return {
    isLoggedIn,
    user: user || (isLoggedIn ? storedUser : null),
    stats: isLoggedIn ? stats : null,
    recentSubmissions: isLoggedIn ? recentSubmissions : [],
    contestHistory: isLoggedIn ? contestHistory : [],
    loading,
    refreshUser,
  };
}
