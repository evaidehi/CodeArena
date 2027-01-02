"use client";

import { useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: { email: cleanEmail },
      });
      setMessage(
        data.message ||
          "If an account with that email exists, a password reset link has been sent."
      );
    } catch (err) {
      setError(err.message || "Could not send password reset request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-border bg-surface p-6 shadow-xl sm:p-7">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-xs text-text-muted">
          Enter your account email and we will send you a one-time reset link valid for 15 minutes.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-border bg-surface-secondary px-3.5 text-sm text-foreground placeholder:text-text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-3.5 py-2.5 text-xs font-medium text-[#FB7185]"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-xs font-medium text-accent"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-background transition-colors duration-150 hover:bg-[#FF9F56] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Sending link..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-text-muted">
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}
