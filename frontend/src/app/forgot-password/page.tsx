"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import {
  AuthError,
  AuthField,
  AuthHeading,
  AuthShell,
  PasswordField,
} from "@/components/auth/AuthShell";
import { BTN_LG, BTN_PRIMARY } from "@/components/ui/styles";
import { apiFetch } from "@/lib/api";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const urlToken = (searchParams.get("token") || "").trim();

  const [email, setEmail] = useState("");
  const [token, setToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">(
    urlToken ? "reset" : "request",
  );
  const [message, setMessage] = useState(
    urlToken
      ? "Email link verified. Choose a new password below before the 15-minute token expires."
      : "",
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (urlToken) {
      setToken(urlToken);
      setStep("reset");
      setMessage(
        "Email link verified. Choose a new password below before the 15-minute token expires.",
      );
    }
  }, [urlToken]);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Request failed.");
        return;
      }
      setMessage(
        data.message ||
          "If an account exists for that email, we sent a password reset link and token to your inbox.",
      );
      setStep("reset");
    } catch {
      setError("Network error while requesting reset.");
    } finally {
      setLoading(false);
    }
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Reset failed.");
        return;
      }
      setStep("done");
    } catch {
      setError("Network error while updating password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <AuthHeading
        title="Reset your password"
        subtitle={
          step === "request"
            ? "Enter your account email and we will send a 15-minute reset link."
            : step === "reset"
              ? "Open the link from your email or paste the reset token below."
              : "Your account password has been updated."
        }
        step={
          step === "request"
            ? "Step 1 of 2"
            : step === "reset"
              ? "Step 2 of 2"
              : undefined
        }
      />

      {error && <AuthError>{error}</AuthError>}

      {step === "request" && (
        <form onSubmit={requestReset} className="space-y-5">
          <AuthField
            id="forgot-email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            placeholder="name@example.com"
          />

          <button
            type="submit"
            disabled={loading}
            className={`${BTN_PRIMARY} ${BTN_LG} w-full`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Sending Email..." : "Send Reset Link"}
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={submitReset} className="space-y-5">
          {message && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 leading-relaxed">
              {message}
            </div>
          )}

          <AuthField
            id="reset-token"
            label="Reset token"
            type="text"
            value={token}
            onChange={setToken}
            placeholder="Paste the token from your email"
          />

          <PasswordField
            id="reset-new-password"
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            minLength={8}
            autoComplete="new-password"
            placeholder="Create a new password (min. 8 characters)"
          />

          <button
            type="submit"
            disabled={loading}
            className={`${BTN_PRIMARY} ${BTN_LG} w-full`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Updating Password..." : "Update Password"}
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setMessage("");
              setStep("request");
            }}
            className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800 transition"
          >
            Didn&apos;t receive the email? Try another address or resend
          </button>
        </form>
      )}

      {step === "done" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>Your password has been updated.</span>
          </div>
          <Link href="/login" className={`${BTN_PRIMARY} ${BTN_LG} w-full`}>
            Sign In Now
          </Link>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      sideTitle="Get back to your portfolio in minutes."
      sideSubtitle="We email a single-use reset link that expires after 15 minutes and signs out your previous sessions."
    >
      <Suspense
        fallback={
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-600" />
        }
      >
        <ForgotPasswordContent />
      </Suspense>
    </AuthShell>
  );
}
