"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { formatRelativeDate } from "@/lib/utils";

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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);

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
    const res = await apiFetch(`/api/portfolios/${id}/duplicate`, {
      method: "POST",
    });
    if (res.ok) await loadDashboard();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this portfolio permanently?")) return;
    const res = await apiFetch(`/api/portfolios/${id}`, { method: "DELETE" });
    if (res.ok) await loadDashboard();
  }

  async function handleUnpublish(id: string) {
    const res = await apiFetch(`/api/portfolios/${id}/unpublish`, {
      method: "POST",
    });
    if (res.ok) await loadDashboard();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-16 text-slate-500">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  const publishedCount = portfolios.filter((p) => p.status === "PUBLISHED").length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar initialUser={user} />
      <main className="mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {portfolios.length} portfolio{portfolios.length === 1 ? "" : "s"} ·{" "}
              {publishedCount} published · {resumes.length} uploaded resume
              {resumes.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/resumes/upload"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Upload className="h-4 w-4 text-brand-600" />
              Upload Resume
            </Link>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              Create Portfolio
            </Link>
          </div>
        </div>

        {/* Portfolios Grid */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Your Portfolios
          </h2>
          {portfolios.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-base font-bold text-slate-900">
                No portfolios created yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Upload your resume, use guided forms, or chat with our AI
                assistant to build your first portfolio.
              </p>
              <Link
                href="/create"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <Plus className="h-4 w-4" />
                Create My Portfolio
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolios.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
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

                    <h3 className="mt-3 text-lg font-bold text-slate-900 line-clamp-1">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Template: {p.template?.name || p.templateId} · /p/{p.slug}
                    </p>

                    {/* Completeness Indicator */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1">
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
                          className="h-full rounded-full bg-brand-600 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    <Link
                      href={`/portfolios/${p.id}/review`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      Edit Data
                    </Link>
                    <Link
                      href={`/portfolios/${p.id}/editor`}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      Design Editor
                    </Link>
                    <Link
                      href={`/portfolios/${p.id}/analytics`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Analytics ({p._count.analytics})
                    </Link>
                    {p.status === "PUBLISHED" && (
                      <Link
                        href={`/p/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Live
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {p.status === "PUBLISHED" && (
                      <button
                        onClick={() => handleUnpublish(p.id)}
                        title="Unpublish"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDuplicate(p.id)}
                      title="Duplicate portfolio"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      title="Delete portfolio"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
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
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Upload New Version / Compare
              </Link>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">File Name</th>
                    <th className="px-5 py-3">Version</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Uploaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resumes.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3 font-medium text-slate-800 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-slate-400" />
                        {r.originalName}
                      </td>
                      <td className="px-5 py-3 text-slate-500">v{r.version}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-500">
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
    </div>
  );
}
