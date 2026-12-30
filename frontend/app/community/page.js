"use client";

import { useState } from "react";
import Link from "next/link";

const CURRENT_USER = {
  name: "Alex Mercer",
  username: "alex_dev",
  initials: "AM",
  avatarClass: "bg-primary text-background",
  level: 14,
};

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

const INITIAL_POSTS = [
  {
    id: "post-1",
    author: "Priya Sharma",
    username: "priya_dev",
    initials: "PS",
    avatarClass: "bg-success text-background",
    category: "Achievement",
    date: "2h ago",
    content:
      "Finally cracked Weighted Grid Shortest Path on my first accepted run! Switching from a plain queue to a min-heap dropped runtime from 310 ms to 28 ms.",
    likes: 24,
    likedByMe: false,
    comments: [
      {
        id: "c-1",
        author: "Kaito Sato",
        username: "dev_kaito",
        text: "Nice jump! A binary heap makes a huge difference on dense grids.",
        date: "1h ago",
      },
      {
        id: "c-2",
        author: "Rahul Nair",
        username: "rahul_cpp",
        text: "Congrats! Gonna retry that one before Weekly #48.",
        date: "45m ago",
      },
    ],
  },
  {
    id: "post-2",
    author: "Maya Lin",
    username: "maya_codes",
    initials: "ML",
    avatarClass: "bg-[#8B7CF6] text-background",
    category: "Question",
    date: "5h ago",
    content:
      "For Dynamic Programming problems with 2D states, do you prefer starting with top-down memoization or jumping straight into bottom-up tabulation during timed contests?",
    likes: 18,
    likedByMe: true,
    comments: [
      {
        id: "c-3",
        author: "Sneha Patel",
        username: "sneha_dp",
        text: "Top-down under pressure because you skip unreachable states, then convert if stack depth gets tight.",
        date: "4h ago",
      },
    ],
  },
  {
    id: "post-3",
    author: "Kaito Sato",
    username: "dev_kaito",
    initials: "KS",
    avatarClass: "bg-secondary text-background",
    category: "Discussion",
    date: "Yesterday",
    content:
      "What single habit improved your contest ranking the most? For me it was spending 5 extra minutes writing edge cases before hitting Submit.",
    likes: 31,
    likedByMe: false,
    comments: [],
  },
];

const INITIAL_DISCUSSIONS = [
  {
    id: "disc-1",
    title: "Best Dijkstra pattern for grid problems in JavaScript?",
    topic: "Graphs",
    author: "Ravi Verma",
    username: "ravi_js",
    date: "3h ago",
    votes: 29,
    body: "Since JavaScript does not include a built-in priority queue, what compact min-heap template do you paste or write quickly during contests?",
    replies: [
      {
        id: "r-1",
        author: "Maya Lin",
        username: "maya_codes",
        date: "2h ago",
        text: "A 25-line array-backed binary heap storing [dist, row, col] tuples is easy to memorize and super fast.",
      },
      {
        id: "r-2",
        author: "Kaito Sato",
        username: "dev_kaito",
        date: "1h ago",
        text: "Also remember the stale-entry check: if (d > dist[r][c]) continue; so you avoid decrease-key logic.",
      },
    ],
  },
  {
    id: "disc-2",
    title: "Weekly CodeArena #48 — preparation checklist & topic predictions",
    topic: "Contests",
    author: "Sneha Patel",
    username: "sneha_dp",
    date: "6h ago",
    votes: 42,
    body: "Saturday's rated round is coming up. Based on the last three contests, expecting at least one greedy interval problem and one graph or DP problem.",
    replies: [
      {
        id: "r-3",
        author: "Priya Sharma",
        username: "priya_dev",
        date: "5h ago",
        text: "Brushing up on sliding window + monotone deque just in case Q2 or Q3 uses it.",
      },
    ],
  },
  {
    id: "disc-3",
    title: "How do you avoid TLE on Coin Change with large targets?",
    topic: "Dynamic Programming",
    author: "Nina Brooks",
    username: "nina_py",
    date: "1d ago",
    votes: 16,
    body: "My recursive Python solution works on small inputs but times out when amount reaches 10^4. Looking for clean tips on bottom-up optimization.",
    replies: [
      {
        id: "r-4",
        author: "Rahul Nair",
        username: "rahul_cpp",
        date: "20h ago",
        text: "Switch to a 1D dp array initialized to Infinity with dp[0] = 0, and break early if coins are sorted.",
      },
    ],
  },
];

const INITIAL_FRIENDS = [
  {
    id: "priya",
    name: "Priya Sharma",
    username: "priya_dev",
    initials: "PS",
    avatarClass: "bg-success text-background",
    level: 16,
    xp: 3120,
    bio: "Graphs, BFS templates, and daily streak consistency.",
    status: "Online",
  },
  {
    id: "rahul",
    name: "Rahul Nair",
    username: "rahul_cpp",
    initials: "RN",
    avatarClass: "bg-primary text-background",
    level: 15,
    xp: 2790,
    bio: "C++ competitive coder. Always down for a 1v1 duel.",
    status: "In battle",
  },
];

const INITIAL_REQUESTS = [
  {
    id: "maya",
    name: "Maya Lin",
    username: "maya_codes",
    initials: "ML",
    avatarClass: "bg-[#8B7CF6] text-background",
    level: 17,
    xp: 3480,
    bio: "DP enthusiast and weekly contest finalist.",
    status: "Online",
  },
  {
    id: "omar",
    name: "Omar Hassan",
    username: "omar_rs",
    initials: "OH",
    avatarClass: "bg-secondary text-background",
    level: 13,
    xp: 2180,
    bio: "Solving classic algorithm problems in Rust and JS.",
    status: "Offline",
  },
];

const SUGGESTED_CODERS = [
  {
    id: "kaito",
    name: "Kaito Sato",
    username: "dev_kaito",
    initials: "KS",
    avatarClass: "bg-secondary text-background",
    level: 21,
    xp: 4820,
    bio: "Mentoring greedy & binary search patterns for rated rounds.",
    status: "Online",
  },
  {
    id: "sneha",
    name: "Sneha Patel",
    username: "sneha_dp",
    initials: "SP",
    avatarClass: "bg-[#FB7185] text-background",
    level: 19,
    xp: 4050,
    bio: "Dynamic programming write-ups and contest editorials.",
    status: "Offline",
  },
  {
    id: "ravi",
    name: "Ravi Verma",
    username: "ravi_js",
    initials: "RV",
    avatarClass: "bg-success/85 text-background",
    level: 12,
    xp: 1940,
    bio: "Building clean JavaScript templates for timed duels.",
    status: "Online",
  },
  {
    id: "nina",
    name: "Nina Brooks",
    username: "nina_py",
    initials: "NB",
    avatarClass: "bg-[#8B7CF6]/90 text-background",
    level: 14,
    xp: 2510,
    bio: "Python problem solver focusing on trees and recursion.",
    status: "Offline",
  },
];

const TOP_CONTRIBUTORS = [
  { name: "Kaito Sato", username: "dev_kaito", contributions: 48, xp: "4,820" },
  { name: "Sneha Patel", username: "sneha_dp", contributions: 39, xp: "4,050" },
  { name: "Maya Lin", username: "maya_codes", contributions: 34, xp: "3,480" },
  { name: "Priya Sharma", username: "priya_dev", contributions: 27, xp: "3,120" },
];

const STATUS_DOT = {
  Online: "bg-success",
  "In battle": "bg-primary",
  Offline: "bg-text-muted/50",
};

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState("feed");
  const [searchQuery, setSearchQuery] = useState("");

  // Community Feed state
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [newPostText, setNewPostText] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("Discussion");
  const [openCommentsIds, setOpenCommentsIds] = useState(["post-1"]);
  const [commentDrafts, setCommentDrafts] = useState({});

  // Discussions state
  const [discussions, setDiscussions] = useState(INITIAL_DISCUSSIONS);
  const [expandedDiscussionId, setExpandedDiscussionId] = useState("disc-1");
  const [replyDrafts, setReplyDrafts] = useState({});

  // Friends system state
  const [friends, setFriends] = useState(INITIAL_FRIENDS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [sentRequestIds, setSentRequestIds] = useState([]);
  const [notice, setNotice] = useState("");

  const q = searchQuery.trim().toLowerCase();

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  }

  // Feed actions
  function handleCreatePost(event) {
    event.preventDefault();
    const content = newPostText.trim();
    if (!content) return;

    const created = {
      id: `post-${Date.now()}`,
      author: CURRENT_USER.name,
      username: CURRENT_USER.username,
      initials: CURRENT_USER.initials,
      avatarClass: CURRENT_USER.avatarClass,
      category: newPostCategory,
      date: "Just now",
      content,
      likes: 0,
      likedByMe: false,
      comments: [],
    };

    setPosts((prev) => [created, ...prev]);
    setNewPostText("");
    showNotice("Post published to the community feed.");
  }

  function handleToggleLike(postId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const likedByMe = !post.likedByMe;
        return {
          ...post,
          likedByMe,
          likes: post.likes + (likedByMe ? 1 : -1),
        };
      })
    );
  }

  function toggleComments(postId) {
    setOpenCommentsIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );
  }

  function handleAddComment(event, postId) {
    event.preventDefault();
    const text = (commentDrafts[postId] ?? "").trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `c-${Date.now()}`,
              author: CURRENT_USER.name,
              username: CURRENT_USER.username,
              text,
              date: "Just now",
            },
          ],
        };
      })
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
  }

  // Discussion actions
  function handleAddReply(event, discussionId) {
    event.preventDefault();
    const text = (replyDrafts[discussionId] ?? "").trim();
    if (!text) return;

    setDiscussions((prev) =>
      prev.map((disc) => {
        if (disc.id !== discussionId) return disc;
        return {
          ...disc,
          replies: [
            ...disc.replies,
            {
              id: `r-${Date.now()}`,
              author: CURRENT_USER.name,
              username: CURRENT_USER.username,
              date: "Just now",
              text,
            },
          ],
        };
      })
    );
    setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
  }

  function openDiscussionFromHighlights(discussionId) {
    setActiveTab("discussions");
    setExpandedDiscussionId(discussionId);
  }

  // Friends actions
  function handleAcceptRequest(person) {
    setRequests((prev) => prev.filter((r) => r.id !== person.id));
    setFriends((prev) =>
      prev.some((f) => f.id === person.id) ? prev : [person, ...prev]
    );
    showNotice(`${person.name} added to your Friends.`);
  }

  function handleRejectRequest(person) {
    setRequests((prev) => prev.filter((r) => r.id !== person.id));
    showNotice(`Declined request from ${person.name}.`);
  }

  function handleToggleSendRequest(person) {
    const alreadySent = sentRequestIds.includes(person.id);
    setSentRequestIds((prev) =>
      alreadySent ? prev.filter((id) => id !== person.id) : [...prev, person.id]
    );
    showNotice(
      alreadySent
        ? `Canceled friend request to ${person.name}.`
        : `Friend request sent to ${person.name}.`
    );
  }

  // Filtered views
  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      categoryFilter === "All" || post.category === categoryFilter;
    const matchesQuery =
      !q ||
      post.content.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q) ||
      post.username.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const filteredDiscussions = discussions.filter(
    (d) =>
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.body.toLowerCase().includes(q) ||
      d.topic.toLowerCase().includes(q) ||
      d.author.toLowerCase().includes(q)
  );

  const allDiscoverable = [
    ...SUGGESTED_CODERS,
    ...requests.filter((r) => !SUGGESTED_CODERS.some((s) => s.id === r.id)),
  ].filter(
    (person) =>
      !friends.some((f) => f.id === person.id) &&
      (!q ||
        person.name.toLowerCase().includes(q) ||
        person.username.toLowerCase().includes(q) ||
        person.bio.toLowerCase().includes(q))
  );

  const filteredFriends = friends.filter(
    (f) =>
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.username.toLowerCase().includes(q) ||
      f.bio.toLowerCase().includes(q)
  );

  const filteredRequests = requests.filter(
    (r) =>
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.username.toLowerCase().includes(q)
  );

  const popularDiscussions = [...discussions]
    .sort((a, b) => b.votes + b.replies.length - (a.votes + a.replies.length))
    .slice(0, 3);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
      {/* A. Community Header */}
      <header className="rounded-2xl border border-[#8B7CF6]/55 bg-gradient-to-br from-surface-secondary to-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              CodeArena Network
            </p>
            <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Community
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-text-muted">
              Share coding breakthroughs, ask algorithm questions, connect with
              fellow coders, and learn together.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full lg:max-w-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search posts, discussions, or coders..."
              aria-label="Search posts or users"
              className="h-10 w-full rounded-xl border border-border bg-background/80 pl-10 pr-4 text-sm text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Community sections"
          className="mt-5 flex flex-wrap gap-1.5 rounded-xl bg-background/70 p-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const badgeCount =
              tab.key === "friends" && requests.length > 0
                ? requests.length
                : null;

            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? "bg-primary text-background"
                    : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                {badgeCount !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive
                        ? "bg-background/20 text-background"
                        : "bg-secondary/20 text-secondary"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {notice && (
          <p
            role="status"
            className="mt-3 inline-flex rounded-lg border border-success/40 bg-success/15 px-3 py-1 text-xs font-medium text-success"
          >
            {notice}
          </p>
        )}
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Active Tab Content */}
        <div className="space-y-4 lg:col-span-8">
          {/* B. Community Feed */}
          {activeTab === "feed" && (
            <>
              {/* Create Post Composer */}
              <form
                onSubmit={handleCreatePost}
                className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${CURRENT_USER.avatarClass}`}
                  >
                    {CURRENT_USER.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <textarea
                      rows={3}
                      value={newPostText}
                      onChange={(event) => setNewPostText(event.target.value)}
                      placeholder="Share a coding tip, ask a question, or celebrate a milestone..."
                      aria-label="Create a post"
                      className="w-full resize-none rounded-xl border border-border bg-surface-secondary px-3.5 py-2.5 text-sm text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {["Discussion", "Question", "Achievement"].map(
                          (cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setNewPostCategory(cat)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                newPostCategory === cat
                                  ? CATEGORY_BADGES[cat]
                                  : "border-border bg-background/60 text-text-muted hover:text-foreground"
                              }`}
                            >
                              {cat}
                            </button>
                          )
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={!newPostText.trim()}
                        className="rounded-xl bg-primary px-5 py-1.5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Category Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {POST_CATEGORIES.map((cat) => {
                    const active = categoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        aria-pressed={active}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-primary bg-primary/20 text-primary"
                            : "border-border bg-surface text-text-muted hover:bg-surface-secondary hover:text-foreground"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-text-muted">
                  {filteredPosts.length}{" "}
                  {filteredPosts.length === 1 ? "post" : "posts"}
                </span>
              </div>

              {/* Feed Posts */}
              {filteredPosts.length > 0 ? (
                <div className="space-y-4">
                  {filteredPosts.map((post) => {
                    const commentsOpen = openCommentsIds.includes(post.id);

                    return (
                      <article
                        key={post.id}
                        className="rounded-2xl border border-border bg-surface p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${post.avatarClass}`}
                            >
                              {post.initials}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-foreground">
                                {post.author}
                              </p>
                              <p className="text-[11px] text-text-muted">
                                @{post.username} · {post.date}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                              CATEGORY_BADGES[post.category]
                            }`}
                          >
                            {post.category}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-foreground/95">
                          {post.content}
                        </p>

                        {/* Like & Comment actions */}
                        <div className="mt-4 flex items-center gap-3 border-t border-border/70 pt-3 text-xs">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(post.id)}
                            aria-pressed={post.likedByMe}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors ${
                              post.likedByMe
                                ? "border-primary/45 bg-primary/15 text-primary"
                                : "border-border bg-surface-secondary text-text-muted hover:text-foreground"
                            }`}
                          >
                            <span aria-hidden="true">
                              {post.likedByMe ? "♥" : "♡"}
                            </span>
                            <span className="tabular-nums">{post.likes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleComments(post.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-secondary px-3 py-1.5 font-semibold text-text-muted transition-colors hover:text-foreground"
                          >
                            <span>Comments</span>
                            <span className="tabular-nums text-foreground">
                              {post.comments.length}
                            </span>
                          </button>
                        </div>

                        {/* Comments drawer */}
                        {commentsOpen && (
                          <div className="mt-3 space-y-2.5 rounded-xl border border-border bg-surface-secondary p-3.5">
                            {post.comments.length > 0 ? (
                              <ul className="space-y-2">
                                {post.comments.map((comment) => (
                                  <li
                                    key={comment.id}
                                    className="rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-foreground">
                                        {comment.author}{" "}
                                        <span className="font-normal text-text-muted">
                                          @{comment.username}
                                        </span>
                                      </span>
                                      <span className="text-[10px] text-text-muted">
                                        {comment.date}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-text-muted">
                                      {comment.text}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-text-muted">
                                No comments yet. Start the conversation below.
                              </p>
                            )}

                            <form
                              onSubmit={(event) =>
                                handleAddComment(event, post.id)
                              }
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                value={commentDrafts[post.id] ?? ""}
                                onChange={(event) =>
                                  setCommentDrafts((prev) => ({
                                    ...prev,
                                    [post.id]: event.target.value,
                                  }))
                                }
                                placeholder="Write a comment..."
                                aria-label="Write a comment"
                                className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="shrink-0 rounded-lg bg-primary px-3.5 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                              >
                                Send
                              </button>
                            </form>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-text-muted">
                  No posts match your current search or category filter.
                </div>
              )}
            </>
          )}

          {/* C. Discussions & Q&A */}
          {activeTab === "discussions" && (
            <div className="space-y-4">
              {filteredDiscussions.length > 0 ? (
                filteredDiscussions.map((disc) => {
                  const isOpen = expandedDiscussionId === disc.id;

                  return (
                    <article
                      key={disc.id}
                      className="rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md border border-success/35 bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                          {disc.topic}
                        </span>
                        <span className="text-[11px] text-text-muted">
                          {disc.votes} votes · {disc.replies.length}{" "}
                          {disc.replies.length === 1 ? "reply" : "replies"}
                        </span>
                      </div>

                      <h2 className="font-brand mt-2.5 text-lg font-bold text-foreground">
                        {disc.title}
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Asked by{" "}
                        <strong className="font-medium text-foreground">
                          {disc.author}
                        </strong>{" "}
                        (@{disc.username}) · {disc.date}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
                        {disc.body}
                      </p>

                      <div className="mt-4 border-t border-border/70 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDiscussionId(isOpen ? null : disc.id)
                          }
                          className="text-xs font-semibold text-primary hover:text-[#FF9F56]"
                        >
                          {isOpen
                            ? "Hide thread"
                            : `Open thread & reply (${disc.replies.length}) →`}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-3 space-y-2.5 rounded-xl border border-border bg-surface-secondary p-3.5">
                          {disc.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="rounded-lg border border-border/70 bg-background/60 px-3 py-2.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-foreground">
                                  {reply.author}{" "}
                                  <span className="font-normal text-text-muted">
                                    @{reply.username}
                                  </span>
                                </span>
                                <span className="text-[10px] text-text-muted">
                                  {reply.date}
                                </span>
                              </div>
                              <p className="mt-1 text-text-muted">
                                {reply.text}
                              </p>
                            </div>
                          ))}

                          <form
                            onSubmit={(event) => handleAddReply(event, disc.id)}
                            className="flex gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={replyDrafts[disc.id] ?? ""}
                              onChange={(event) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [disc.id]: event.target.value,
                                }))
                              }
                              placeholder="Add a helpful reply..."
                              aria-label="Add a reply"
                              className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-text-muted/80 focus:border-primary focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="shrink-0 rounded-lg bg-primary px-4 text-xs font-bold text-background transition-colors hover:bg-[#FF9F56]"
                            >
                              Reply
                            </button>
                          </form>
                        </div>
                      )}
                    </article>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-text-muted">
                  No discussions matched your search.
                </div>
              )}
            </div>
          )}

          {/* D. Find Coders */}
          {activeTab === "coders" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {allDiscoverable.length > 0 ? (
                allDiscoverable.map((coder) => {
                  const isSent = sentRequestIds.includes(coder.id);
                  const isIncoming = requests.some((r) => r.id === coder.id);

                  return (
                    <article
                      key={coder.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <span
                              className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ${coder.avatarClass}`}
                            >
                              {coder.initials}
                            </span>
                            <span
                              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface ${STATUS_DOT[coder.status]}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-brand truncate text-base font-bold text-foreground">
                              {coder.name}
                            </h3>
                            <p className="text-xs text-primary">
                              @{coder.username}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                          <span className="rounded-md border border-border bg-surface-secondary px-2 py-0.5 font-medium text-foreground">
                            Level {coder.level}
                          </span>
                          <span className="rounded-md border border-secondary/35 bg-secondary/10 px-2 py-0.5 font-semibold text-secondary">
                            {coder.xp.toLocaleString()} XP
                          </span>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
                          {coder.bio}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 border-t border-border/70 pt-3">
                        <Link
                          href={`/profile?user=${coder.username}`}
                          className="inline-flex h-9 flex-1 items-center justify-center rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-foreground transition-colors hover:border-[#8B7CF6]"
                        >
                          View Profile
                        </Link>
                        {isIncoming ? (
                          <button
                            type="button"
                            onClick={() => handleAcceptRequest(coder)}
                            className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-success text-xs font-bold text-background hover:opacity-90"
                          >
                            Accept Request
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleSendRequest(coder)}
                            className={`inline-flex h-9 flex-1 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                              isSent
                                ? "border border-border bg-surface-secondary text-text-muted hover:text-foreground"
                                : "bg-primary text-background hover:bg-[#FF9F56]"
                            }`}
                          >
                            {isSent ? "Request Sent" : "Add Friend"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-text-muted sm:col-span-2">
                  No coders found matching your search.
                </div>
              )}
            </div>
          )}

          {/* E. Friends System */}
          {activeTab === "friends" && (
            <div className="space-y-5">
              {/* Incoming Friend Requests */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
                  Friend Requests ({filteredRequests.length})
                </h2>
                {filteredRequests.length > 0 ? (
                  <ul className="mt-3 space-y-2.5">
                    {filteredRequests.map((person) => (
                      <li
                        key={person.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${person.avatarClass}`}
                          >
                            {person.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {person.name}
                            </p>
                            <p className="text-[11px] text-text-muted">
                              @{person.username} · Level {person.level} ·{" "}
                              {person.xp.toLocaleString()} XP
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAcceptRequest(person)}
                            className="rounded-lg bg-success px-3.5 py-1.5 text-xs font-bold text-background hover:opacity-90"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectRequest(person)}
                            className="rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-text-muted hover:text-[#FB7185]"
                          >
                            Reject
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-text-muted">
                    No pending friend requests.
                  </p>
                )}
              </section>

              {/* Accepted Friends */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
                  Your Friends ({filteredFriends.length})
                </h2>
                {filteredFriends.length > 0 ? (
                  <ul className="mt-3 space-y-2.5">
                    {filteredFriends.map((friend) => (
                      <li
                        key={friend.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${friend.avatarClass}`}
                            >
                              {friend.initials}
                            </span>
                            <span
                              className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface-secondary ${STATUS_DOT[friend.status]}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {friend.name}
                            </p>
                            <p className="text-[11px] text-text-muted">
                              @{friend.username} · Level {friend.level} ·{" "}
                              {friend.status}
                            </p>
                          </div>
                        </div>
                        <Link
                          href={`/profile?user=${friend.username}`}
                          className="rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          View Profile
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-text-muted">
                    No friends match your search.
                  </p>
                )}
              </section>

              {/* Suggestions */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
                  Suggestions
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {SUGGESTED_CODERS.filter(
                    (c) => !friends.some((f) => f.id === c.id)
                  ).map((person) => {
                    const isSent = sentRequestIds.includes(person.id);
                    return (
                      <li
                        key={person.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3.5 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${person.avatarClass}`}
                          >
                            {person.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {person.name}
                            </p>
                            <p className="text-[11px] text-text-muted">
                              @{person.username} · Level {person.level} ·{" "}
                              {person.xp.toLocaleString()} XP
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleSendRequest(person)}
                          className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                            isSent
                              ? "border border-border bg-background text-text-muted hover:text-foreground"
                              : "bg-primary text-background hover:bg-[#FF9F56]"
                          }`}
                        >
                          {isSent ? "Request Sent" : "Send Request"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          )}
        </div>

        {/* F. Community Highlights (Right Rail) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-6">
            <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
              Community Highlights
            </h2>

            {/* Popular Discussions */}
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Popular Discussions
              </p>
              <ul className="mt-2.5 space-y-2">
                {popularDiscussions.map((disc) => (
                  <li key={disc.id}>
                    <button
                      type="button"
                      onClick={() => openDiscussionFromHighlights(disc.id)}
                      className="block w-full rounded-xl border border-border bg-surface-secondary px-3 py-2.5 text-left transition-colors hover:border-primary/45"
                    >
                      <p className="text-xs font-semibold leading-snug text-foreground">
                        {disc.title}
                      </p>
                      <p className="mt-1 text-[11px] text-text-muted">
                        {disc.votes} votes · {disc.replies.length}{" "}
                        {disc.replies.length === 1 ? "reply" : "replies"}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Top Contributors */}
            <div className="mt-5 border-t border-border/70 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Top Contributors
              </p>
              <ul className="mt-2.5 space-y-2">
                {TOP_CONTRIBUTORS.map((person, index) => (
                  <li
                    key={person.username}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`w-4 font-mono font-bold ${
                          index === 0
                            ? "text-secondary"
                            : index === 1
                              ? "text-foreground"
                              : "text-primary"
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {person.name}
                        </p>
                        <p className="text-[10px] text-text-muted">
                          {person.contributions} helpful posts
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-secondary">
                      {person.xp} XP
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 text-[11px] text-text-muted">
              Sample community data for preview. Interactions reset on refresh
              until backend storage is connected.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
