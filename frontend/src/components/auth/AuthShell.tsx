"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Sparkles } from "lucide-react";
import { MagicPanel } from "@/components/auth/MagicPanel";
import { INPUT } from "@/components/ui/styles";

/** Label row with an optional action on the right, such as "Forgot password?". */
function FieldLabel({
  htmlFor,
  label,
  action,
}: {
  htmlFor: string;
  label: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      {action}
    </div>
  );
}

/** Labelled text input used by every auth form. */
export function AuthField({
  id,
  label,
  onChange,
  className = "",
  ...inputProps
}: Omit<React.ComponentProps<"input">, "id" | "onChange"> & {
  id: string;
  label: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} />
      <input
        id={id}
        required
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT} h-11 ${className}`}
        {...inputProps}
      />
    </div>
  );
}

/** Labelled password input with a show/hide toggle. */
export function PasswordField({
  id,
  label,
  action,
  hint,
  onChange,
  ...inputProps
}: Omit<
  React.ComponentProps<"input">,
  "id" | "type" | "className" | "onChange"
> & {
  id: string;
  label: string;
  action?: React.ReactNode;
  hint?: React.ReactNode;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <FieldLabel htmlFor={id} label={label} action={action} />
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`${INPUT} h-11 !pr-11`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 transition"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
      {hint && (
        <div id={`${id}-hint`} className="mt-2 text-xs">
          {hint}
        </div>
      )}
    </div>
  );
}

/** Heading and intro text at the top of every auth form. */
export function AuthHeading({
  title,
  subtitle,
  step,
}: {
  title: string;
  subtitle: string;
  step?: string;
}) {
  return (
    <div className="mb-8">
      {step && (
        <p className="mb-2 text-sm font-medium text-brand-600">{step}</p>
      )}
      <h1 className="text-balance text-3xl font-extrabold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
    </div>
  );
}

/** Inline error shown above an auth form. */
export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/**
 * Full-height split screen shared by the login, signup, password reset and
 * email verification pages. Site navigation is left out on purpose so the form
 * is the only thing to act on; the logo links home.
 */
export function AuthShell({
  sideTitle,
  sideSubtitle,
  children,
}: {
  sideTitle: string;
  sideSubtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <header>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Portfolia <span className="text-brand-600">AI</span>
            </span>
          </Link>
        </header>

        <main className="flex flex-1 justify-center py-12 sm:items-center">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>

      <MagicPanel title={sideTitle} subtitle={sideSubtitle} />
    </div>
  );
}
