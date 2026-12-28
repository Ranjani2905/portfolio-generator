"use client";

import React, { useEffect, useMemo, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Upload,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  GitCompare,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ScanText,
  Wand2,
  Layout,
  X,
  Lock,
  FileCheck2,
  SlidersHorizontal,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatBytes } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { TEMPLATES_CATALOG } from "@/lib/templates-catalog";
import type { ResumeDiffProposal } from "@/lib/types";
import type { PortfolioData } from "@/lib/portfolio-schema";
import { UploadFloatingDoodles } from "@/components/resumes/UploadDoodles";

interface ExistingPortfolioOption {
  id: string;
  title: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getFileExtensionLabel(fileName: string): string {
  const ext = fileName.split(".").pop()?.toUpperCase();
  return ext && ext.length <= 5 ? ext : "FILE";
}

function ResumeUploadInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "auto";
  const reduce = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedTemplate = useMemo(
    () => TEMPLATES_CATALOG.find((t) => t.id === templateId) || null,
    [templateId]
  );

  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [consent, setConsent] = useState(false);
  const [existingPortfolios, setExistingPortfolios] = useState<
    ExistingPortfolioOption[]
  >([]);
  const [comparePortfolioId, setComparePortfolioId] = useState<string>("");

  const [stage, setStage] = useState<
    "IDLE" | "UPLOADING" | "EXTRACTING" | "AI_PROCESSING" | "DONE" | "ERROR"
  >("IDLE");
  const [error, setError] = useState("");
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [diffResult, setDiffResult] = useState<{
    proposals: ResumeDiffProposal[];
    extractedData: PortfolioData;
  } | null>(null);
  const [selectedDiffFields, setSelectedDiffFields] = useState<Set<string>>(
    new Set()
  );
  const [applyingDiff, setApplyingDiff] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then(async (r) => {
        if (!r.ok) {
          router.push("/login");
          return;
        }
        const pRes = await apiFetch("/api/portfolios");
        if (pRes.ok) {
          const pd = await pRes.json();
          setExistingPortfolios(pd.portfolios || []);
        }
      })
      .catch(() => {
        // Handled cleanly if auth endpoint is unreachable during offline/test renders
      });
  }, [router]);

  function onFilePicked(picked: File | null) {
    if (!picked) return;
    setError("");
    setFile(picked);
    if (stage === "ERROR" || stage === "DONE") {
      setStage("IDLE");
    }
  }

  function clearSelectedFile() {
    setFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleUploadAndProcess(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select a resume file first.");
      return;
    }
    if (!consent) {
      setError("Please confirm consent to process your resume.");
      return;
    }

    setError("");
    setStage("UPLOADING");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("consent", String(consent));

      const uploadRes = await apiFetch("/api/resumes/upload", {
        method: "POST",
        body: formData,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadJson.error || "Upload failed.");
      }

      setStage("EXTRACTING");
      const timer = setTimeout(() => setStage("AI_PROCESSING"), 900);

      const procRes = await apiFetch(
        `/api/resumes/${uploadJson.resume.id}/process`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId,
            ...(comparePortfolioId ? { comparePortfolioId } : {}),
          }),
        }
      );
      clearTimeout(timer);

      const procJson = await procRes.json();
      if (!procRes.ok) {
        throw new Error(procJson.error || "Resume extraction failed.");
      }

      setAtsScore(procJson.ats?.score ?? null);
      setStage("DONE");

      if (procJson.mode === "COMPARE") {
        const changedFields = new Set<string>(
          (procJson.diffProposals as ResumeDiffProposal[])
            .filter((d) => d.changed)
            .map((d) => d.field)
        );
        setSelectedDiffFields(changedFields);
        setDiffResult({
          proposals: procJson.diffProposals,
          extractedData: procJson.extractedData,
        });
      } else {
        router.push(`/portfolios/${procJson.portfolio.id}/review`);
      }
    } catch (err) {
      setStage("ERROR");
      setError(
        err instanceof Error ? err.message : "Failed to process resume."
      );
    }
  }

  async function applyDiffChanges() {
    if (!diffResult || !comparePortfolioId || applyingDiff) return;
    setApplyingDiff(true);
    try {
      const portRes = await apiFetch(`/api/portfolios/${comparePortfolioId}`);
      if (!portRes.ok) return;
      const { portfolio } = await portRes.json();
      const current: PortfolioData = JSON.parse(portfolio.contentJson);
      const next: PortfolioData = { ...current };
      const ext = diffResult.extractedData;

      if (selectedDiffFields.has("personal.name"))
        next.personal.name = ext.personal.name;
      if (selectedDiffFields.has("personal.title"))
        next.personal.title = ext.personal.title;
      if (selectedDiffFields.has("summary")) next.summary = ext.summary;
      if (selectedDiffFields.has("skills")) next.skills = ext.skills;
      if (selectedDiffFields.has("experience")) next.experience = ext.experience;
      if (selectedDiffFields.has("projects")) next.projects = ext.projects;
      if (selectedDiffFields.has("education")) next.education = ext.education;

      const putRes = await apiFetch(`/api/portfolios/${comparePortfolioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: next,
          saveVersionLabel: "Applied Updated Resume Comparison",
        }),
      });

      if (putRes.ok) {
        router.push(`/portfolios/${comparePortfolioId}/review`);
      }
    } finally {
      setApplyingDiff(false);
    }
  }

  const isProcessing =
    stage === "UPLOADING" || stage === "EXTRACTING" || stage === "AI_PROCESSING";

  const stageOrder = ["UPLOADING", "EXTRACTING", "AI_PROCESSING", "DONE"];
  const currentOrder = stageOrder.indexOf(stage);
  const progressPercent =
    stage === "DONE" ? 100 : Math.max(18, (currentOrder + 1) * 25);

  return (
    <main className="relative z-10 mx-auto max-w-6xl w-full px-4 py-10 sm:py-14 sm:px-6 lg:px-8">
      {/* Top Breadcrumb & Context Bar */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="mb-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Creation Options
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              OCR + Fact-Safe NLP
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
              <Layout className="h-3.5 w-3.5 text-brand-600" />
              {selectedTemplate
                ? `Template: ${selectedTemplate.name}`
                : "Auto-Matched Template"}
            </span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Upload &amp; Transform{" "}
          <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
            Your Resume
          </span>
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
          Drop any digital PDF, Word DOCX, or scanned resume image (up to 10 MB).
          Portfolia AI extracts verified sections into structured JSON — never
          inventing roles, dates, or credentials.
        </p>
      </motion.div>

      {/* Main Two-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Primary Upload Card */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
          className="lg:col-span-7"
        >
          <form
            onSubmit={handleUploadAndProcess}
            className="rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl shadow-indigo-950/5 space-y-6"
          >
            {/* Interactive Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                onFilePicked(e.dataTransfer.files?.[0] || null);
              }}
              className={`group relative overflow-hidden rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-all duration-300 ${
                dragOver
                  ? "border-brand-500 bg-indigo-50/80 scale-[1.01] shadow-inner"
                  : file
                    ? "border-emerald-300 bg-emerald-50/30"
                    : "border-slate-300/90 bg-slate-50/60 hover:border-brand-400 hover:bg-indigo-50/30"
              }`}
            >
              {/* Animated scan sweep while processing */}
              {isProcessing && (
                <div className="landing-scan-line pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-brand-500/20 to-transparent border-t-2 border-brand-500/60" />
              )}

              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-300 ${
                  dragOver
                    ? "scale-110 bg-brand-600 text-white border-brand-500 shadow-lg shadow-brand-600/25"
                    : file
                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-200"
                      : "bg-white text-brand-600 border-indigo-100 shadow-sm group-hover:scale-105 group-hover:-translate-y-0.5"
                }`}
              >
                {file ? (
                  <FileCheck2 className="h-7 w-7" />
                ) : (
                  <Upload className="h-7 w-7" />
                )}
              </div>

              <p className="mt-4 text-base font-bold text-slate-900">
                {dragOver
                  ? "Drop your resume file here"
                  : file
                    ? "Resume ready for extraction"
                    : "Drag and drop your resume here, or browse"}
              </p>

              {/* Format Badges */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold">
                {[
                  { label: "PDF", dot: "bg-rose-500" },
                  { label: "DOCX", dot: "bg-blue-500" },
                  { label: "PNG / JPG (OCR)", dot: "bg-emerald-500" },
                ].map((fmt) => (
                  <span
                    key={fmt.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-2.5 py-0.5 text-slate-600"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${fmt.dot}`} />
                    {fmt.label}
                  </span>
                ))}
                <span className="text-slate-400 font-medium pl-1">
                  Max 10 MB
                </span>
              </div>

              <div className="mt-5 flex items-center justify-center gap-3">
                <label className="tpl-card-gleam inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-600 transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  {file ? "Replace File" : "Choose File"}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => onFilePicked(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              {/* Selected File Pill */}
              <AnimatePresence>
                {file && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22 }}
                    className="mt-5 mx-auto max-w-md flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-left shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-[10px] font-extrabold text-brand-700 border border-brand-100">
                        {getFileExtensionLabel(file.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {file.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatBytes(file.size)} · Ready to parse
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedFile}
                      aria-label="Remove selected file"
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Optional Compare Mode */}
            {existingPortfolios.length > 0 && (
              <div className="rounded-2xl bg-slate-50/80 p-5 border border-slate-200/90">
                <label
                  htmlFor="compare-portfolio-select"
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                >
                  <GitCompare className="h-4 w-4 text-brand-600" />
                  Re-Upload / Compare Mode (Optional)
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  Update an existing portfolio side-by-side instead of creating
                  a brand-new draft.
                </p>
                <select
                  id="compare-portfolio-select"
                  value={comparePortfolioId}
                  onChange={(e) => setComparePortfolioId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">
                    Create a brand-new portfolio from this resume
                  </option>
                  {existingPortfolios.map((p) => (
                    <option key={p.id} value={p.id}>
                      Compare &amp; propose updates for: {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Privacy & Processing Consent */}
            <div
              className={`rounded-2xl border p-5 transition-colors ${
                consent
                  ? "bg-indigo-50/75 border-brand-300"
                  : "bg-indigo-50/45 border-indigo-100"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-indigo-100 text-brand-600 shadow-2xs">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div className="text-xs text-slate-700 space-y-2.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 text-sm">
                      Privacy &amp; Processing Consent
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      <Lock className="h-3 w-3" /> Private Storage
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-600">
                    Your uploaded file is stored privately and never exposed via
                    public URLs. Extracted text is structured into JSON without
                    fabricating facts, and you review every field before
                    publishing.
                  </p>
                  <label className="flex items-start sm:items-center gap-2.5 font-semibold text-slate-900 cursor-pointer pt-1 select-none">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 sm:mt-0 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>
                      I consent to parse my resume and structure its contents
                      into a draft portfolio.
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Error Alert */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>{error}</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Animated Pipeline Status */}
            <AnimatePresence>
              {stage !== "IDLE" && stage !== "ERROR" && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4"
                >
                  {/* Animated progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">
                        {stage === "DONE"
                          ? "Extraction complete"
                          : "Processing resume pipeline..."}
                      </span>
                      <span className="text-brand-600">{progressPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <motion.div
                        initial={{ width: "10%" }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.45, ease: EASE_OUT }}
                        className="h-full rounded-full bg-gradient-to-r from-brand-600 to-violet-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 text-sm">
                    {[
                      {
                        id: "UPLOADING",
                        label: "Validating file & uploading privately",
                      },
                      {
                        id: "EXTRACTING",
                        label: "Extracting text (PDF / DOCX / OCR)",
                      },
                      {
                        id: "AI_PROCESSING",
                        label:
                          "Formatting via NLP to match template & running ATS check",
                      },
                      { id: "DONE", label: "Completed" },
                    ].map((item, idx) => {
                      const done = currentOrder > idx || stage === "DONE";
                      const active = currentOrder === idx && stage !== "DONE";

                      return (
                        <div key={item.id} className="flex items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : active ? (
                            <Loader2 className="h-4 w-4 shrink-0 text-brand-600 animate-spin" />
                          ) : (
                            <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 bg-white" />
                          )}
                          <span
                            className={`text-xs sm:text-sm ${
                              done || active
                                ? "font-semibold text-slate-900"
                                : "text-slate-400"
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={!file || !consent || isProcessing}
              className="group tpl-card-gleam w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Resume...
                </>
              ) : (
                <>
                  {comparePortfolioId
                    ? "Compare & Analyze Resume"
                    : "Process Resume & Continue"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Right: Guidance, Pipeline Preview & Tips Sidebar */}
        <motion.aside
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT }}
          className="lg:col-span-5 space-y-5"
        >
          {/* Card 1: What Happens Next */}
          <div className="rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                What Happens Next
              </h2>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                ~15 sec
              </span>
            </div>

            <div className="space-y-4">
              {[
                {
                  icon: ScanText,
                  title: "1. Text & OCR Extraction",
                  desc: "Digital PDFs, DOCX files, and scanned images are parsed cleanly while preserving original wording.",
                  color: "text-brand-600 bg-brand-50 border-brand-100",
                },
                {
                  icon: Wand2,
                  title: "2. Fact-Safe Structuring",
                  desc: "Experience, projects, skills, and education map into a unified schema without inventing facts.",
                  color: "text-violet-600 bg-violet-50 border-violet-100",
                },
                {
                  icon: SlidersHorizontal,
                  title: "3. Side-by-Side Review & ATS",
                  desc: "Verify any uncertain fields, view your ATS readability score, and switch templates freely.",
                  color: "text-emerald-600 bg-emerald-50 border-emerald-100",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex items-start gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${step.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {step.title}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 2: Mini Extraction Output Preview & Tips */}
          <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-200">
                <FileText className="h-4 w-4 text-brand-400" />
                Verified Output Preview
              </div>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                Schema v1.0
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 font-mono text-[11px] space-y-1.5 text-slate-200">
              <div className="text-indigo-300">{"{"}</div>
              <div className="pl-3">
                <span className="text-slate-400">&quot;sections&quot;:</span>{" "}
                <span className="text-emerald-300">
                  [&quot;summary&quot;, &quot;experience&quot;, &quot;skills&quot;]
                </span>
                ,
              </div>
              <div className="pl-3">
                <span className="text-slate-400">&quot;atsScore&quot;:</span>{" "}
                <span className="text-amber-300">94</span>,
              </div>
              <div className="pl-3">
                <span className="text-slate-400">&quot;hallucinations&quot;:</span>{" "}
                <span className="text-emerald-300">0</span>
              </div>
              <div className="text-indigo-300">{"}"}</div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Tips for Best OCR Accuracy
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  Prefer text-based PDF or DOCX when available
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  Use high-resolution, well-lit scans for images
                </li>
              </ul>
            </div>

            <div className="mt-5 pt-3 border-t border-white/10 text-xs text-indigo-200 flex items-center justify-between">
              <span>No resume handy?</span>
              <Link
                href="/create"
                className="font-semibold text-white hover:text-indigo-200 inline-flex items-center gap-1"
              >
                Use Forms or AI Chat <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.aside>
      </div>

      {/* Compare Diff Proposals UI */}
      <AnimatePresence>
        {diffResult && (
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="mt-10 rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Proposed Updates from Revised Resume
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Select which extracted updates you want to apply to your
                  existing portfolio ({selectedDiffFields.size} selected):
                </p>
              </div>
              {atsScore !== null && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-bold text-emerald-700">
                  ATS Readability: {atsScore}%
                </span>
              )}
            </div>

            <div className="space-y-3">
              {diffResult.proposals.map((p) => (
                <label
                  key={p.field}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition ${
                    selectedDiffFields.has(p.field)
                      ? "border-brand-300 bg-indigo-50/30"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedDiffFields.has(p.field)}
                    onChange={(e) => {
                      const next = new Set(selectedDiffFields);
                      if (e.target.checked) next.add(p.field);
                      else next.delete(p.field);
                      setSelectedDiffFields(next);
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
                  />
                  <div className="flex-1 text-xs space-y-2">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{p.label}</span>
                      {p.changed ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Changed
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">
                          (Unchanged)
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-slate-600">
                        <strong className="text-slate-800">Current:</strong>{" "}
                        {p.currentValue || "—"}
                      </div>
                      <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3 text-indigo-950">
                        <strong className="text-brand-700">New Resume:</strong>{" "}
                        {p.proposedValue || "—"}
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={applyDiffChanges}
              disabled={applyingDiff}
              className="tpl-card-gleam w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-brand-700 disabled:opacity-50 transition"
            >
              {applyingDiff ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Applying Updates...
                </>
              ) : (
                <>
                  Apply Selected Updates &amp; Open Review
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function ResumeUploadPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <UploadFloatingDoodles />
      <Navbar />
      <Suspense
        fallback={
          <div className="relative z-10 p-16 text-center text-sm text-slate-500">
            Loading upload workspace...
          </div>
        }
      >
        <ResumeUploadInner />
      </Suspense>
      <Footer />
    </div>
  );
}
