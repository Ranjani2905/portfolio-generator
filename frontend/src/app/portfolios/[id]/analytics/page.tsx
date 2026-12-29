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
} from "lucide-react";
import { PageHeader, PageLoader, PageShell } from "@/components/ui/PageShell";
import { BACK_PILL, BTN_SECONDARY, BTN_SM, CARD } from "@/components/ui/styles";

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
      <PageShell>
        <PageLoader label="Loading portfolio analytics..." />
      </PageShell>
    );
  }

  const metrics = [
    {
      label: "Total Page Views",
      value: data.summary.totalViews,
      icon: Eye,
      color: "text-brand-600 bg-brand-50 border-brand-100",
    },
    {
      label: "Unique Visitors",
      value: data.summary.uniqueVisitors,
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      label: "Contact Clicks",
      value: data.summary.contactClicks,
      icon: MousePointerClick,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      label: "PDF / Resume Saves",
      value: data.summary.resumeDownloads,
      icon: Download,
      color: "text-violet-600 bg-violet-50 border-violet-100",
    },
  ];

  return (
    <PageShell>
      <main className="relative z-10 mx-auto max-w-7xl w-full flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-4">
          <Link href="/dashboard" className={BACK_PILL}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <PageHeader
              size="md"
              title={data.portfolio.title}
              accent="Analytics"
              subtitle="Privacy-conscious engagement metrics (no raw visitor IP addresses stored)."
            />
            {data.portfolio.status === "PUBLISHED" && (
              <Link
                href={`/p/${data.portfolio.slug}`}
                target="_blank"
                className={`${BTN_SECONDARY} ${BTN_SM}`}
              >
                View Live Portfolio <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className={`${CARD} p-5`}>
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${m.color}`}
                >
                  <Icon className="h-5 w-5" />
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
        <div className={`${CARD} p-6`}>
          <h2 className="text-lg font-bold text-slate-900 mb-4">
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
          <div className={`${CARD} p-6`}>
            <h2 className="text-lg font-bold text-slate-900 mb-4">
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

          <div className={`${CARD} p-6`}>
            <h2 className="text-lg font-bold text-slate-900 mb-4">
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
    </PageShell>
  );
}
