"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  clearAuth,
  getAuthSnapshot,
  getServerAuthSnapshot,
  getStoredUser,
  subscribeAuth,
} from "@/lib/auth";

function getInitials(user) {
  const name = (user?.fullName || user?.username || "C").trim();
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Practice", href: "/practice" },
  { label: "Arena", href: "/arena" },
  { label: "Battle", href: "/battle" },
  { label: "Contests", href: "/contests" },
  { label: "Quests", href: "/quests" },
  { label: "Community", href: "/community" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );
  const storedUser = useSyncExternalStore(subscribeAuth, getStoredUser, () => null);
  const [theme, setTheme] = useState("dark");
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [openProfilePath, setOpenProfilePath] = useState(null);
  const profileMenuRef = useRef(null);
  const isMenuOpen = openMenuPath === pathname;
  const isProfileOpen = openProfilePath === pathname;

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    } else {
      try {
        const saved = window.localStorage.getItem("codearena_theme");
        if (saved === "light" || saved === "dark") setTheme(saved);
      } catch {
        // Ignore storage read errors
      }
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("codearena_theme", next);
    } catch {
      // Ignore storage write errors
    }
    window.dispatchEvent(new Event("codearena-theme-change"));
  }

  const displayName = storedUser?.fullName || storedUser?.username || "Coder";
  const initials = getInitials(storedUser);

  useEffect(() => {
    if (!isMenuOpen && !isProfileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenMenuPath(null);
        setOpenProfilePath(null);
      }
    };

    const handleClickOutside = (event) => {
      if (
        isProfileOpen &&
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setOpenProfilePath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen, isProfileOpen]);

  function handleLogout() {
    clearAuth();
    setOpenMenuPath(null);
    setOpenProfilePath(null);
    router.push("/login");
  }

  const navLinkClass = (isActive) =>
    `inline-flex items-center rounded-md px-2.5 py-1.5 transition-colors duration-150 ${
      isActive
        ? "bg-primary/15 font-semibold text-primary ring-1 ring-inset ring-primary/35"
        : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
    }`;

  return (
    <header className="w-full border-b border-border bg-surface">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        {/* Left: CodeArena logo and name */}
        <Link
          href="/"
          className="inline-flex w-fit shrink-0 flex-col items-center justify-center gap-0.5 leading-none text-foreground transition-opacity duration-150 hover:opacity-90 lg:justify-self-start"
        >
          <svg
            viewBox="0 0 32 28"
            fill="none"
            className="h-7 w-8 shrink-0"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {/* Row 0: Ear tips */}
            <rect x="0.15" y="0.15" width="3.7" height="3.7" fill="#FDBA4D" />
            <rect x="28.15" y="0.15" width="3.7" height="3.7" fill="#FDBA4D" />

            {/* Row 1: Ears */}
            <rect x="0.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
            <rect x="4.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
            <rect x="24.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />
            <rect x="28.15" y="4.15" width="3.7" height="3.7" fill="#FFA03D" />

            {/* Row 2: Forehead */}
            <rect x="0.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="4.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="8.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="12.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="16.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="20.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="24.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="28.15" y="8.15" width="3.7" height="3.7" fill="#8B75F7" />

            {/* Row 3: Face & eyes */}
            <rect x="0.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="4.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
            <rect x="8.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
            <rect x="12.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="16.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="20.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
            <rect x="24.15" y="12.15" width="3.7" height="3.7" fill="#FFD25A" />
            <rect x="28.15" y="12.15" width="3.7" height="3.7" fill="#8B75F7" />

            {/* Row 4: Lower face */}
            <rect x="0.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="4.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="8.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="12.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="16.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="20.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="24.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />
            <rect x="28.15" y="16.15" width="3.7" height="3.7" fill="#8B75F7" />

            {/* Row 5: Upper feet / collar */}
            <rect x="0.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
            <rect x="4.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
            <rect x="12.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
            <rect x="16.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
            <rect x="24.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />
            <rect x="28.15" y="20.15" width="3.7" height="3.7" fill="#FF7A1A" />

            {/* Row 6: Bottom feet */}
            <rect x="4.15" y="24.15" width="3.7" height="3.7" fill="#DC5208" />
            <rect x="24.15" y="24.15" width="3.7" height="3.7" fill="#DC5208" />
          </svg>
          <span className="font-brand text-[11px] font-bold leading-none tracking-[-0.01em]">
            Code<span className="text-primary">Arena</span>
          </span>
        </Link>

        {/* Center: Main navigation links */}
        <ul className="hidden items-center gap-0.5 whitespace-nowrap text-[13px] md:flex lg:justify-self-center lg:gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={navLinkClass(isActive)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right: Theme toggle + Account options (desktop/tablet) */}
        <div className="hidden items-center gap-2 whitespace-nowrap text-[13px] md:flex lg:justify-self-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {theme === "light" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            )}
          </button>

          {isLoggedIn ? (
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenProfilePath((prev) =>
                    prev === pathname ? null : pathname
                  )
                }
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                aria-controls="profile-dropdown"
                className={`${navLinkClass(pathname === "/profile" || isProfileOpen)} gap-2`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-secondary text-[10px] font-bold text-foreground">
                  {storedUser?.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={storedUser.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <span className="max-w-[110px] truncate">{displayName}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isProfileOpen && (
                <div
                  id="profile-dropdown"
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-xl"
                >
                  <Link
                    href="/profile"
                    role="menuitem"
                    onClick={() => setOpenProfilePath(null)}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-secondary"
                  >
                    View Profile
                  </Link>
                  <Link
                    href="/settings"
                    role="menuitem"
                    onClick={() => setOpenProfilePath(null)}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-secondary"
                  >
                    Settings
                  </Link>
                  {storedUser?.role === "admin" && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setOpenProfilePath(null)}
                      className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-surface-secondary"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <div className="my-1 border-t border-border/70" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#FB7185] transition-colors hover:bg-[#FB7185]/15"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                aria-current={pathname === "/login" ? "page" : undefined}
                className={`inline-flex items-center rounded-md px-3 py-1.5 font-medium transition-colors duration-150 ${
                  pathname === "/login"
                    ? "text-primary"
                    : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 font-semibold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile collapsible menu toggle */}
        <button
          type="button"
          onClick={() =>
            setOpenMenuPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-label={
            isMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface-secondary text-foreground transition-colors duration-150 hover:border-primary/50 hover:text-primary md:hidden"
        >
          {isMenuOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          )}
        </button>
      </nav>

      {/* Collapsible mobile navigation */}
      {isMenuOpen && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-surface md:hidden"
        >
          <div className="mx-auto max-w-7xl space-y-3 px-4 py-3 sm:px-6">
            <ul className="grid grid-cols-2 gap-1.5 text-sm">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpenMenuPath(null)}
                      className={`flex items-center rounded-md px-3 py-2 transition-colors duration-150 ${
                        isActive
                          ? "bg-primary/15 font-semibold text-primary ring-1 ring-inset ring-primary/35"
                          : "text-text-muted hover:bg-surface-secondary hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2 border-t border-border pt-3 text-sm">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-muted hover:text-foreground"
              >
                {theme === "light" ? "🌙" : "☀️"}
              </button>
              {isLoggedIn ? (
                <>
                  <Link
                    href="/profile"
                    aria-current={pathname === "/profile" ? "page" : undefined}
                    onClick={() => setOpenMenuPath(null)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 font-medium transition-colors duration-150 ${
                      pathname === "/profile"
                        ? "bg-primary/15 font-semibold text-primary ring-1 ring-inset ring-primary/35"
                        : "border border-border bg-surface-secondary text-foreground hover:border-primary/50"
                    }`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background text-[9px] font-bold">
                      {storedUser?.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={storedUser.avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </span>
                    <span className="truncate">{displayName}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex flex-1 items-center justify-center rounded-md border border-[#FB7185]/40 bg-[#FB7185]/10 px-3 py-2 font-semibold text-[#FB7185] transition-colors duration-150 hover:bg-[#FB7185]/20"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpenMenuPath(null)}
                    className="flex flex-1 items-center justify-center rounded-md border border-border bg-surface-secondary px-3 py-2 font-medium text-foreground transition-colors duration-150 hover:border-primary/50"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpenMenuPath(null)}
                    className="flex flex-1 items-center justify-center rounded-md bg-primary px-3 py-2 font-semibold text-background transition-colors duration-150 hover:bg-[#FF9F56]"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
