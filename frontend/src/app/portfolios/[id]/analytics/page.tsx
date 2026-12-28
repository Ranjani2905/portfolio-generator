"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Eye,
  Users,
  MousePointerClick,
  Download,
  ArrowLeft,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

interface AnalyticsPayload {
  portfolio: { id: string; title: string; slug: string; status: string };
  summary: {
    totalViews: number;
    uniqueVisitors: number;
    contactClicks: number;
    resumeDownloads: number;
  };
  dailyTrend: { date: string; views: number; clicks: number }[];
  topProjects: { name: string; clicks: number }[];
  referrers: { source: string; count: number }[];
}

export default function PortfolioAnalyticsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const portfolioId = params.id;

  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/login");
        return;
      }
      const res = await apiFetch(`/api/portfolios/${portfolioId}/analytics`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const json = await res.json();
      setData(json);
      setLoading(false);
    }
    load();
  }, [portfolioId, router]);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-12 text-slate-600">
          <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
          <span className="text-sm font-semibold">
            Loading portfolio analytics...
          </span>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: "Total Page Views",
      value: data.summary.totalViews,
      icon: Eye,
      color: "text-brand-600 bg-brand-50",
    },
    {
      label: "Unique Visitors",
      value: data.summary.uniqueVisitors,
      icon: Users,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Contact Clicks",
      value: data.summary.contactClicks,
      icon: MousePointerClick,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "PDF / Resume Saves",
      value: data.summary.resumeDownloads,
      icon: Download,
      color: "text-violet-600 bg-violet-50",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Analytics · {data.portfolio.title}
            </h1>
            <p className="text-xs text-slate-500">
              Privacy-conscious engagement metrics (no raw visitor IP addresses
              stored).
            </p>
          </div>
          {data.portfolio.status === "PUBLISHED" && (
            <Link
              href={`/p/${data.portfolio.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              View Live Portfolio <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm"
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${m.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="mt-3 text-2xl font-extrabold text-slate-900">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Visitor Trend Chart */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Visitor &amp; Interaction Trend
          </h2>
          {data.dailyTrend.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No visits recorded yet. Share your published URL to start seeing
              visitor trends.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="#4f46e5"
                    fill="#e0e7ff"
                    name="Page Views"
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#10b981"
                    fill="#d1fae5"
                    name="Interactions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top Projects & Referrers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Most Clicked Projects
            </h2>
            {data.topProjects.length === 0 ? (
              <p className="text-sm text-slate-400">No project clicks yet.</p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {data.topProjects.map((p) => (
                  <li
                    key={p.name}
                    className="flex items-center justify-between border-b border-slate-100 pb-2"
                  >
                    <span className="font-medium text-slate-800">{p.name}</span>
                    <span className="font-bold text-brand-600">
                      {p.clicks} clicks
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Referral Sources
            </h2>
            {data.referrers.length === 0 ? (
              <p className="text-sm text-slate-400">No referral traffic yet.</p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {data.referrers.map((r) => (
                  <li
                    key={r.source}
                    className="flex items-center justify-between border-b border-slate-100 pb-2"
                  >
                    <span className="font-medium text-slate-800">
                      {r.source}
                    </span>
                    <span className="font-bold text-slate-700">
                      {r.count} views
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
