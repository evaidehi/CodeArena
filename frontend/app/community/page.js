"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

const TABS = [
  { key: "feed", label: "Feed" },
  { key: "discussions", label: "Discussions & Q&A" },
  { key: "coders", label: "Find Coders" },
  { key: "friends", label: "Friends" },
];

const POST_CATEGORIES = ["All", "Discussion", "Question", "Achievement"];

const CATEGORY_BADGES = {
  Discussion: "border-[#8B7CF6]/40 bg-[#8B7CF6]/15 text-[#C4BBFF]",
  Question: "border-success/40 bg-success/15 text-success",
  Achievement: "border-secondary/40 bg-secondary/15 text-secondary",
};

function getInitials(name) {
  return String(name || "C")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function CommunityPage() {
  const { isLoggedIn, user, loading: authLoading } = useCurrentUser();
  const [activeTab, setActiveTab] = useState("feed");
  const [searchQuery, setSearchQuery] = useState("");

  // Community Feed state
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostText, setNewPostText] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("Discussion");
  const [creatingPost, setCreatingPost] = useState(false);
  const [openCommentsIds, setOpenCommentsIds] = useState([]);
  const [commentDrafts, setCommentDrafts] = useState({});

  // Friends & Coders state
  const [friends, setFriends] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [coders, setCoders] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);

  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function showNotice(message) {
    setErrorMsg("");
    setNotice(message);
    setTimeout(() => setNotice(""), 2800);
  }

  function showError(message) {
    setNotice("");
    setErrorMsg(message);
  }

  const loadPosts = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setPosts([]);
      setPostsLoading(false);
      return;
    }

    setPostsLoading(true);
    try {
      const data = await apiRequest("/api/community/posts", { token });
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      showError(err.message || "Could not load community posts.");
    } finally {
      setPostsLoading(false);
    }
  }, []);

  const loadFriendsAndCoders = useCallback(async (query = "") => {
    const token = getToken();
    if (!token) return;

    setFriendsLoading(true);
    try {
      const [friendsData, searchData] = await Promise.all([
        apiRequest("/api/friends", { token }),
        apiRequest(`/api/friends/search?q=${encodeURIComponent(query)}`, { token }),
      ]);
      setFriends(Array.isArray(friendsData.friends) ? friendsData.friends : []);
      setIncomingRequests(
        Array.isArray(friendsData.incomingRequests) ? friendsData.incomingRequests : []
      );
      setOutgoingRequests(
        Array.isArray(friendsData.outgoingRequests) ? friendsData.outgoingRequests : []
      );
      setCoders(Array.isArray(searchData.users) ? searchData.users : []);
    } catch (err) {
      showError(err.message || "Could not load friends.");
    } finally {
      setFriendsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadPosts();
      loadFriendsAndCoders("");
    } else {
      setPostsLoading(false);
    }
  }, [isLoggedIn, loadPosts, loadFriendsAndCoders]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const timer = setTimeout(() => {
      loadFriendsAndCoders(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, isLoggedIn, loadFriendsAndCoders]);

  // Feed actions
  async function handleCreatePost(event) {
    event.preventDefault();
    const token = getToken();
    if (!token) return;
    const content = newPostText.trim();
    if (!content) return;

    setCreatingPost(true);
    setErrorMsg("");
    try {
      const data = await apiRequest("/api/community/posts", {
        method: "POST",
        body: {
          category: newPostCategory,
          title: newPostTitle.trim() || undefined,
          content,
        },
        token,
      });
      if (data.post) {
        setPosts((prev) => [data.post, ...prev]);
      }
      setNewPostTitle("");
      setNewPostText("");
      showNotice("Post published to the community feed.");
    } catch (err) {
      showError(err.message || "Could not create post.");
    } finally {
      setCreatingPost(false);
    }
  }

  async function handleDeletePost(postId) {
    const token = getToken();
    if (!token) return;
    try {
      await apiRequest(`/api/community/posts/${postId}`, {
        method: "DELETE",
        token,
      });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showNotice("Post deleted.");
    } catch (err) {
      showError(err.message || "Could not delete post.");
    }
  }

  async function handleReportPost(postId) {
    const token = getToken();
    if (!token) return;
    try {
      await apiRequest(`/api/community/posts/${postId}/report`, {
        method: "POST",
        body: { reason: "Reported by community member" },
        token,
      });
    } catch {
      // Ignore transient report error
    }
  }

  async function handleToggleLike(postId) {
    const token = getToken();
    if (!token) return;
    try {
      const data = await apiRequest(`/api/community/posts/${postId}/like`, {
        method: "POST",
        token,
      });
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, likedByMe: data.liked, likes: data.likes }
            : post
        )
      );
    } catch (err) {
      showError(err.message || "Could not update like.");
    }
  }

  function toggleComments(postId) {
    setOpenCommentsIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );
  }

  async function handleAddComment(event, postId) {
    event.preventDefault();
    const token = getToken();
    if (!token) return;
    const content = (commentDrafts[postId] || "").trim();
    if (!content) return;

    try {
      const data = await apiRequest(`/api/community/posts/${postId}/comments`, {
        method: "POST",
        body: { content },
        token,
      });
      if (data.comment) {
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? { ...post, comments: [...post.comments, data.comment] }
              : post
          )
        );
      }
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      showError(err.message || "Could not post comment.");
    }
  }

  // Friends actions
  async function handleSendRequest(targetUserId) {
    const token = getToken();
    if (!token) return;
    try {
      await apiRequest("/api/friends/request", {
        method: "POST",
        body: { userId: targetUserId },
        token,
      });
      showNotice("Friend request sent.");
      await loadFriendsAndCoders(searchQuery.trim());
    } catch (err) {
      showError(err.message || "Could not send friend request.");
    }
  }

  async function handleRespondRequest(friendshipId, action) {
    const token = getToken();
    if (!token) return;
    try {
      await apiRequest(`/api/friends/${friendshipId}/respond`, {
        method: "POST",
        body: { action },
        token,
      });
      showNotice(action === "accept" ? "Friend request accepted." : "Friend request rejected.");
      await loadFriendsAndCoders(searchQuery.trim());
    } catch (err) {
      showError(err.message || "Could not update friend request.");
    }
  }

  async function handleRemoveFriend(friendshipId) {
    const token = getToken();
    if (!token) return;
    try {
      await apiRequest(`/api/friends/${friendshipId}`, {
        method: "DELETE",
        token,
      });
      showNotice("Friend removed.");
      await loadFriendsAndCoders(searchQuery.trim());
    } catch (err) {
      showError(err.message || "Could not remove friend.");
    }
  }

  const q = searchQuery.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCat = categoryFilter === "All" || post.category === categoryFilter;
      const matchesSearch =
        q === "" ||
        post.content.toLowerCase().includes(q) ||
        (post.title || "").toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.authorUsername.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [posts, categoryFilter, q]);

  const discussionPosts = useMemo(() => {
    return posts.filter(
      (post) =>
        (post.category === "Discussion" || post.category === "Question") &&
        (q === "" ||
          post.content.toLowerCase().includes(q) ||
          (post.title || "").toLowerCase().includes(q) ||
          post.authorUsername.toLowerCase().includes(q))
    );
  }, [posts, q]);

  const popularPosts = useMemo(() => {
    return [...posts].sort((a, b) => b.likes - a.likes).slice(0, 3);
  }, [posts]);

  if (authLoading) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading community...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center">
          <h1 className="font-brand text-2xl font-bold text-foreground">
            Community &amp; Friends
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Log in to read posts, share discussions, comment, and connect with
            other CodeArena coders.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-background hover:bg-[#FF9F56]"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-border bg-surface-secondary px-5 py-2.5 text-xs font-semibold text-foreground"
            >
              Create Account
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* A. Community Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Coders Network
          </p>
          <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Community
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Share coding milestones, ask algorithm questions, and connect with
            fellow CodeArena competitors.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search posts or coders..."
            aria-label="Search posts or users"
            className="h-10 w-full rounded-xl border border-border bg-surface-secondary px-4 text-xs text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 sm:text-sm"
          />
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs font-medium text-success"
        >
          {notice}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/10 px-4 py-2.5 text-xs font-medium text-[#FBCFE8]"
        >
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Community sections"
        className="flex flex-wrap items-center gap-2"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const badgeCount =
            tab.key === "friends" ? incomingRequests.length : null;

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border bg-surface text-text-muted hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              {badgeCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-background">
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* B. Community Feed */}
          {activeTab === "feed" && (
            <>
              <form
                onSubmit={handleCreatePost}
                className="space-y-3 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-background">
                      {getInitials(user?.fullName || user?.username)}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {user?.fullName || user?.username}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        @{user?.username}
                      </p>
                    </div>
                  </div>

                  <select
                    value={newPostCategory}
                    onChange={(event) => setNewPostCategory(event.target.value)}
                    aria-label="Select post category"
                    className="h-8 rounded-lg border border-border bg-surface-secondary px-2.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="Discussion">Discussion</option>
                    <option value="Question">Question</option>
                    <option value="Achievement">Achievement</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={newPostTitle}
                  onChange={(event) => setNewPostTitle(event.target.value)}
                  placeholder="Optional title..."
                  maxLength={200}
                  className="h-9 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none sm:text-sm"
                />

                <textarea
                  rows={3}
                  value={newPostText}
                  onChange={(event) => setNewPostText(event.target.value)}
                  placeholder="Share a problem insight, ask a question, or celebrate an achievement..."
                  className="w-full resize-none rounded-xl border border-border bg-surface-secondary p-3 text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 sm:text-sm"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newPostText.trim() || creatingPost}
                    className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creatingPost ? "Publishing..." : "Publish Post"}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                {POST_CATEGORIES.map((category) => {
                  const active = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setCategoryFilter(category)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#8B7CF6] bg-[#8B7CF6]/20 text-foreground"
                          : "border-border bg-surface text-text-muted hover:text-foreground"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {postsLoading ? (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted">
                  Loading posts...
                </div>
              ) : filteredPosts.length > 0 ? (
                <div className="space-y-4">
                  {filteredPosts.map((post) => {
                    const commentsOpen = openCommentsIds.includes(post.id);

                    return (
                      <article
                        key={post.id}
                        className="rounded-2xl border border-border bg-surface p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8B7CF6] text-xs font-bold text-background">
                              {getInitials(post.authorName)}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-foreground">
                                {post.authorName}
                              </p>
                              <p className="text-[11px] text-text-muted">
                                @{post.authorUsername} · Lvl {post.authorLevel} · {formatDate(post.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                CATEGORY_BADGES[post.category] || ""
                              }`}
                            >
                              {post.category}
                            </span>
                            {post.isOwner && (
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                className="rounded-md border border-[#FB7185]/40 bg-[#FB7185]/10 px-2 py-0.5 text-[11px] font-semibold text-[#FB7185] hover:bg-[#FB7185]/20"
                              >
                                Delete
                              </button>
                            )}
                            {!post.isOwner && (
                              <button
                                type="button"
                                onClick={() => handleReportPost(post.id)}
                                className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-semibold text-text-muted hover:text-[#FB7185]"
                              >
                                Report
                              </button>
                            )}
                          </div>
                        </div>

                        {post.title && (
                          <h3 className="font-brand mt-3 text-base font-bold text-foreground">
                            {post.title}
                          </h3>
                        )}
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/95">
                          {post.content}
                        </p>

                        <div className="mt-4 flex items-center gap-3 border-t border-border/70 pt-3 text-xs">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(post.id)}
                            aria-pressed={post.likedByMe}
                            className={`rounded-lg border px-3 py-1.5 font-semibold transition-colors ${
                              post.likedByMe
                                ? "border-primary/50 bg-primary/15 text-primary"
                                : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                            }`}
                          >
                            {post.likedByMe ? "♥" : "♡"} {post.likes}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleComments(post.id)}
                            className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-text-muted transition-colors hover:text-foreground"
                          >
                            Comments ({post.comments.length})
                          </button>
                        </div>

                        {commentsOpen && (
                          <div className="mt-4 space-y-3 border-t border-border/60 pt-3">
                            {post.comments.map((comment) => (
                              <div
                                key={comment.id}
                                className="rounded-xl border border-border/70 bg-surface-secondary/70 p-3 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-foreground">
                                    {comment.fullName || comment.username}{" "}
                                    <span className="font-normal text-text-muted">
                                      @{comment.username}
                                    </span>
                                  </span>
                                  <span className="text-[11px] text-text-muted">
                                    {formatDate(comment.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-1 text-text-muted">
                                  {comment.content}
                                </p>
                              </div>
                            ))}

                            <form
                              onSubmit={(event) => handleAddComment(event, post.id)}
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                value={commentDrafts[post.id] || ""}
                                onChange={(event) =>
                                  setCommentDrafts((prev) => ({
                                    ...prev,
                                    [post.id]: event.target.value,
                                  }))
                                }
                                placeholder="Write a comment..."
                                className="h-9 flex-1 rounded-xl border border-border bg-surface-secondary px-3 text-xs text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="rounded-xl bg-primary px-3.5 text-xs font-bold text-background hover:bg-[#FF9F56]"
                              >
                                Reply
                              </button>
                            </form>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted">
                  No posts yet. Be the first to publish one!
                </div>
              )}
            </>
          )}

          {/* C. Discussions & Q&A */}
          {activeTab === "discussions" && (
            <div className="space-y-4">
              {discussionPosts.length > 0 ? (
                discussionPosts.map((disc) => (
                  <article
                    key={disc.id}
                    className="rounded-2xl border border-border bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          CATEGORY_BADGES[disc.category] || ""
                        }`}
                      >
                        {disc.category}
                      </span>
                      <span className="text-[11px] text-text-muted">
                        @{disc.authorUsername} · {formatDate(disc.createdAt)}
                      </span>
                    </div>

                    {disc.title && (
                      <h2 className="font-brand mt-2.5 text-base font-bold text-foreground sm:text-lg">
                        {disc.title}
                      </h2>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-sm">
                      {disc.content}
                    </p>

                    <div className="mt-3.5 flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(disc.id)}
                        className={`rounded-lg border px-2.5 py-1 font-semibold ${
                          disc.likedByMe
                            ? "border-primary/50 bg-primary/15 text-primary"
                            : "border-border bg-surface-secondary text-text-muted"
                        }`}
                      >
                        {disc.likedByMe ? "♥" : "♡"} {disc.likes}
                      </button>
                      <span className="text-text-muted">
                        {disc.comments.length} {disc.comments.length === 1 ? "reply" : "replies"}
                      </span>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted">
                  No discussions or questions yet. Create one in the Feed tab!
                </div>
              )}
            </div>
          )}

          {/* D. Find Coders */}
          {activeTab === "coders" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {friendsLoading && coders.length === 0 ? (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted sm:col-span-2">
                  Searching coders...
                </div>
              ) : coders.length > 0 ? (
                coders.map((coder) => (
                  <article
                    key={coder.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-background">
                          {getInitials(coder.fullName || coder.username)}
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-bold text-foreground">
                            {coder.fullName || coder.username}
                          </h2>
                          <p className="text-xs text-text-muted">
                            @{coder.username} · Level {coder.level} · {coder.xp.toLocaleString()} XP
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-text-muted">
                        {coder.bio || "CodeArena competitor."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border-t border-border/70 pt-3">
                      {coder.relation === "Friends" ? (
                        <span className="rounded-xl border border-success/40 bg-success/15 px-3.5 py-1.5 text-xs font-semibold text-success">
                          Friends ✓
                        </span>
                      ) : coder.relation === "OutgoingPending" ? (
                        <span className="rounded-xl border border-border bg-surface-secondary px-3.5 py-1.5 text-xs font-semibold text-text-muted">
                          Request Sent
                        </span>
                      ) : coder.relation === "IncomingPending" ? (
                        <button
                          type="button"
                          onClick={() => handleRespondRequest(coder.friendshipId, "accept")}
                          className="rounded-xl bg-success px-3.5 py-1.5 text-xs font-bold text-background"
                        >
                          Accept Request
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSendRequest(coder.id)}
                          className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-background hover:bg-[#FF9F56]"
                        >
                          Add Friend
                        </button>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-text-muted sm:col-span-2">
                  No matching coders found.
                </div>
              )}
            </div>
          )}

          {/* E. Friends System */}
          {activeTab === "friends" && (
            <div className="space-y-6">
              {/* Incoming Friend Requests */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                  Friend Requests ({incomingRequests.length})
                </h2>

                {incomingRequests.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {incomingRequests.map((reqUser) => (
                      <div
                        key={reqUser.friendshipId}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface-secondary/70 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8B7CF6] text-xs font-bold text-background">
                            {getInitials(reqUser.fullName || reqUser.username)}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {reqUser.fullName || reqUser.username}
                            </p>
                            <p className="text-xs text-text-muted">
                              @{reqUser.username} · Level {reqUser.level} · {reqUser.xp.toLocaleString()} XP
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(reqUser.friendshipId, "accept")}
                            className="rounded-xl bg-success px-3.5 py-1.5 text-xs font-bold text-background hover:opacity-90"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(reqUser.friendshipId, "reject")}
                            className="rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FB7185] hover:bg-[#FB7185]/25"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-text-muted">
                    No pending incoming friend requests.
                  </p>
                )}
              </section>

              {/* Current Friends */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-brand text-base font-bold text-[#B4A9FA] sm:text-lg">
                  Your Friends ({friends.length})
                </h2>

                {friends.length > 0 ? (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {friends.map((friend) => (
                      <div
                        key={friend.friendshipId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary/70 p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success text-xs font-bold text-background">
                            {getInitials(friend.fullName || friend.username)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {friend.fullName || friend.username}
                            </p>
                            <p className="truncate text-xs text-text-muted">
                              @{friend.username} · Level {friend.level} · {friend.xp.toLocaleString()} XP
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveFriend(friend.friendshipId)}
                          className="shrink-0 rounded-lg border border-[#FB7185]/40 bg-[#FB7185]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FB7185] hover:bg-[#FB7185]/20"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-text-muted">
                    You have not added any friends yet. Check the Find Coders tab!
                  </p>
                )}
              </section>

              {outgoingRequests.length > 0 && (
                <section className="rounded-2xl border border-border bg-surface p-5">
                  <h2 className="font-brand text-sm font-bold text-text-muted">
                    Sent Requests ({outgoingRequests.length})
                  </h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {outgoingRequests.map((item) => (
                      <span
                        key={item.friendshipId}
                        className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs text-text-muted"
                      >
                        @{item.username} (Pending)
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        {/* F. Community Highlights Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
              Popular Posts
            </h2>
            {popularPosts.length === 0 ? (
              <p className="mt-3 text-xs text-text-muted">No posts yet.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {popularPosts.map((post) => (
                  <li
                    key={post.id}
                    className="rounded-xl border border-border/70 bg-surface-secondary/70 p-3 text-xs"
                  >
                    <p className="line-clamp-2 font-semibold text-foreground">
                      {post.title || post.content}
                    </p>
                    <p className="mt-1 text-[11px] text-text-muted">
                      @{post.authorUsername} · ♥ {post.likes} · {post.comments.length} comments
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
