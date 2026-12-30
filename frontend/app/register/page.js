"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Shared temporary mock auth constants (same as Login page and Navbar).
// Replace with real backend authentication later.
const AUTH_STORAGE_KEY = "codearena_mock_logged_in";
const AUTH_CHANGE_EVENT = "codearena-auth-change";
const MOCK_USERS_KEY = "codearena_mock_users";

// Existing sample usernames and emails used for duplicate-account validation.
const EXISTING_ACCOUNTS = [
  { username: "alex_dev", email: "alex@codearena.dev" },
  { username: "priya_dev", email: "priya@codearena.dev" },
  { username: "maya_codes", email: "maya@codearena.dev" },
  { username: "dev_kaito", email: "kaito@codearena.dev" },
  { username: "rahul_cpp", email: "rahul@codearena.dev" },
  { username: "sneha_dp", email: "sneha@codearena.dev" },
];

function readStoredMockUsers() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function PixelBuddyLogo({ className = "h-9 w-10" }) {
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

export default function RegisterPage() {
  const router = useRouter();
  const redirectTimerRef = useRef(null);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  function clearFieldError(field) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  function validateForm() {
    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim().toLowerCase();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      nextErrors.fullName = "Please enter your full name.";
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = "Full name must be at least 2 characters.";
    }

    if (!trimmedUsername) {
      nextErrors.username = "Please choose a username.";
    } else if (trimmedUsername.length < 3) {
      nextErrors.username = "Username must be at least 3 characters.";
    } else if (!/^[a-z0-9_]+$/.test(trimmedUsername)) {
      nextErrors.username =
        "Username can only contain letters, numbers, and underscores.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Please create a password.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!acceptedTerms) {
      nextErrors.terms = "You must accept the Terms & Conditions to continue.";
    }

    // Duplicate username / email check against existing sample and mock-registered users
    const allUsers = [...EXISTING_ACCOUNTS, ...readStoredMockUsers()];
    if (
      !nextErrors.username &&
      allUsers.some((user) => user.username.toLowerCase() === trimmedUsername)
    ) {
      nextErrors.username = "That username is already taken.";
    }
    if (
      !nextErrors.email &&
      allUsers.some((user) => user.email.toLowerCase() === trimmedEmail)
    ) {
      nextErrors.email = "An account with this email already exists.";
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const newUser = {
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
    };

    // Save temporary mock user and set logged-in state using the shared auth key.
    const storedUsers = readStoredMockUsers();
    window.localStorage.setItem(
      MOCK_USERS_KEY,
      JSON.stringify([...storedUsers, newUser])
    );
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));

    setSuccessMessage(
      `Welcome to CodeArena, ${newUser.fullName}! Your mock account is ready. Redirecting to Dashboard...`
    );

    redirectTimerRef.current = setTimeout(() => {
      router.push("/");
    }, 800);
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-12">
        {/* Left Branding Panel (matches Login page) */}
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
              Join the arena. Build your streak. Climb the ranks.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
              Create your free CodeArena account to solve curated problems,
              battle friends in real time, and compete in weekly contests.
            </p>
          </div>

          <ul className="space-y-2.5 border-t border-border/70 pt-5 text-xs text-text-muted">
            <li className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-success"
              />
              Track problems solved and daily coding streaks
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
              Earn XP from quests to unlock rated contests
            </li>
          </ul>
        </section>

        {/* Right Registration Form Panel */}
        <section className="p-6 sm:p-8 lg:col-span-7">
          {successMessage ? (
            <div className="flex h-full flex-col justify-center gap-4">
              <div
                role="status"
                className="rounded-2xl border border-success/40 bg-success/10 p-5"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-success">
                  Registration Successful
                </p>
                <h1 className="font-brand mt-1.5 text-2xl font-bold text-foreground">
                  Account Created!
                </h1>
                <p className="mt-1.5 text-sm text-text-muted">
                  {successMessage}
                </p>
                <p className="mt-2 text-xs text-text-muted">
                  Note: This uses temporary frontend state only — no backend
                  database or real authentication is connected.
                </p>
              </div>

              <Link
                href="/"
                className="inline-flex h-10 w-fit items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-background transition-colors hover:bg-[#FF9F56]"
              >
                Go to Dashboard →
              </Link>
            </div>
          ) : (
            <div>
              <div className="mb-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Get Started
                </p>
                <h1 className="font-brand mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Create Account
                </h1>
                <p className="mt-1 text-sm text-text-muted">
                  Fill in your details below to join CodeArena.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="register-full-name"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Full Name
                    </label>
                    <input
                      id="register-full-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(event) => {
                        setFullName(event.target.value);
                        clearFieldError("fullName");
                      }}
                      placeholder="Jordan Lee"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? "full-name-error" : undefined
                      }
                      className={`h-11 w-full rounded-xl border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                        errors.fullName
                          ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                          : "border-border focus:border-primary focus:ring-primary/25"
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="full-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FB7185]"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Username */}
                  <div>
                    <label
                      htmlFor="register-username"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Username
                    </label>
                    <input
                      id="register-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value);
                        clearFieldError("username");
                      }}
                      placeholder="jordan_codes"
                      aria-invalid={Boolean(errors.username)}
                      aria-describedby={
                        errors.username ? "username-error" : undefined
                      }
                      className={`h-11 w-full rounded-xl border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                        errors.username
                          ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                          : "border-border focus:border-primary focus:ring-primary/25"
                      }`}
                    />
                    {errors.username && (
                      <p
                        id="username-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FB7185]"
                      >
                        {errors.username}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label
                    htmlFor="register-email"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Email Address
                  </label>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearFieldError("email");
                    }}
                    placeholder="jordan@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={`h-11 w-full rounded-xl border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                      errors.email
                        ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                        : "border-border focus:border-primary focus:ring-primary/25"
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#FB7185]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Password */}
                  <div>
                    <label
                      htmlFor="register-password"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          clearFieldError("password");
                          clearFieldError("confirmPassword");
                        }}
                        placeholder="Min 6 characters"
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                          errors.password ? "reg-password-error" : undefined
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
                        id="reg-password-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FB7185]"
                      >
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="register-confirm-password"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="register-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          clearFieldError("confirmPassword");
                        }}
                        placeholder="Re-enter password"
                        aria-invalid={Boolean(errors.confirmPassword)}
                        aria-describedby={
                          errors.confirmPassword
                            ? "confirm-password-error"
                            : undefined
                        }
                        className={`h-11 w-full rounded-xl border bg-surface-secondary pl-3.5 pr-11 text-sm text-foreground placeholder:text-text-muted/70 transition-colors focus:outline-none focus:ring-2 ${
                          errors.confirmPassword
                            ? "border-[#FB7185] focus:border-[#FB7185] focus:ring-[#FB7185]/25"
                            : "border-border focus:border-primary focus:ring-primary/25"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        aria-pressed={showConfirmPassword}
                        className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface hover:text-foreground"
                      >
                        <EyeIcon visible={showConfirmPassword} />
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p
                        id="confirm-password-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FB7185]"
                      >
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Terms & Conditions Checkbox */}
                <div>
                  <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs text-text-muted select-none">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => {
                        setAcceptedTerms(event.target.checked);
                        clearFieldError("terms");
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-border bg-surface-secondary accent-[#FF8B35]"
                    />
                    <span>
                      I agree to CodeArena&apos;s{" "}
                      <span className="font-semibold text-foreground">
                        Terms &amp; Conditions
                      </span>{" "}
                      and community guidelines.
                    </span>
                  </label>
                  {errors.terms && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#FB7185]"
                    >
                      {errors.terms}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
                >
                  Create Account
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-text-muted">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-primary transition-colors hover:text-[#FF9F56]"
                >
                  Login
                </Link>
              </p>

              <p className="mt-3 text-center text-[11px] text-text-muted">
                Demo preview only — accounts are stored temporarily in your
                browser (no backend connected).
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
