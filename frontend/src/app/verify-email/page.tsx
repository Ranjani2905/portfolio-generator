"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const urlToken = (searchParams.get("token") || "").trim();
  const mode =
    searchParams.get("mode") === "change-email"
      ? "change-email"
      : "verify-email";

  const [token, setToken] = useState(urlToken);
  const [status, setStatus] = useState<"idle" | "verifying" | "done" | "error">(
    urlToken ? "verifying" : "idle"
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submitToken(rawToken: string) {
    const cleaned = rawToken.trim();
    if (!cleaned) return;
    setStatus("verifying");
    setError("");
    try {
      const endpoint =
        mode === "change-email"
          ? "/api/auth/confirm-email-change"
          : "/api/auth/verify-email";
      const res = await apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Verification failed.");
        return;
      }
      setStatus("done");
      setMessage(
        mode === "change-email"
          ? `Your sign-in email has been updated to ${data.email}.`
          : `Email address ${data.email || ""} has been verified.`
      );
    } catch {
      setStatus("error");
      setError("Network error while verifying token.");
    }
  }

  useEffect(() => {
    if (urlToken) {
      setToken(urlToken);
      submitToken(urlToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlToken, mode]);

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-white p-7 sm:p-9 shadow-[0_14px_44px_-16px_rgba(15,23,42,0.09)]">
        <div className="mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm mb-5">
            <MailCheck className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {mode === "change-email"
              ? "Confirm your new email"
              : "Verify your email address"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === "change-email"
              ? "Confirm the email change token sent to your new inbox."
              : "Verify your Portfolia AI account email using the link or token sent to your inbox."}
          </p>
        </div>

        {status === "verifying" && (
          <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-800">
            <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
            <span>Verifying your token...</span>
          </div>
        )}

        {status === "error" && error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {status === "done" ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              <span>{message}</span>
            </div>
            <Link
              href="/dashboard"
              className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white hover:bg-brand-600 transition-colors"
            >
              Continue to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          status !== "verifying" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitToken(token);
              }}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="verify-token"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Verification Token
                </label>
                <div className="relative">
                  <KeyRound
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  />
                  <input
                    id="verify-token"
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste the token from your email"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === ("verifying" as string)}
                className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 transition-colors"
              >
                {mode === "change-email" ? "Confirm New Email" : "Verify Email"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#fafbfc] text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(99, 102, 241, 0.08), transparent 70%), linear-gradient(to right, rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.03) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      />
      <Navbar />
      <Suspense
        fallback={
          <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          </main>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
