"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import {
  Plus,
  Upload,
  Globe,
  FileEdit,
  Sliders,
  Copy,
  Trash2,
  BarChart3,
  ExternalLink,
  EyeOff,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Loader2,
  MailWarning,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatRelativeDate } from "@/lib/utils";
import { StudioBackdrop } from "@/components/ui/StudioBackdrop";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface PortfolioSummary {
  id: string;
  title: string;
  slug: string;
  status: string;
  isPublic: boolean;
  templateId: string;
  completeness: number;
  updatedAt: string;
  template: { id: string; name: string };
  resume?: { id: string; originalName: string } | null;
  _count: { analytics: number; versions: number };
}

interface ResumeSummary {
  id: string;
  originalName: string;
  status: string;
  version: number;
  createdAt: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function DashboardPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    emailVerified?: boolean;
  } | null>(null);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [resendError, setResendError] = useState("");
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [pendingDelete, setPendingDelete] = useState<PortfolioSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [unpublishingId, setUnpublishingId] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    try {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/login");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      const [portRes, resRes] = await Promise.all([
        apiFetch("/api/portfolios"),
        apiFetch("/api/resumes"),
      ]);
      if (portRes.ok) {
        const pd = await portRes.json();
        setPortfolios(pd.portfolios || []);
      }
      if (resRes.ok) {
        const rd = await resRes.json();
        setResumes(rd.resumes || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDuplicate(id: string) {
    if (duplicatingId) return;
    setDuplicatingId(id);
    try {
      const res = await apiFetch(`/api/portfolios/${id}/duplicate`, {
        method: "POST",
      });
      if (res.ok) await loadDashboard();
    } finally {
      setDuplicatingId(null);
    }
  }

  async function confirmDeletePortfolio() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/portfolios/${pendingDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPendingDelete(null);
        await loadDashboard();
      }
    } finally {
      setDeleting(false);
    }
  }

  async function handleUnpublish(id: string) {
    if (unpublishingId) return;
    setUnpublishingId(id);
    try {
      const res = await apiFetch(`/api/portfolios/${id}/unpublish`, {
        method: "POST",
      });
      if (res.ok) await loadDashboard();
    } finally {
      setUnpublishingId(null);
    }
  }

  async function handleResendVerification() {
    setResendBusy(true);
    setResendMsg("");
    setResendError("");
    try {
      const res = await apiFetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setResendError(json.error || "Unable to send verification email.");
        return;
      }
      setResendMsg(json.message || "Verification email sent.");
    } catch {
      setResendError("Network error while sending verification email.");
    } finally {
      setResendBusy(false);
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
              Loading your studio dashboard...
            </div>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = portfolios.filter((p) => p.status === "PUBLISHED").length;

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <StudioBackdrop showDoodles />
      <Navbar initialUser={user} />

      <main className="relative z-10 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 space-y-10 flex-1">
        {user?.emailVerified === false && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 shadow-sm">
            <div className="flex items-start gap-2.5">
              <MailWarning className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Verify your email address:</span>{" "}
                Confirm <strong>{user.email}</strong> to secure password
                recovery and inquiry notifications.
                {resendMsg && (
                  <span className="ml-2 font-semibold text-emerald-700">
                    {resendMsg}
                  </span>
                )}
                {resendError && (
                  <span className="ml-2 font-semibold text-rose-700">
                    {resendError}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50 transition"
            >
              {resendBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {resendBusy ? "Sending..." : "Resend verification email"}
            </button>
          </div>
        )}

        {/* Welcome Header & KPI Summary */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl shadow-indigo-950/5 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-2.5">
                <Sparkles className="h-3.5 w-3.5" />
                Creator Studio
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Welcome back,{" "}
                <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
                  {user?.name}
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Manage your portfolio drafts, templates, analytics, and uploaded
                resumes from one workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/resumes/upload"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 hover:border-brand-300 transition"
              >
                <Upload className="h-4 w-4 text-brand-600" />
                Upload Resume
              </Link>
              <Link
                href="/create"
                className="tpl-card-gleam inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-600/20 hover:bg-brand-700 transition"
              >
                <Plus className="h-4 w-4" />
                Create Portfolio
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            {[
              {
                label: "Total Portfolios",
                value: portfolios.length,
                icon: Layers,
                color: "bg-indigo-50 border-indigo-100 text-brand-600",
              },
              {
                label: "Published Live",
                value: publishedCount,
                icon: Globe,
                color: "bg-emerald-50 border-emerald-100 text-emerald-600",
              },
              {
                label: "Uploaded Resumes",
                value: resumes.length,
                icon: FileText,
                color: "bg-violet-50 border-violet-100 text-violet-600",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${stat.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xl font-extrabold text-slate-900">
                      {stat.value}
                    </div>
                    <div className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Portfolios Grid */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900">Your Portfolios</h2>
            <span className="text-xs font-medium text-slate-500">
              {portfolios.length} total
            </span>
          </div>

          {portfolios.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-slate-300/90 bg-white/85 backdrop-blur-xl p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-brand-600">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                No portfolios created yet
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
                Upload your resume, use guided forms, or chat with our AI
                assistant to build your first portfolio.
              </p>
              <Link
                href="/create"
                className="tpl-card-gleam mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-600/20 hover:bg-brand-700 transition"
              >
                <Plus className="h-4 w-4" />
                Create My Portfolio
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolios.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.05, 0.25),
                    ease: EASE_OUT,
                  }}
                  whileHover={reduce ? undefined : { y: -3 }}
                  className="rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/90 p-6 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 hover:border-brand-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {p.status === "PUBLISHED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {p.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                      <span className="text-xs text-slate-400">
                        Updated {formatRelativeDate(p.updatedAt)}
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-lg font-bold text-slate-900 line-clamp-1">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {p.template?.name || p.templateId} · /p/{p.slug}
                    </p>

                    {/* Completeness Indicator */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-600">
                          Completeness
                        </span>
                        <span className="font-bold text-slate-900">
                          {p.completeness}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${p.completeness}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-violet-600 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    <Link
                      href={`/portfolios/${p.id}/review`}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      Edit Data
                    </Link>
                    <Link
                      href={`/portfolios/${p.id}/editor`}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-50 border border-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      Design Editor
                    </Link>
                    <Link
                      href={`/portfolios/${p.id}/analytics`}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Analytics ({p._count.analytics})
                    </Link>
                    {p.status === "PUBLISHED" && (
                      <Link
                        href={`/p/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Live
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {p.status === "PUBLISHED" && (
                      <button
                        type="button"
                        onClick={() => handleUnpublish(p.id)}
                        disabled={unpublishingId === p.id}
                        title="Unpublish"
                        aria-label={`Unpublish ${p.title}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition"
                      >
                        {unpublishingId === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(p.id)}
                      disabled={duplicatingId === p.id}
                      title="Duplicate portfolio"
                      aria-label={`Duplicate ${p.title}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition"
                    >
                      {duplicatingId === p.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(p)}
                      title="Delete portfolio"
                      aria-label={`Delete ${p.title}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Uploaded Resumes History */}
        {resumes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Resume Version History
              </h2>
              <Link
                href="/resumes/upload"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Upload New Version / Compare
              </Link>
            </div>
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">File Name</th>
                    <th className="px-6 py-3.5">Version</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Uploaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resumes.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-3.5 font-semibold text-slate-800 flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
                          <FileText className="h-4 w-4" />
                        </span>
                        <span className="truncate">{r.originalName}</span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-500 font-medium">
                        v{r.version}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-full bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">
                        {formatRelativeDate(r.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <Footer />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Portfolio"
        description={
          pendingDelete
            ? `Delete "${pendingDelete.title}" permanently? This removes its saved versions and analytics and cannot be undone.`
            : ""
        }
        confirmLabel="Delete Portfolio"
        loading={deleting}
        onConfirm={confirmDeletePortfolio}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
