"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  AuthError,
  AuthField,
  AuthHeading,
  AuthShell,
} from "@/components/auth/AuthShell";
import { BTN_LG, BTN_PRIMARY } from "@/components/ui/styles";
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
    urlToken ? "verifying" : "idle",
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
          : `Email address ${data.email || ""} has been verified.`,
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
    <div>
      <AuthHeading
        title={
          mode === "change-email"
            ? "Confirm your new email"
            : "Verify your email address"
        }
        subtitle={
          mode === "change-email"
            ? "Confirm the email change token sent to your new inbox."
            : "Verify your Portfolia AI account email using the link or token sent to your inbox."
        }
      />

      {status === "verifying" && (
        <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-800">
          <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
          <span>Verifying your token...</span>
        </div>
      )}

      {status === "error" && error && <AuthError>{error}</AuthError>}

      {status === "done" ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            <span>{message}</span>
          </div>
          <Link href="/dashboard" className={`${BTN_PRIMARY} ${BTN_LG} w-full`}>
            Continue to Dashboard
          </Link>
        </div>
      ) : (
        status !== "verifying" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitToken(token);
            }}
            className="space-y-5"
          >
            <AuthField
              id="verify-token"
              label="Verification token"
              type="text"
              value={token}
              onChange={setToken}
              placeholder="Paste the token from your email"
            />

            <button
              type="submit"
              disabled={status === ("verifying" as string)}
              className={`${BTN_PRIMARY} ${BTN_LG} w-full`}
            >
              {mode === "change-email" ? "Confirm New Email" : "Verify Email"}
            </button>
          </form>
        )
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      sideTitle="Keep your account safe and reachable."
      sideSubtitle="A verified email secures password recovery and makes sure visitor inquiries reach you."
    >
      <Suspense
        fallback={
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-600" />
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </AuthShell>
  );
}
