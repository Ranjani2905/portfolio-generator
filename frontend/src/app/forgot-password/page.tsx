"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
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
    setMessage(data.message);
    if (data.devResetToken) {
      setToken(data.devResetToken);
    }
    setStep("reset");
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Reset failed.");
      return;
    }
    setStep("done");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 border border-slate-200 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {step === "request" && (
            <form onSubmit={requestReset} className="mt-5 space-y-4">
              <p className="text-sm text-slate-600">
                Enter your account email to receive a password reset token.
              </p>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Send Reset Instructions
              </button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={submitReset} className="mt-5 space-y-4">
              {message && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                  {message}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reset Token
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Update Password
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="mt-5 space-y-4">
              <p className="text-sm text-emerald-700 font-medium">
                Your password has been updated.
              </p>
              <Link
                href="/login"
                className="block rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign In Now
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
