"use client";

import React, { useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Monitor,
  Smartphone,
  Maximize2,
  X,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api";
import {
  SAMPLE_PORTFOLIO_DATA,
  TEMPLATES_CATALOG,
} from "@/lib/templates-catalog";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";

function TemplatesGalleryInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPreview = searchParams.get("preview");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewTplId, setPreviewTplId] = useState<string | null>(
    initialPreview
  );
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [selecting, setSelecting] = useState<string | null>(null);

  const categories = [
    "All",
    "Corporate",
    "Developer",
    "Design",
    "Management",
    "Student",
    "Creative",
    "Tech",
  ];

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return TEMPLATES_CATALOG;
    return TEMPLATES_CATALOG.filter((t) =>
      t.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  const activePreview = TEMPLATES_CATALOG.find((t) => t.id === previewTplId);

  async function handleSelectTemplate(templateId: string) {
    if (selecting) return;
    setSelecting(templateId);
    try {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) {
        router.push(`/signup?template=${templateId}`);
        return;
      }
      const res = await apiFetch("/api/portfolios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          creationMethod: "MANUAL",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/portfolios/${data.portfolio.id}/editor`);
      } else {
        router.push(`/create?template=${templateId}`);
      }
    } finally {
      setSelecting(null);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            10 Distinct Portfolio Templates
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Every template renders the exact same portfolio schema with unique
            layout, typography, and visual hierarchy. Preview live on desktop or
            mobile before choosing.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? "bg-brand-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((tpl, index) => (
          <div
            key={tpl.id}
            className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
          >
            <div>
              {/* Mini live visual preview thumbnail */}
              <div
                onClick={() => setPreviewTplId(tpl.id)}
                className="relative h-52 cursor-pointer overflow-hidden border-b border-slate-200 bg-slate-100 group"
              >
                <div className="pointer-events-none origin-top-left scale-[0.38] w-[263%] h-[263%]">
                  <PortfolioRenderer
                    templateId={tpl.id}
                    data={SAMPLE_PORTFOLIO_DATA}
                    settings={tpl.defaultConfig}
                  />
                </div>
                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 transition flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-lg">
                    <Maximize2 className="h-3.5 w-3.5" />
                    Full Preview
                  </span>
                </div>
                <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  #{index + 1}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{tpl.name}</h2>
                  <span
                    style={{ backgroundColor: tpl.previewAccent }}
                    className="h-3.5 w-3.5 rounded-full shrink-0 border border-white shadow"
                  />
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{tpl.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tpl.categories
                    .filter((c) => c !== "All")
                    .map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {cat}
                      </span>
                    ))}
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 flex items-center gap-2">
              <button
                onClick={() => setPreviewTplId(tpl.id)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Desktop / Mobile Preview
              </button>
              <button
                onClick={() => handleSelectTemplate(tpl.id)}
                disabled={Boolean(selecting)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {selecting === tpl.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                {selecting === tpl.id ? "Opening..." : "Select Template"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Preview Modal */}
      {activePreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-3 text-white border-b border-slate-800">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-brand-400" />
              <span className="font-bold">{activePreview.name}</span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                — {activePreview.designDir}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-lg bg-slate-800 p-1">
                <button
                  onClick={() => setDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${
                    device === "desktop"
                      ? "bg-brand-600 text-white"
                      : "text-slate-300"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" /> Desktop
                </button>
                <button
                  onClick={() => setDevice("mobile")}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${
                    device === "mobile"
                      ? "bg-brand-600 text-white"
                      : "text-slate-300"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> Mobile
                </button>
              </div>
              <button
                onClick={() => handleSelectTemplate(activePreview.id)}
                disabled={Boolean(selecting)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {selecting === activePreview.id && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {selecting === activePreview.id
                  ? "Opening..."
                  : "Use This Template"}
              </button>
              <button
                onClick={() => setPreviewTplId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center">
            <div
              className={`bg-white shadow-2xl overflow-auto rounded-2xl transition-all duration-300 ${
                device === "mobile" ? "w-[390px] max-w-full" : "w-full max-w-6xl"
              }`}
            >
              <PortfolioRenderer
                templateId={activePreview.id}
                data={SAMPLE_PORTFOLIO_DATA}
                settings={activePreview.defaultConfig}
                showResumeDownload
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function TemplatesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center">Loading templates...</div>}>
        <TemplatesGalleryInner />
      </Suspense>
      <Footer />
    </div>
  );
}
