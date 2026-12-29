"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  AuthError,
  AuthField,
  AuthHeading,
  AuthShell,
  PasswordField,
} from "@/components/auth/AuthShell";
import { BTN_LG, BTN_PRIMARY } from "@/components/ui/styles";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      sideTitle="Pick up right where you left off."
      sideSubtitle="Edit your portfolio, try a new template, and see who has been visiting."
    >
      <div>
        <AuthHeading
          title="Sign in to Portfolia AI"
          subtitle="Welcome back. Enter your details to continue."
        />

        {error && <AuthError>{error}</AuthError>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthField
            id="login-email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            placeholder="name@example.com"
          />

          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter your password"
            action={
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
              >
                Forgot password?
              </Link>
            }
          />

          <button
            type="submit"
            disabled={loading}
            className={`${BTN_PRIMARY} ${BTN_LG} w-full`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-brand-600 hover:text-brand-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
