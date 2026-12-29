"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  AuthError,
  AuthField,
  AuthHeading,
  AuthShell,
  PasswordField,
} from "@/components/auth/AuthShell";
import { BTN_LG, BTN_PRIMARY } from "@/components/ui/styles";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const hasMinLength = password.length >= 8;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register.");
        return;
      }

      if (templateParam) {
        router.push(`/create?template=${encodeURIComponent(templateParam)}`);
      } else {
        router.push("/create");
      }
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <AuthHeading
        title="Create your account"
        subtitle="Free to start. No coding required."
      />

      {error && <AuthError>{error}</AuthError>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          id="signup-name"
          label="Full name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={setName}
          placeholder="Alex Morgan"
        />

        <AuthField
          id="signup-email"
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="name@example.com"
        />

        <PasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={setPassword}
          minLength={8}
          autoComplete="new-password"
          placeholder="Create a password"
          hint={
            <span
              className={`inline-flex items-center gap-1.5 transition-colors ${
                hasMinLength ? "text-emerald-700" : "text-slate-500"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              At least 8 characters
            </span>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className={`${BTN_PRIMARY} ${BTN_LG} w-full`}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-600 hover:text-brand-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <AuthShell
      sideTitle="Your resume, turned into a portfolio people remember."
      sideSubtitle="Upload a PDF, Word file, or scan. Check the details, pick a design, and share your link."
    >
      <Suspense
        fallback={
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-600" />
        }
      >
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
