"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, clearAuth, getToken, updateStoredUser } from "@/lib/auth";
import { useCurrentUser } from "@/lib/useCurrentUser";

export default function SettingsPage() {
  const { isLoggedIn, user, loading, refreshUser } = useCurrentUser();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState("");
  const [avatarErr, setAvatarErr] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteText, setDeleteText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteErr, setDeleteErr] = useState("");

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [loading, isLoggedIn, router]);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setFullName(user.fullName || "");
      setBio(user.bio || "");
    }
  }, [user]);

  async function handleSaveProfile(event) {
    event.preventDefault();
    const token = getToken();
    if (!token) return;

    const trimmedUsername = username.trim();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(trimmedUsername)) {
      setProfileErr("Username must be 3 to 20 characters and use only letters, numbers and underscore.");
      return;
    }

    setProfileSaving(true);
    setProfileMsg("");
    setProfileErr("");

    try {
      const res = await apiRequest("/api/auth/profile", {
        method: "PATCH",
        body: { username: trimmedUsername, fullName, bio },
        token,
      });
      if (res?.user) updateStoredUser(res.user);
      await refreshUser();
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileErr(err.message || "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleAvatarFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setAvatarMsg("");
    setAvatarErr("");

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setAvatarErr("Only JPG, PNG, or WebP images are allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarErr("Image must be 2 MB or smaller.");
      return;
    }

    const token = getToken();
    if (!token) return;

    setAvatarSaving(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read selected file."));
        reader.readAsDataURL(file);
      });

      const res = await apiRequest("/api/auth/avatar", {
        method: "POST",
        body: { dataUrl },
        token,
      });
      if (res.user) updateStoredUser(res.user);
      await refreshUser();
      setAvatarMsg("Profile picture updated.");
    } catch (err) {
      if (/logged in|token|expired|invalid|user not found/i.test(err.message || "")) {
        clearAuth();
        router.replace("/login");
        return;
      }
      setAvatarErr(err.message || "Could not upload picture.");
    } finally {
      setAvatarSaving(false);
    }
  }

  async function handleRemoveAvatar() {
    const token = getToken();
    if (!token) return;
    setAvatarSaving(true);
    setAvatarMsg("");
    setAvatarErr("");
    try {
      const res = await apiRequest("/api/auth/avatar", {
        method: "POST",
        body: { dataUrl: null },
        token,
      });
      if (res.user) updateStoredUser(res.user);
      await refreshUser();
      setAvatarMsg("Profile picture removed.");
    } catch (err) {
      if (/logged in|token|expired|invalid|user not found/i.test(err.message || "")) {
        clearAuth();
        router.replace("/login");
        return;
      }
      setAvatarErr(err.message || "Could not remove picture.");
    } finally {
      setAvatarSaving(false);
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    const token = getToken();
    if (!token) return;

    setPwMsg("");
    setPwErr("");

    if (!currentPassword) {
      setPwErr("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPwErr("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
        token,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password changed successfully.");
    } catch (err) {
      setPwErr(err.message || "Could not change password.");
    } finally {
      setPwSaving(false);
    }
  }

  if (loading || !isLoggedIn || !user) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-text-muted">Loading settings...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Account
          </p>
          <h1 className="font-brand mt-1 text-2xl font-bold text-foreground sm:text-3xl">
            Settings
          </h1>
        </div>
        <Link
          href="/profile"
          className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:border-[#8B7CF6]"
        >
          ← Back to Profile
        </Link>
      </header>

      {/* Account Info */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
          Account Information
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface-secondary p-3">
            <p className="text-text-muted">Username</p>
            <p className="mt-0.5 font-semibold text-foreground">@{user.username}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface-secondary p-3">
            <p className="text-text-muted">Email</p>
            <p className="mt-0.5 font-semibold text-foreground">{user.email}</p>
          </div>
        </div>
      </section>

      {/* Profile Picture */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
          Profile Picture
        </h2>
        <p className="mt-1 text-xs text-text-muted">
          Upload a JPG, PNG, or WebP image (max 2 MB).
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface-secondary text-lg font-bold text-foreground">
            {user.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={user.avatarUrl}
                alt="Your avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              (user.fullName || user.username || "C").slice(0, 2).toUpperCase()
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-bold text-background hover:bg-[#FF9F56]">
              {avatarSaving ? "Uploading..." : "Upload Picture"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={avatarSaving}
                onChange={handleAvatarFileChange}
                className="sr-only"
              />
            </label>

            {user.avatarUrl && (
              <button
                type="button"
                disabled={avatarSaving}
                onClick={handleRemoveAvatar}
                className="rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-semibold text-text-muted hover:text-foreground disabled:opacity-50"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {avatarMsg && <p className="mt-2.5 text-xs font-semibold text-success">{avatarMsg}</p>}
        {avatarErr && <p className="mt-2.5 text-xs font-semibold text-[#FB7185]">{avatarErr}</p>}
      </section>

      {/* Edit Name & Bio */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-2xl border border-border bg-surface p-5"
      >
        <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
          Edit Profile
        </h2>

        <div>
          <label
            htmlFor="settings-username"
            className="block text-xs font-semibold text-text-muted"
          >
            Username (3–20 characters: letters, numbers, underscore)
          </label>
          <input
            id="settings-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={20}
            placeholder="your_username"
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="settings-fullname"
            className="block text-xs font-semibold text-text-muted"
          >
            Display Name
          </label>
          <input
            id="settings-fullname"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={100}
            placeholder="Your full name"
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="settings-bio"
            className="block text-xs font-semibold text-text-muted"
          >
            Bio
          </label>
          <textarea
            id="settings-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={500}
            placeholder="Tell other coders what you are practicing..."
            className="mt-1.5 w-full resize-none rounded-xl border border-border bg-surface-secondary p-3 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {profileMsg && (
          <p className="text-xs font-semibold text-success">{profileMsg}</p>
        )}
        {profileErr && (
          <p className="text-xs font-semibold text-[#FB7185]">{profileErr}</p>
        )}

        <button
          type="submit"
          disabled={profileSaving}
          className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-background hover:bg-[#FF9F56] disabled:opacity-60"
        >
          {profileSaving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-2xl border border-border bg-surface p-5"
      >
        <h2 className="font-brand text-base font-bold text-[#B4A9FA]">
          Change Password
        </h2>

        <div>
          <label
            htmlFor="current-pw"
            className="block text-xs font-semibold text-text-muted"
          >
            Current Password
          </label>
          <input
            id="current-pw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-pw"
              className="block text-xs font-semibold text-text-muted"
            >
              New Password
            </label>
            <input
              id="new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="confirm-pw"
              className="block text-xs font-semibold text-text-muted"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {pwMsg && <p className="text-xs font-semibold text-success">{pwMsg}</p>}
        {pwErr && <p className="text-xs font-semibold text-[#FB7185]">{pwErr}</p>}

        <button
          type="submit"
          disabled={pwSaving}
          className="rounded-xl border border-primary bg-primary/15 px-5 py-2 text-xs font-bold text-primary hover:bg-primary/25 disabled:opacity-60"
        >
          {pwSaving ? "Updating..." : "Update Password"}
        </button>
      </form>

      {/* Danger Zone: Delete Account */}
      <section className="rounded-2xl border border-[#FB7185]/45 bg-surface p-5">
        <h2 className="font-brand text-base font-bold text-[#FB7185]">
          Danger Zone
        </h2>
        <p className="mt-1 text-xs text-text-muted">
          Permanently delete your CodeArena account and remove your profile, picture, drafts, submissions, XP, streak, quests, achievements, friends, posts, and comments.
        </p>
        <button
          type="button"
          onClick={() => {
            setDeletePassword("");
            setDeleteText("");
            setDeleteErr("");
            setDeleteModalOpen(true);
          }}
          className="mt-4 rounded-xl border border-[#FB7185] bg-[#FB7185]/15 px-5 py-2 text-xs font-bold text-[#FB7185] hover:bg-[#FB7185]/25"
        >
          Delete Account
        </button>
      </section>

      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const token = getToken();
              if (!token) return;
              setDeleteErr("");
              if (!deletePassword) {
                setDeleteErr("Current password is required.");
                return;
              }
              if (deleteText.trim() !== "DELETE") {
                setDeleteErr("Please type DELETE in all caps to confirm.");
                return;
              }
              setDeletingAccount(true);
              try {
                await apiRequest("/api/auth/account", {
                  method: "DELETE",
                  body: { password: deletePassword, confirmation: deleteText.trim() },
                  token,
                });
                clearAuth();
                router.replace("/login");
              } catch (err) {
                setDeleteErr(err.message || "Could not delete account.");
              } finally {
                setDeletingAccount(false);
              }
            }}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#FB7185]/50 bg-surface p-6 shadow-2xl"
          >
            <h2 id="delete-account-title" className="font-brand text-lg font-bold text-[#FB7185]">
              Delete Your Account?
            </h2>
            <p className="text-xs leading-relaxed text-text-muted">
              This action cannot be undone. Enter your current password and type <strong className="font-mono text-foreground">DELETE</strong> to confirm.
            </p>

            <div>
              <label htmlFor="delete-pw" className="block text-xs font-semibold text-text-muted">
                Current Password
              </label>
              <input
                id="delete-pw"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground focus:border-[#FB7185] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="delete-confirm-text" className="block text-xs font-semibold text-text-muted">
                Type DELETE to confirm
              </label>
              <input
                id="delete-confirm-text"
                type="text"
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                placeholder="DELETE"
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-secondary px-3.5 font-mono text-sm text-foreground focus:border-[#FB7185] focus:outline-none"
              />
            </div>

            {deleteErr && <p className="text-xs font-semibold text-[#FB7185]">{deleteErr}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-semibold text-text-muted hover:text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="rounded-xl bg-[#FB7185] px-5 py-2 text-xs font-bold text-background hover:bg-[#fb7185]/90 disabled:opacity-50"
              >
                {deletingAccount ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
