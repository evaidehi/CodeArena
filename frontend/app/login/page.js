"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// Mock demo account for frontend-only login preview.
// No real authentication, backend API, or password hashing is implemented.
const DEMO_ACCOUNT = {
  username: "alex_dev",
  email: "alex@codearena.dev",
  password: "codearena123",
  displayName: "Alex Mercer",
};

const AUTH_STORAGE_KEY = "codearena_mock_logged_in";
const AUTH_CHANGE_EVENT = "codearena-auth-change";

function subscribeMockAuth(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getMockAuthSnapshot() {
  return (
    window.localStorage.getItem(AUTH_STORAGE_KEY) === "true" ||
    window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "true"
  );
}

function getServerMockAuthSnapshot() {
  return false;
}

function saveMockAuth(loggedIn, rememberMe) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);

  if (loggedIn) {
    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem(AUTH_STORAGE_KEY, "true");
  }

  // Notify Navbar so the temporary login state updates immediately.
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function PixelBuddyLogo({ className = "h-10 w-12" }) {
  return (
    <svg
      viewBox="0 0 32 28"
      fill="none"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ear tips */}
      <rect x="0.15" y="0.15" width="3.7" height="3.7" fill="#FDBA4D" />
      <rect x="28.15" y="0.15" width="3.7" height="3.7" fill="#FDBA4D" />
      {/* Ears */}
      <rect x="0.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
      <rect x="4.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
      <rect x="24.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
      <rect x="28.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
      {/* Forehead */}
      <rect x="0.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="4.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="8.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="12.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="16.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="20.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="24.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="28.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
      {/* Face & eyes */}
      <rect x="0.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="4.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
      <rect x="8.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
      <rect x="12.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="16.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="20.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
      <rect x="24.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
      <rect x="28.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
      {/* Lower face */}
      <rect x="0.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="4.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="8.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="12.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="16.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="20.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="24.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      <rect x="28.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
      {/* Upper feet */}
      <rect x="0.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      <rect x="4.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      <rect x="12.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      <rect x="16.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      <rect x="24.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      <rect x="28.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
      {/* Bottom feet */}
      <rect x="4.15" y="24.15" width="3.7" height="3.7" fill="#DC5208" />
      <rect x="24.15" y="24.15" width="3.7" height="3.7" fill="#DC5208" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.49" />
      <path d="M14.12 14.12a3 3 0 0 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegisterNotice = searchParams.get("mode") === "register";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [forgotNotice, setForgotNotice] = useState(false);
  const isMockLoggedIn = useSyncExternalStore(
    subscribeMockAuth,
    getMockAuthSnapshot,
    getServerMockAuthSnapshot
  );

  function validateForm() {
    const nextErrors = {};
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      nextErrors.identifier = "Please enter your email or username.";
    } else if (trimmedId.length < 3) {
      nextErrors.identifier = "Email or username must be at least 3 characters.";
    } else if (
      trimmedId.includes("@") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)
    ) {
      nextErrors.identifier = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    return nextErrors;
  }

  function handleFillDemo() {
    setIdentifier(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setErrors({});
    setFormError("");
    setForgotNotice(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setForgotNotice(false);

    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const normalized = identifier.trim().toLowerCase();
    const matchesDemoUser =
      (normalized === DEMO_ACCOUNT.email ||
        normalized === DEMO_ACCOUNT.username) &&
      password === DEMO_ACCOUNT.password;

    // Also accept accounts created via the mock Register page
    let matchesRegisteredUser = false;
    try {
      const raw = window.localStorage.getItem("codearena_mock_users");
      const registeredUsers = raw ? JSON.parse(raw) : [];
      if (Array.isArray(registeredUsers)) {
        matchesRegisteredUser = registeredUsers.some(
          (user) =>
            (normalized === user.email.toLowerCase() ||
              normalized === user.username.toLowerCase()) &&
            password === user.password
        );
      }
    } catch {
      matchesRegisteredUser = false;
    }

    if (!matchesDemoUser && !matchesRegisteredUser) {
      setFormError(
        "Mock login only accepts the demo account or a newly registered mock account."
      );
      return;
    }

    saveMockAuth(true, rememberMe);
    router.push("/");
  }

  function handleMockLogout() {
    saveMockAuth(false, false);
    setIdentifier("");
    setPassword("");
    setErrors({});
    setFormError("");
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-12">
        {/* Left Branding Panel */}
        <section className="flex flex-col justify-between gap-6 border-b border-border bg-gradient-to-br from-surface-secondary to-surface p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-foreground transition-opacity hover:opacity-90"
            >
              <PixelBuddyLogo className="h-9 w-10 shrink-0" />
              <span className="font-brand text-2xl font-bold tracking-[-0.02em]">
                Code<span className="text-primary">Arena</span>
              </span>
            </Link>

            <h2 className="font-brand mt-6 text-xl font-bold leading-snug text-foreground sm:text-2xl">
              Sharpen algorithms. Compete live. Level up your rank.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
              Sign in to track your coding streak, enter rated contests, battle
              friends, and earn XP across daily quests.
            </p>
          </div>

          <ul className="space-y-2.5 border-t border-border/70 pt-5 text-xs text-text-muted">
            <li className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-success"
              />
              Practice curated problems by difficulty and topic
            </li>
            <li className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-primary"
              />
              Host public or private coding battle rooms
            </li>
            <li className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-secondary"
              />
              Qualify for rated contests through XP and quests
            </li>
          </ul>
        </section>

        {/* Right Login Form Panel */}
        <section className="p-6 sm:p-8 lg:col-span-7">
          {isMockLoggedIn ? (
            <div className="flex h-full flex-col justify-center gap-5">
              <div className="rounded-2xl border border-success/40 bg-success/10 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-success">
                  Mock Session Active
                </p>
                <h1 className="font-brand mt-1.5 text-2xl font-bold text-foreground">
                  Welcome back, {DEMO_ACCOUNT.displayName}!
                </h1>
                <p className="mt-1.5 text-sm text-text-muted">
                  You are signed in as{" "}
                  <strong className="font-semibold text-foreground">
                    @{DEMO_ACCOUNT.username}
                  </strong>{" "}
                  using temporary frontend state. The navbar has updated to show
                  Profile.
                </p>
                <p className="mt-2 text-xs text-text-muted">
                  Reminder: No real authentication or backend session is
                  connected yet.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-background transition-colors hover:bg-[#FF9F56]"
                >
                  Go to Dashboard →
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface-secondary px-5 text-sm font-semibold text-foreground transition-colors hover:border-[#8B7CF6]"
                >
                  View Profile
                </Link>
                <button
                  type="button"
                  onClick={handleMockLogout}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-transparent px-4 text-sm font-semibold text-text-muted transition-colors hover:border-[#FB7185]/60 hover:text-[#FB7185]"
                >
                  Log out (demo)
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Account Access
                </p>
                <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Welcome Back
                </h1>
                <p className="mt-1 text-sm text-text-muted">
                  Enter your credentials to continue to CodeArena.
                </p>
              </div>

              {isRegisterNotice && (
                <div
                  role="status"
                  className="mb-4 rounded-xl border border-[#8B7CF6]/45 bg-[#8B7CF6]/15 px-3.5 py-2.5 text-xs text-text-muted"
                >
                  <strong className="font-semibold text-[#C4BBFF]">
                    Registration page coming soon.
                  </strong>{" "}
                  There is no separate{" "}
                  <code className="rounded bg-background px-1 py-0.5 text-foreground">
                    /register
                  </code>{" "}
                  route yet—use the demo login below to preview the signed-in
                  state.
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Email or Username */}
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Email or Username
                  </label>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(event) => {
                      setIdentifier(event.target.value);
                      if (errors.identifier) {
                        setErrors((prev) => ({ ...prev, identifier: "" }));
                      }
                      if (formError) setFormError("");
                    }}
                    placeholder="alex@codearena.dev or alex_dev"
                    aria-invalid={Boolean(errors.identifier)}
                    aria-describedby={
                      errors.identifier ? "identifier-error" : undefined
                    }
                    className={`h-11 w-full rounded-xl border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                      errors.identifier
                        ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                        : "border-border focus:border-primary focus:ring-primary/25"
                    }`}
                  />
                  {errors.identifier && (
                    <p
                      id="identifier-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#FB7185]"
                    >
                      {errors.identifier}
                    </p>
                  )}
                </div>

                {/* Password with Show / Hide Toggle */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (errors.password) {
                          setErrors((prev) => ({ ...prev, password: "" }));
                        }
                        if (formError) setFormError("");
                      }}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "password-error" : undefined
                      }
                      className={`h-11 w-full rounded-xl border bg-surface-secondary pl-3.5 pr-11 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                        errors.password
                          ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                          : "border-border focus:border-primary focus:ring-primary/25"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                  {errors.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#FB7185]"
                    >
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Remember Me + Forgot Password */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-text-muted select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="h-4 w-4 rounded border-border bg-surface-secondary accent-[#FF8B35]"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setForgotNotice((prev) => !prev)}
                    className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
                  >
                    Forgot Password?
                  </button>
                </div>

                {forgotNotice && (
                  <p
                    role="status"
                    className="rounded-xl border border-secondary/35 bg-secondary/10 px-3.5 py-2.5 text-xs text-text-muted"
                  >
                    Password reset is not connected yet (frontend mock only).
                    Use the demo credentials below to test logging in.
                  </p>
                )}

                {formError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-3.5 py-2.5 text-xs font-medium text-[#FB7185]"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
                >
                  Login
                </button>
              </form>

              {/* Demo Credentials Helper */}
              <div className="mt-5 flex flex-col gap-2.5 rounded-xl border border-border bg-surface-secondary/80 p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="text-text-muted">
                  <p className="font-semibold text-secondary">
                    Demo Preview Account (Mock Only)
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-foreground">
                    {DEMO_ACCOUNT.username} / {DEMO_ACCOUNT.password}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="shrink-0 rounded-lg border border-border bg-surface px-3 py-1.5 font-semibold text-foreground transition-colors hover:border-success hover:text-success"
                >
                  Fill Demo
                </button>
              </div>

              {/* Register Link */}
              <p className="mt-5 text-center text-xs text-text-muted">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
                >
                  Register
                </Link>
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12 text-sm text-text-muted">
          Loading login...
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
