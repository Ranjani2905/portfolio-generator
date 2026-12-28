"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Laptop,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatBytes, formatRelativeDate } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { StudioBackdrop } from "@/components/ui/StudioBackdrop";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface ResumeRow {
  id: string;
  originalName: string;
  fileSize: number;
  status: string;
  createdAt: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function SettingsPage() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState<boolean | undefined>(
    undefined
  );
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [changeEmailPassword, setChangeEmailPassword] = useState("");
  const [changeEmailBusy, setChangeEmailBusy] = useState(false);
  const [changeEmailMsg, setChangeEmailMsg] = useState("");
  const [changeEmailError, setChangeEmailError] = useState("");
  const [hasPassword, setHasPassword] = useState(true);
  const [passwordChangedAt, setPasswordChangedAt] = useState<string | null>(
    null
  );
  const [resumes, setResumes] = useState<ResumeRow[]>([]);
  const [savedMsg, setSavedMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [confirmRevokeSessions, setConfirmRevokeSessions] = useState(false);
  const [sessionMsg, setSessionMsg] = useState("");
  const [sessionError, setSessionError] = useState("");

  const [pendingResume, setPendingResume] = useState<ResumeRow | null>(null);
  const [confirmAccountDelete, setConfirmAccountDelete] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  async function loadData() {
    try {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/login");
        return;
      }
      const { user } = await meRes.json();
      setName(user.name);
      setEmail(user.email);
      setEmailVerified(user.emailVerified);
      setPendingEmail(user.pendingEmail || null);
      setHasPassword(user.hasPassword !== false);
      setPasswordChangedAt(user.passwordChangedAt || null);

      const resRes = await apiFetch("/api/resumes");
      if (resRes.ok) {
        const rd = await resRes.json();
        setResumes(rd.resumes || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    setSavingProfile(true);
    try {
      const res = await apiFetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        setSavedMsg("Profile updated.");
        setTimeout(() => setSavedMsg(""), 2500);
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleResendVerification() {
    setVerifyBusy(true);
    setVerifyMsg("");
    setVerifyError("");
    try {
      const res = await apiFetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setVerifyError(json.error || "Unable to send verification email.");
        return;
      }
      setVerifyMsg(json.message || "Verification email sent.");
    } catch {
      setVerifyError("Network error while sending verification email.");
    } finally {
      setVerifyBusy(false);
    }
  }

  async function handleRequestEmailChange() {
    setChangeEmailError("");
    setChangeEmailMsg("");
    if (!newEmailInput.trim()) {
      setChangeEmailError("Please enter your new email address.");
      return;
    }
    setChangeEmailBusy(true);
    try {
      const res = await apiFetch("/api/auth/change-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newEmail: newEmailInput.trim(),
          ...(hasPassword ? { currentPassword: changeEmailPassword } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setChangeEmailError(json.error || "Unable to request email change.");
        return;
      }
      setPendingEmail(json.pendingEmail || newEmailInput.trim());
      setNewEmailInput("");
      setChangeEmailPassword("");
      setShowChangeEmail(false);
      setChangeEmailMsg(
        json.message || "Confirmation link sent to your new email address."
      );
    } catch {
      setChangeEmailError("Network error while requesting email change.");
    } finally {
      setChangeEmailBusy(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");

    if (hasPassword && !currentPassword) {
      setPwError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    if (hasPassword && currentPassword === newPassword) {
      setPwError("New password must be different from your current password.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await apiFetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(hasPassword ? { currentPassword } : {}),
          newPassword,
          revokeOtherSessions,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPwError(json.error || "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setHasPassword(true);
      if (json.passwordChangedAt) {
        setPasswordChangedAt(json.passwordChangedAt);
      }
      setPwSuccess(json.message || "Password updated successfully.");
      setTimeout(() => setPwSuccess(""), 4000);
    } catch {
      setPwError("Network error while updating password.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function confirmRevokeAllSessions() {
    setActionBusy(true);
    setSessionError("");
    setSessionMsg("");
    try {
      const res = await apiFetch("/api/auth/logout-all", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setSessionError(json.error || "Unable to sign out other sessions.");
        return;
      }
      setConfirmRevokeSessions(false);
      setSessionMsg(
        json.message || "All other active sessions have been signed out."
      );
      setTimeout(() => setSessionMsg(""), 4000);
    } catch {
      setSessionError("Network error while signing out other sessions.");
    } finally {
      setActionBusy(false);
    }
  }

  async function confirmDeleteResume() {
    if (!pendingResume) return;
    setActionBusy(true);
    try {
      const res = await apiFetch(`/api/resumes/${pendingResume.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPendingResume(null);
        await loadData();
      }
    } finally {
      setActionBusy(false);
    }
  }

  async function confirmDeleteAccount() {
    setActionBusy(true);
    try {
      const res = await apiFetch("/api/auth/me", { method: "DELETE" });
      if (res.ok) {
        setConfirmAccountDelete(false);
        router.push("/");
        router.refresh();
      }
    } finally {
      setActionBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
        <StudioBackdrop showDoodles />
        <Navbar />
        <div className="relative z-10 flex-1 flex items-center justify-center p-12">
          <div className="rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-xl px-8 py-10 text-center shadow-lg space-y-3">
            <Loader2 className="h-7 w-7 animate-spin text-brand-600 mx-auto" />
            <div className="text-sm font-semibold text-slate-800">
              Loading account settings...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <StudioBackdrop showDoodles />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-5xl w-full px-4 py-10 sm:px-6 space-y-7 flex-1">
        {/* Top Context Header */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-2xs">
              <ShieldCheck className="h-3.5 w-3.5" />
              Account &amp; Privacy
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Account{" "}
              <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
                Settings
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Manage your profile identity, password security, active sessions,
              stored resume files, and account data retention.
            </p>
          </div>
        </motion.div>

        {/* Profile & Change Password Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Profile Card */}
          <motion.form
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
            onSubmit={updateProfile}
            className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 sm:p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 border border-brand-100 text-brand-600">
                <User className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Profile</h2>
                <p className="text-xs text-slate-500">
                  Your display name and account email address
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="settings-email"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    Email Address
                  </label>
                  <div className="flex items-center gap-2">
                    {emailVerified === true && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <MailCheck className="h-3 w-3" /> Verified
                      </span>
                    )}
                    {emailVerified === false && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        Unverified
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowChangeEmail((v) => !v);
                        setChangeEmailError("");
                      }}
                      className="text-[11px] font-semibold text-brand-600 hover:underline"
                    >
                      {showChangeEmail ? "Cancel" : "Change email"}
                    </button>
                  </div>
                </div>
                <input
                  id="settings-email"
                  value={email}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                />

                {emailVerified === false && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={verifyBusy}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      {verifyBusy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Mail className="h-3 w-3" />
                      )}
                      {verifyBusy ? "Sending..." : "Resend verification email"}
                    </button>
                    {verifyMsg && (
                      <span className="font-medium text-emerald-700">
                        {verifyMsg}
                      </span>
                    )}
                    {verifyError && (
                      <span className="font-medium text-rose-700">
                        {verifyError}
                      </span>
                    )}
                  </div>
                )}

                {pendingEmail && (
                  <p className="mt-2 text-xs text-indigo-700">
                    Pending email change to <strong>{pendingEmail}</strong> — check
                    that inbox to confirm.
                  </p>
                )}

                {changeEmailMsg && (
                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    {changeEmailMsg}
                  </p>
                )}

                {showChangeEmail && (
                  <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5">
                    {changeEmailError && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
                        {changeEmailError}
                      </div>
                    )}
                    <input
                      type="email"
                      value={newEmailInput}
                      onChange={(e) => setNewEmailInput(e.target.value)}
                      placeholder="New email address"
                      aria-label="New email address"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                    />
                    {hasPassword && (
                      <input
                        type="password"
                        value={changeEmailPassword}
                        onChange={(e) => setChangeEmailPassword(e.target.value)}
                        placeholder="Confirm current password"
                        aria-label="Confirm current password for email change"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleRequestEmailChange}
                      disabled={changeEmailBusy}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                    >
                      {changeEmailBusy && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {changeEmailBusy
                        ? "Sending confirmation..."
                        : "Send Email Confirmation"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={savingProfile}
                className="tpl-card-gleam inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 transition"
              >
                {savingProfile ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
              <AnimatePresence>
                {savedMsg && (
                  <motion.span
                    initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {savedMsg}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.form>

          {/* Change Password Card */}
          <motion.form
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.09, ease: EASE_OUT }}
            onSubmit={handleChangePassword}
            className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 sm:p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-brand-600">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {hasPassword ? "Change Password" : "Set Account Password"}
                </h2>
                <p className="text-xs text-slate-500">
                  Use a strong password with at least 8 characters
                </p>
              </div>
            </div>

            {pwError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{pwError}</span>
              </div>
            )}

            <div className="space-y-3.5">
              {hasPassword && (
                <div>
                  <label
                    htmlFor="settings-current-password"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="settings-current-password"
                      type={showCurrentPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-slate-300/90 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw((p) => !p)}
                      aria-label={
                        showCurrentPw
                          ? "Hide current password"
                          : "Show current password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      {showCurrentPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="settings-new-password"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="settings-new-password"
                    type={showNewPw ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min. 8 characters)"
                    className="w-full rounded-xl border border-slate-300/90 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((p) => !p)}
                    aria-label={
                      showNewPw ? "Hide new password" : "Show new password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showNewPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="settings-confirm-password"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="settings-confirm-password"
                    type={showConfirmPw ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-300/90 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((p) => !p)}
                    aria-label={
                      showConfirmPw
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showConfirmPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={revokeOtherSessions}
                  onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                Sign out all other active sessions on password change
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 transition"
              >
                {savingPassword ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
              <AnimatePresence>
                {pwSuccess && (
                  <motion.span
                    initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {pwSuccess}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.form>
        </div>

        {/* Active Sessions Section */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.11, ease: EASE_OUT }}
          className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 sm:p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600">
                <Laptop className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Active Sessions
                </h2>
                <p className="text-xs text-slate-500">
                  Manage signed-in browsers and revoke access from other devices
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmRevokeSessions(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out all other sessions
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
              <div>
                <div className="font-semibold text-slate-900">
                  Current Browser Session
                </div>
                <div className="text-slate-500">
                  Signed in as {email}
                  {passwordChangedAt
                    ? ` · Password updated ${formatRelativeDate(passwordChangedAt)}`
                    : ""}
                </div>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-700">
              Active Now
            </span>
          </div>

          {sessionError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
            >
              {sessionError}
            </div>
          )}

          {sessionMsg && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {sessionMsg}
            </div>
          )}
        </motion.section>

        {/* Resume Retention & Deletion */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT }}
          className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 sm:p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-brand-600">
                <Shield className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Uploaded Resumes &amp; Data Retention
                </h2>
                <p className="text-xs text-slate-500">
                  Stored privately — deleting removes the file and extraction
                  immediately
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              <Lock className="h-3 w-3" /> Private Storage
            </span>
          </div>

          {resumes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
              No uploaded resumes stored.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-4">
              {resumes.map((r) => (
                <div
                  key={r.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-sm min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-brand-600 shadow-2xs">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900">
                        {r.originalName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {formatBytes(r.fileSize)} ·{" "}
                        {formatRelativeDate(r.createdAt)} · {r.status}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingResume(r)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Danger Zone */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
          className="rounded-3xl bg-rose-50/50 backdrop-blur-xl p-6 sm:p-7 border border-rose-200/90 shadow-sm space-y-4"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 border border-rose-200 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-rose-800">Delete Account</h2>
              <p className="mt-1 text-xs text-rose-700/85 leading-relaxed">
                Permanently remove your account, all stored resume files, and
                all draft or published portfolios. This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmAccountDelete(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete My Account Permanently
          </button>
        </motion.section>
      </main>

      <Footer />

      <ConfirmModal
        open={Boolean(pendingResume)}
        title="Delete Uploaded Resume"
        description={
          pendingResume
            ? `Securely delete "${pendingResume.originalName}" and its extracted data? Existing portfolios already created from it will remain.`
            : ""
        }
        confirmLabel="Delete Resume"
        loading={actionBusy}
        onConfirm={confirmDeleteResume}
        onCancel={() => setPendingResume(null)}
      />

      <ConfirmModal
        open={confirmAccountDelete}
        title="Delete Account Permanently"
        description="Are you sure you want to permanently delete your Portfolia AI account, all uploaded resumes, and every draft or published portfolio?"
        confirmLabel="Delete Account"
        loading={actionBusy}
        onConfirm={confirmDeleteAccount}
        onCancel={() => setConfirmAccountDelete(false)}
      />

      <ConfirmModal
        open={confirmRevokeSessions}
        title="Sign Out All Other Sessions"
        description="This will immediately invalidate all other active login sessions across your other browsers and devices while keeping this session signed in."
        confirmLabel="Sign Out Other Sessions"
        loading={actionBusy}
        onConfirm={confirmRevokeAllSessions}
        onCancel={() => setConfirmRevokeSessions(false)}
      />
    </div>
  );
}
