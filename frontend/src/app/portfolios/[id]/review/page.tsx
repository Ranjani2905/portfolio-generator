"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Wand2,
  Save,
  ArrowRight,
  ArrowLeft,
  FileText,
  Target,
  Check,
  X,
  User,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  Trophy,
  Share2,
  Cpu,
  Loader2,
  ScanText,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  calculateCompleteness,
  PortfolioData,
  PortfolioDataSchema,
  PortfolioSettings,
  PortfolioSettingsSchema,
  SectionKey,
} from "@/lib/portfolio-schema";
import type { AtsCheckResult, RoleOptimizationResult } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { ReviewFloatingDoodles } from "@/components/portfolios/ReviewDoodles";

interface AiSuggestionModal {
  label: string;
  original: string;
  suggestion: string;
  onAccept: (val: string) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full-Stack Developer",
  "UI/UX Designer",
  "Data Analyst",
  "Project Manager",
  "Business Analyst",
];

const INPUT_CLS =
  "w-full rounded-xl border border-slate-300/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition";

const SECTION_CARD_CLS =
  "rounded-3xl bg-white/90 backdrop-blur-xl p-6 sm:p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-5 scroll-mt-36";

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  badge,
  action,
  iconBg = "bg-brand-50 border-brand-100 text-brand-600",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  badge?: string | number;
  action?: React.ReactNode;
  iconBg?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            {badge !== undefined && (
              <span className="rounded-full bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

export default function PortfolioReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const portfolioId = params.id;
  const reduce = useReducedMotion();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [title, setTitle] = useState("");
  const [data, setData] = useState<PortfolioData | null>(null);
  const [settings, setSettings] = useState<PortfolioSettings | null>(null);
  const [rawResumeText, setRawResumeText] = useState("");
  const [atsReport, setAtsReport] = useState<AtsCheckResult | null>(null);

  const [newSkill, setNewSkill] = useState("");
  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<AiSuggestionModal | null>(null);
  const [editableSuggestion, setEditableSuggestion] = useState("");

  const [targetRole, setTargetRole] = useState("Full-Stack Developer");
  const [roleOpt, setRoleOpt] = useState<RoleOptimizationResult | null>(null);
  const [showAutoFill, setShowAutoFill] = useState(false);
  const [pasteResumeText, setPasteResumeText] = useState("");
  const [autoFillError, setAutoFillError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const meRes = await apiFetch("/api/auth/me");
        if (!meRes.ok) {
          router.push("/login");
          return;
        }

        const res = await apiFetch(`/api/portfolios/${portfolioId}`);
        if (!res.ok) {
          router.push("/dashboard");
          return;
        }
        const json = await res.json();
        const p = json.portfolio;
        setTitle(p.title);
        if (p.targetRole) setTargetRole(p.targetRole);
        setData(PortfolioDataSchema.parse(JSON.parse(p.contentJson)));
        setSettings(PortfolioSettingsSchema.parse(JSON.parse(p.settingsJson)));

        const latestExt = p.resume?.extractions?.[0];
        if (latestExt) {
          setRawResumeText(latestExt.rawText || "");
          if (latestExt.atsFeedback) {
            try {
              setAtsReport(JSON.parse(latestExt.atsFeedback));
            } catch {
              // ignore
            }
          }
        }
        setLoading(false);
      } catch {
        setLoading(false);
      }
    }
    load();
  }, [portfolioId, router]);

  async function savePortfolio(
    nextData?: PortfolioData,
    nextSettings?: PortfolioSettings
  ) {
    if (saving || !data) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          targetRole,
          content: nextData || data,
          settings: nextSettings || settings,
        }),
      });
      if (res.ok) {
        setSaveMsg("Saved");
        setTimeout(() => setSaveMsg(""), 2500);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function runImprove(
    key: string,
    label: string,
    text: string,
    mode:
      | "improve"
      | "concise"
      | "professional"
      | "grammar"
      | "project"
      | "experience",
    onAccept: (val: string) => void
  ) {
    if (!text.trim()) return;
    setAiBusy(key);
    try {
      const res = await apiFetch("/api/ai/improve-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode, targetRole, portfolioId }),
      });
      const json = await res.json();
      if (res.ok) {
        setEditableSuggestion(json.suggestion);
        setSuggestion({
          label,
          original: text,
          suggestion: json.suggestion,
          onAccept,
        });
      }
    } finally {
      setAiBusy(null);
    }
  }

  async function handleGenerateSummary() {
    if (saving || !data) return;
    setAiBusy("generate-summary");
    try {
      const res = await apiFetch("/api/ai/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portfolioData: data, targetRole, portfolioId }),
      });
      const json = await res.json();
      if (res.ok) {
        setEditableSuggestion(json.summary);
        setSuggestion({
          label: "AI-Generated About Me Summary",
          original: data.summary || "(Empty)",
          suggestion: json.summary,
          onAccept: (val) => setData((d) => (d ? { ...d, summary: val } : d)),
        });
      }
    } finally {
      setAiBusy(null);
    }
  }

  async function handleCategorizeSkills() {
    if (!data || data.skills.length === 0) return;
    setAiBusy("categorize-skills");
    try {
      const res = await apiFetch("/api/ai/categorize-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: data.skills }),
      });
      if (res.ok) {
        const json = await res.json();
        setData({ ...data, skills: json.skills });
      }
    } finally {
      setAiBusy(null);
    }
  }

  async function handleOptimizeRole() {
    if (saving || !data) return;
    setAiBusy("role-opt");
    try {
      const res = await apiFetch("/api/ai/optimize-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portfolioData: data,
          targetRole,
          portfolioId,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setRoleOpt(json.optimization);
      }
    } finally {
      setAiBusy(null);
    }
  }

  async function handleAutoFillFromText() {
    if (pasteResumeText.trim().length < 20) {
      setAutoFillError("Please paste at least 20 characters of resume text.");
      return;
    }
    setAutoFillError("");
    setAiBusy("autofill-nlp");
    try {
      const res = await apiFetch("/api/ai/extract-portfolio-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: pasteResumeText }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAutoFillError(json.error || "NLP auto-fill failed.");
        return;
      }
      const nextData = PortfolioDataSchema.parse(json.data);
      const nextSettings = json.alignedSettings
        ? PortfolioSettingsSchema.parse(json.alignedSettings)
        : settings;
      setData(nextData);
      if (nextSettings) setSettings(nextSettings);
      if (nextData.personal.name) {
        setTitle(
          `${nextData.personal.name}${
            nextData.personal.title ? ` — ${nextData.personal.title}` : ""
          }`
        );
      }
      setRawResumeText(pasteResumeText);
      setShowAutoFill(false);
      await savePortfolio(nextData, nextSettings || undefined);
    } finally {
      setAiBusy(null);
    }
  }

  if (loading || !data || !settings) {
    return (
      <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
        <ReviewFloatingDoodles />
        <Navbar />
        <div className="relative z-10 flex-1 flex items-center justify-center p-12">
          <div className="rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-xl px-8 py-10 text-center shadow-lg space-y-3">
            <Loader2 className="h-7 w-7 animate-spin text-brand-600 mx-auto" />
            <div className="text-sm font-semibold text-slate-800">
              Loading portfolio review workspace...
            </div>
            <div className="text-xs text-slate-500">
              Preparing your verified sections and ATS checks
            </div>
          </div>
        </div>
      </div>
    );
  }

  const completeness = calculateCompleteness(data);
  const uncertainSet = new Set(data.uncertainFields || []);

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <ReviewFloatingDoodles />
      <Navbar />

      {/* Top Sticky Studio Action Bar */}
      <div className="sticky top-16 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl px-4 py-3 shadow-2xs">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 px-3 py-1 text-[11px] font-bold text-indigo-700">
              <Sparkles className="h-3 w-3" />
              Review &amp; Polish
            </span>
            <input
              aria-label="Portfolio Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-1.5 text-sm font-bold text-slate-900 w-52 sm:w-72 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <AnimatePresence>
              {saveMsg && (
                <motion.span
                  initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {saveMsg}
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => savePortfolio()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-400 disabled:opacity-50 transition"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              type="button"
              onClick={async () => {
                if (saving) return;
                const ok = await savePortfolio();
                if (ok) {
                  router.push(`/portfolios/${portfolioId}/editor`);
                }
              }}
              disabled={saving}
              className="group tpl-card-gleam inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-brand-600/20 hover:bg-brand-700 disabled:opacity-50 transition"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Save &amp; Open Design Editor
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <main className="relative z-10 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Studio Header & Quick Section Jump Pills */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Review &amp; Refine{" "}
              <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
                Your Portfolio Data
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Verify extracted details, polish wording with fact-safe AI, and
              tailor your story before customizing the design.
            </p>
          </div>

          <nav
            aria-label="Quick section jump"
            className="flex flex-wrap items-center gap-1.5"
          >
            {[
              { href: "#sec-personal", label: "Personal" },
              { href: "#sec-about", label: "About" },
              { href: "#sec-skills", label: `Skills (${data.skills.length})` },
              {
                href: "#sec-experience",
                label: `Experience (${data.experience.length})`,
              },
              {
                href: "#sec-projects",
                label: `Projects (${data.projects.length})`,
              },
              { href: "#sec-more", label: "Education & More" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 transition shadow-2xs"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left/Main Form Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* NLP Auto-Fill From Resume Text */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: EASE_OUT }}
              className="rounded-3xl border border-indigo-200/90 bg-gradient-to-r from-indigo-50/85 via-white/90 to-violet-50/70 backdrop-blur-xl p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                    <ScanText className="h-4 w-4" />
                  </span>
                  <div className="text-xs text-slate-700">
                    <div className="font-bold text-slate-900 text-sm">
                      NLP Resume Auto-Fill
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      Paste resume text to classify personal details, skills,
                      education, experience, and projects directly into this
                      form.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAutoFill((v) => !v)}
                  className="rounded-xl bg-white border border-indigo-200 px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-2xs hover:bg-indigo-50 transition"
                >
                  {showAutoFill ? "Close" : "Paste Resume Text"}
                </button>
              </div>

              <AnimatePresence>
                {showAutoFill && (
                  <motion.div
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-indigo-100 space-y-3">
                      <textarea
                        rows={5}
                        value={pasteResumeText}
                        onChange={(e) => setPasteResumeText(e.target.value)}
                        placeholder="Paste plain resume text here..."
                        className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-xs text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                      {autoFillError && (
                        <p className="text-xs font-medium text-rose-600">
                          {autoFillError}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleAutoFillFromText}
                        disabled={aiBusy === "autofill-nlp"}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition"
                      >
                        {aiBusy === "autofill-nlp" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="h-3.5 w-3.5" />
                        )}
                        {aiBusy === "autofill-nlp"
                          ? "Extracting via NLP..."
                          : "Auto-Fill Form via NLP"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Uncertain Fields Alert */}
            {uncertainSet.size > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 backdrop-blur-sm p-4 flex items-start gap-3 text-sm text-amber-900 shadow-2xs">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Review Recommended:</strong> Some fields were
                  flagged as incomplete or uncertain during extraction. Please
                  verify them below:
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Array.from(uncertainSet).map((field) => (
                      <span
                        key={field}
                        className="rounded-full border border-amber-300 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
                      >
                        {field}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 1. Personal Details */}
            <section id="sec-personal" className={SECTION_CARD_CLS}>
              <SectionHeader
                icon={User}
                title="Personal Details & Headline"
                subtitle="Control how your name, role, and public contact appear"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Full Name
                  </label>
                  <input
                    value={data.personal.name}
                    onChange={(e) =>
                      setData({
                        ...data,
                        personal: { ...data.personal, name: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Professional Headline
                  </label>
                  <input
                    value={data.personal.title}
                    onChange={(e) =>
                      setData({
                        ...data,
                        personal: { ...data.personal, title: e.target.value },
                      })
                    }
                    placeholder="e.g. Full-Stack Developer"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email Address
                  </label>
                  <input
                    value={data.personal.email}
                    onChange={(e) =>
                      setData({
                        ...data,
                        personal: { ...data.personal, email: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                  <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={data.personal.showEmailPublicly}
                      onChange={(e) =>
                        setData({
                          ...data,
                          personal: {
                            ...data.personal,
                            showEmailPublicly: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    Show email on public portfolio
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    value={data.personal.phone}
                    onChange={(e) =>
                      setData({
                        ...data,
                        personal: { ...data.personal, phone: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                  <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={data.personal.showPhonePublicly}
                      onChange={(e) =>
                        setData({
                          ...data,
                          personal: {
                            ...data.personal,
                            showPhonePublicly: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    Show phone on public portfolio
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Location
                  </label>
                  <input
                    value={data.personal.location}
                    onChange={(e) =>
                      setData({
                        ...data,
                        personal: {
                          ...data.personal,
                          location: e.target.value,
                        },
                      })
                    }
                    placeholder="City, Country"
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            </section>

            {/* 2. About Me / Summary with AI Actions */}
            <section id="sec-about" className={SECTION_CARD_CLS}>
              <SectionHeader
                icon={FileText}
                title="About Me"
                subtitle="A concise narrative grounded strictly in your resume facts"
                iconBg="bg-violet-50 border-violet-100 text-violet-600"
                action={
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={handleGenerateSummary}
                      disabled={aiBusy === "generate-summary"}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-50 border border-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 transition"
                    >
                      {aiBusy === "generate-summary" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Generate Summary
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runImprove(
                          "summary-improve",
                          "Improved About Me",
                          data.summary,
                          "improve",
                          (v) => setData((d) => (d ? { ...d, summary: v } : d))
                        )
                      }
                      disabled={aiBusy === "summary-improve"}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 transition"
                    >
                      {aiBusy === "summary-improve" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="h-3.5 w-3.5" />
                      )}
                      Improve Writing
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runImprove(
                          "summary-concise",
                          "Concise About Me",
                          data.summary,
                          "concise",
                          (v) => setData((d) => (d ? { ...d, summary: v } : d))
                        )
                      }
                      disabled={aiBusy === "summary-concise"}
                      className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 transition"
                    >
                      Make Concise
                    </button>
                  </div>
                }
              />

              <textarea
                rows={4}
                value={data.summary}
                onChange={(e) => setData({ ...data, summary: e.target.value })}
                placeholder="Write a brief introduction about your background and strengths..."
                className={INPUT_CLS}
              />
            </section>

            {/* 3. Skills */}
            <section id="sec-skills" className={SECTION_CARD_CLS}>
              <SectionHeader
                icon={Cpu}
                title="Skills"
                badge={data.skills.length}
                subtitle="Categorized automatically for clean visual grouping"
                iconBg="bg-emerald-50 border-emerald-100 text-emerald-600"
                action={
                  <button
                    type="button"
                    onClick={handleCategorizeSkills}
                    disabled={aiBusy === "categorize-skills"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 border border-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 transition"
                  >
                    {aiBusy === "categorize-skills" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Auto-Categorize Skills
                  </button>
                }
              />

              <div className="flex gap-2">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newSkill.trim()) {
                      e.preventDefault();
                      setData({
                        ...data,
                        skills: [
                          ...data.skills,
                          {
                            id: crypto.randomUUID(),
                            name: newSkill.trim(),
                            category: "Technical",
                          },
                        ],
                      });
                      setNewSkill("");
                    }
                  }}
                  placeholder="Add a skill (e.g. React, PostgreSQL) and press Enter"
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSkill.trim()) return;
                    setData({
                      ...data,
                      skills: [
                        ...data.skills,
                        {
                          id: crypto.randomUUID(),
                          name: newSkill.trim(),
                          category: "Technical",
                        },
                      ],
                    });
                    setNewSkill("");
                  }}
                  className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600 transition"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {data.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 px-3 py-1.5 text-xs shadow-2xs hover:border-brand-200 transition"
                  >
                    <span className="font-semibold text-slate-800">
                      {sk.name}
                    </span>
                    <span className="text-slate-400">· {sk.category}</span>
                    <button
                      type="button"
                      aria-label={`Remove skill ${sk.name}`}
                      onClick={() =>
                        setData({
                          ...data,
                          skills: data.skills.filter((s) => s.id !== sk.id),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 transition"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Work Experience */}
            <section id="sec-experience" className={SECTION_CARD_CLS}>
              <SectionHeader
                icon={Briefcase}
                title="Work Experience"
                badge={data.experience.length}
                subtitle="Verify job titles, companies, dates, and impact"
                iconBg="bg-sky-50 border-sky-100 text-sky-600"
                action={
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        experience: [
                          ...data.experience,
                          {
                            id: crypto.randomUUID(),
                            company: "",
                            role: "",
                            employmentType: "",
                            location: "",
                            startDate: "",
                            endDate: "",
                            current: false,
                            description: "",
                            responsibilities: [],
                            achievements: [],
                            highlights: [],
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Experience
                  </button>
                }
              />

              <div className="space-y-4">
                {data.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-3 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        Role #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            runImprove(
                              `exp-${exp.id}`,
                              `Enhance Experience (${exp.role || "Role"})`,
                              exp.description,
                              "experience",
                              (val) => {
                                const copy = [...data.experience];
                                copy[idx] = { ...exp, description: val };
                                setData({ ...data, experience: copy });
                              }
                            )
                          }
                          disabled={aiBusy === `exp-${exp.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 border border-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 transition"
                        >
                          {aiBusy === `exp-${exp.id}` ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Wand2 className="h-3 w-3" />
                          )}
                          Enhance
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete experience ${idx + 1}`}
                          onClick={() =>
                            setData({
                              ...data,
                              experience: data.experience.filter(
                                (e) => e.id !== exp.id
                              ),
                            })
                          }
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={exp.role}
                        onChange={(e) => {
                          const copy = [...data.experience];
                          copy[idx] = { ...exp, role: e.target.value };
                          setData({ ...data, experience: copy });
                        }}
                        placeholder="Job Title / Role"
                        className={INPUT_CLS}
                      />
                      <input
                        value={exp.company}
                        onChange={(e) => {
                          const copy = [...data.experience];
                          copy[idx] = { ...exp, company: e.target.value };
                          setData({ ...data, experience: copy });
                        }}
                        placeholder="Company"
                        className={INPUT_CLS}
                      />
                      <input
                        value={exp.startDate}
                        onChange={(e) => {
                          const copy = [...data.experience];
                          copy[idx] = { ...exp, startDate: e.target.value };
                          setData({ ...data, experience: copy });
                        }}
                        placeholder="Start Date (e.g. 2022)"
                        className={INPUT_CLS}
                      />
                      <input
                        value={exp.endDate}
                        onChange={(e) => {
                          const copy = [...data.experience];
                          copy[idx] = { ...exp, endDate: e.target.value };
                          setData({ ...data, experience: copy });
                        }}
                        placeholder="End Date (e.g. Present)"
                        className={INPUT_CLS}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={exp.description}
                      onChange={(e) => {
                        const copy = [...data.experience];
                        copy[idx] = { ...exp, description: e.target.value };
                        setData({ ...data, experience: copy });
                      }}
                      placeholder="Responsibilities and verified achievements..."
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Projects */}
            <section id="sec-projects" className={SECTION_CARD_CLS}>
              <SectionHeader
                icon={FolderGit2}
                title="Projects"
                badge={data.projects.length}
                subtitle="Showcase featured builds, tech stack, and live links"
                iconBg="bg-amber-50 border-amber-100 text-amber-600"
                action={
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        projects: [
                          ...data.projects,
                          {
                            id: crypto.randomUUID(),
                            name: "",
                            description: "",
                            technologies: [],
                            liveUrl: "",
                            repoUrl: "",
                            imageUrl: "",
                            highlights: [],
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Project
                  </button>
                }
              />

              <div className="space-y-4">
                {data.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-3 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        Project #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            runImprove(
                              `proj-${proj.id}`,
                              `Improve Project (${proj.name || "Project"})`,
                              proj.description,
                              "project",
                              (val) => {
                                const copy = [...data.projects];
                                copy[idx] = { ...proj, description: val };
                                setData({ ...data, projects: copy });
                              }
                            )
                          }
                          disabled={aiBusy === `proj-${proj.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 border border-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 transition"
                        >
                          {aiBusy === `proj-${proj.id}` ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Wand2 className="h-3 w-3" />
                          )}
                          Improve Description
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete project ${idx + 1}`}
                          onClick={() =>
                            setData({
                              ...data,
                              projects: data.projects.filter(
                                (p) => p.id !== proj.id
                              ),
                            })
                          }
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={proj.name}
                        onChange={(e) => {
                          const copy = [...data.projects];
                          copy[idx] = { ...proj, name: e.target.value };
                          setData({ ...data, projects: copy });
                        }}
                        placeholder="Project Name"
                        className={INPUT_CLS}
                      />
                      <input
                        value={proj.technologies.join(", ")}
                        onChange={(e) => {
                          const copy = [...data.projects];
                          copy[idx] = {
                            ...proj,
                            technologies: e.target.value
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean),
                          };
                          setData({ ...data, projects: copy });
                        }}
                        placeholder="Technologies (comma-separated)"
                        className={INPUT_CLS}
                      />
                      <input
                        value={proj.liveUrl}
                        onChange={(e) => {
                          const copy = [...data.projects];
                          copy[idx] = { ...proj, liveUrl: e.target.value };
                          setData({ ...data, projects: copy });
                        }}
                        placeholder="Live Demo URL"
                        className={INPUT_CLS}
                      />
                      <input
                        value={proj.repoUrl}
                        onChange={(e) => {
                          const copy = [...data.projects];
                          copy[idx] = { ...proj, repoUrl: e.target.value };
                          setData({ ...data, projects: copy });
                        }}
                        placeholder="GitHub / Repo URL"
                        className={INPUT_CLS}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) => {
                        const copy = [...data.projects];
                        copy[idx] = { ...proj, description: e.target.value };
                        setData({ ...data, projects: copy });
                      }}
                      placeholder="Project summary and outcomes..."
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 6. Education, Certifications, Achievements, Social Links */}
            <section id="sec-more" className={SECTION_CARD_CLS}>
              {/* Education */}
              <div>
                <SectionHeader
                  icon={GraduationCap}
                  title="Education"
                  badge={data.education.length}
                  iconBg="bg-teal-50 border-teal-100 text-teal-600"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          education: [
                            ...data.education,
                            {
                              id: crypto.randomUUID(),
                              institution: "",
                              degree: "",
                              field: "",
                              startDate: "",
                              endDate: "",
                              current: false,
                              grade: "",
                              subjects: [],
                              description: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  }
                />

                <div className="mt-4 space-y-3">
                  {data.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center"
                    >
                      <input
                        value={edu.institution}
                        onChange={(e) => {
                          const c = [...data.education];
                          c[idx] = { ...edu, institution: e.target.value };
                          setData({ ...data, education: c });
                        }}
                        placeholder="Institution"
                        className={`${INPUT_CLS} sm:col-span-2`}
                      />
                      <input
                        value={edu.degree}
                        onChange={(e) => {
                          const c = [...data.education];
                          c[idx] = { ...edu, degree: e.target.value };
                          setData({ ...data, education: c });
                        }}
                        placeholder="Degree"
                        className={INPUT_CLS}
                      />
                      <div className="flex gap-2 items-center">
                        <input
                          value={edu.endDate}
                          onChange={(e) => {
                            const c = [...data.education];
                            c[idx] = { ...edu, endDate: e.target.value };
                            setData({ ...data, education: c });
                          }}
                          placeholder="Year"
                          className={INPUT_CLS}
                        />
                        <button
                          type="button"
                          aria-label={`Delete education ${idx + 1}`}
                          onClick={() =>
                            setData({
                              ...data,
                              education: data.education.filter(
                                (x) => x.id !== edu.id
                              ),
                            })
                          }
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div className="border-t border-slate-100 pt-6">
                <SectionHeader
                  icon={Award}
                  title="Certifications"
                  badge={data.certifications.length}
                  iconBg="bg-amber-50 border-amber-100 text-amber-600"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          certifications: [
                            ...data.certifications,
                            {
                              id: crypto.randomUUID(),
                              name: "",
                              issuer: "",
                              date: "",
                              credentialUrl: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  }
                />

                <div className="mt-4 space-y-2.5">
                  {data.certifications.map((cert, idx) => (
                    <div key={cert.id} className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                      <input
                        value={cert.name}
                        onChange={(e) => {
                          const c = [...data.certifications];
                          c[idx] = { ...cert, name: e.target.value };
                          setData({ ...data, certifications: c });
                        }}
                        placeholder="Certification Name"
                        className={`${INPUT_CLS} flex-1`}
                      />
                      <input
                        value={cert.issuer}
                        onChange={(e) => {
                          const c = [...data.certifications];
                          c[idx] = { ...cert, issuer: e.target.value };
                          setData({ ...data, certifications: c });
                        }}
                        placeholder="Issuer"
                        className={`${INPUT_CLS} sm:w-44`}
                      />
                      <button
                        type="button"
                        aria-label={`Delete certification ${idx + 1}`}
                        onClick={() =>
                          setData({
                            ...data,
                            certifications: data.certifications.filter(
                              (x) => x.id !== cert.id
                            ),
                          })
                        }
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements */}
              <div className="border-t border-slate-100 pt-6">
                <SectionHeader
                  icon={Trophy}
                  title="Achievements"
                  badge={data.achievements.length}
                  iconBg="bg-purple-50 border-purple-100 text-purple-600"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          achievements: [
                            ...data.achievements,
                            {
                              id: crypto.randomUUID(),
                              title: "",
                              issuer: "",
                              date: "",
                              description: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  }
                />

                <div className="mt-4 space-y-2.5">
                  {data.achievements.map((ach, idx) => (
                    <div key={ach.id} className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                      <input
                        value={ach.title}
                        onChange={(e) => {
                          const c = [...data.achievements];
                          c[idx] = { ...ach, title: e.target.value };
                          setData({ ...data, achievements: c });
                        }}
                        placeholder="Achievement or Award"
                        className={`${INPUT_CLS} flex-1`}
                      />
                      <input
                        value={ach.date}
                        onChange={(e) => {
                          const c = [...data.achievements];
                          c[idx] = { ...ach, date: e.target.value };
                          setData({ ...data, achievements: c });
                        }}
                        placeholder="Year"
                        className={`${INPUT_CLS} sm:w-28`}
                      />
                      <button
                        type="button"
                        aria-label={`Delete achievement ${idx + 1}`}
                        onClick={() =>
                          setData({
                            ...data,
                            achievements: data.achievements.filter(
                              (x) => x.id !== ach.id
                            ),
                          })
                        }
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div className="border-t border-slate-100 pt-6">
                <SectionHeader
                  icon={Share2}
                  title="Social & Portfolio Links"
                  badge={data.socialLinks.length}
                  iconBg="bg-indigo-50 border-indigo-100 text-indigo-600"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          socialLinks: [
                            ...data.socialLinks,
                            {
                              id: crypto.randomUUID(),
                              platform: "GitHub",
                              url: "",
                              label: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Link
                    </button>
                  }
                />

                <div className="mt-4 space-y-2.5">
                  {data.socialLinks.map((lnk, idx) => (
                    <div key={lnk.id} className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                      <select
                        value={lnk.platform}
                        onChange={(e) => {
                          const c = [...data.socialLinks];
                          c[idx] = {
                            ...lnk,
                            platform: e.target.value,
                            label: e.target.value,
                          };
                          setData({ ...data, socialLinks: c });
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      >
                        <option value="GitHub">GitHub</option>
                        <option value="LinkedIn">LinkedIn</option>
                        <option value="Website">Website</option>
                        <option value="Behance">Behance</option>
                        <option value="Dribbble">Dribbble</option>
                      </select>
                      <input
                        value={lnk.url}
                        onChange={(e) => {
                          const c = [...data.socialLinks];
                          c[idx] = { ...lnk, url: e.target.value };
                          setData({ ...data, socialLinks: c });
                        }}
                        placeholder="https://..."
                        className={`${INPUT_CLS} flex-1`}
                      />
                      <button
                        type="button"
                        aria-label={`Delete social link ${idx + 1}`}
                        onClick={() =>
                          setData({
                            ...data,
                            socialLinks: data.socialLinks.filter(
                              (x) => x.id !== lnk.id
                            ),
                          })
                        }
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right Intelligence & Reference Rail */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-36">
            {/* Completeness Checker */}
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 border border-slate-200/90 shadow-lg shadow-indigo-950/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  <h2 className="font-bold text-slate-900">
                    Portfolio Completeness
                  </h2>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-sm font-extrabold ${
                    completeness.score >= 80
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-indigo-50 text-brand-700 border border-indigo-200"
                  }`}
                >
                  {completeness.score}%
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${completeness.score}%` }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-violet-600"
                />
              </div>

              {completeness.suggestions.length > 0 ? (
                <div className="mt-4 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Suggested Improvements
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {completeness.suggestions.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  All core portfolio sections look complete!
                </div>
              )}
            </div>

            {/* Job Role-Based Optimizer */}
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-3.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 border border-brand-100 text-brand-600">
                  <Target className="h-4 w-4" />
                </span>
                Job Role-Based Portfolio
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tailor emphasis and section order for your target role without
                altering facts.
              </p>
              <select
                aria-label="Target Job Role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {TARGET_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleOptimizeRole}
                disabled={aiBusy === "role-opt"}
                className="tpl-card-gleam w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50 transition"
              >
                {aiBusy === "role-opt" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {aiBusy === "role-opt"
                  ? "Analyzing..."
                  : `Tailor for ${targetRole}`}
              </button>

              <AnimatePresence>
                {roleOpt && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    className="mt-3 rounded-2xl bg-indigo-50/80 border border-indigo-200 p-4 text-xs space-y-2.5"
                  >
                    <div className="font-bold text-indigo-950">
                      Recommendations for {roleOpt.targetRole}:
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-indigo-900">
                      {roleOpt.guidance.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        const nextSettings: PortfolioSettings = {
                          ...settings,
                          sectionOrder:
                            roleOpt.recommendedSectionOrder as SectionKey[],
                        };
                        const nextData: PortfolioData = {
                          ...data,
                          summary: data.summary || roleOpt.suggestedSummary,
                        };
                        setSettings(nextSettings);
                        setData(nextData);
                        await savePortfolio(nextData, nextSettings);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {saving ? "Applying..." : "Apply Recommended Section Order"}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ATS Report */}
            {atsReport && (
              <div className="rounded-3xl bg-white/90 backdrop-blur-xl p-6 border border-slate-200/90 shadow-lg shadow-indigo-950/5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">
                    ATS Compatibility
                  </h2>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    {atsReport.score}%
                  </span>
                </div>
                <ul className="space-y-2.5 text-xs">
                  {atsReport.checks.map((c) => (
                    <li
                      key={c.label}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 p-2.5"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          c.passed ? "text-emerald-500" : "text-amber-500"
                        }`}
                      />
                      <div>
                        <div className="font-semibold text-slate-800">
                          {c.label}
                        </div>
                        <div className="text-slate-500 mt-0.5">{c.advice}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Original Extracted Text Reference */}
            {rawResumeText && (
              <div className="rounded-3xl bg-slate-900 p-6 border border-slate-800 shadow-lg space-y-3 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm text-indigo-100">
                    <FileText className="h-4 w-4 text-brand-400" />
                    Original Extracted Text
                  </div>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    Reference
                  </span>
                </div>
                <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-slate-950/80 p-3.5 text-[11px] font-mono text-slate-300 border border-white/10">
                  {rawResumeText}
                </pre>
              </div>
            )}
          </aside>
        </div>
      </main>

      <Footer />

      {/* AI Diff Approval Modal (Accept / Reject / Edit) */}
      <AnimatePresence>
        {suggestion && (
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            onClick={() => setSuggestion(null)}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  {suggestion.label}
                </h3>
                <button
                  type="button"
                  aria-label="Close suggestion modal"
                  onClick={() => setSuggestion(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-500 mb-1.5">
                    Original
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-slate-700 leading-relaxed">
                    {suggestion.original}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-brand-700 mb-1.5">
                    AI Suggestion (Editable before applying)
                  </div>
                  <textarea
                    rows={4}
                    value={editableSuggestion}
                    onChange={(e) => setEditableSuggestion(e.target.value)}
                    className="w-full rounded-2xl border border-brand-300 bg-indigo-50/30 p-3.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSuggestion(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => {
                    suggestion.onAccept(editableSuggestion);
                    setSuggestion(null);
                  }}
                  className="tpl-card-gleam inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition"
                >
                  <Check className="h-3.5 w-3.5" />
                  Accept &amp; Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
