"use client";

import React, { useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Upload,
  FormInput,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Layout,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api";
import { TEMPLATES_CATALOG } from "@/lib/templates-catalog";
import { StudioBackdrop } from "@/components/ui/StudioBackdrop";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function CreateMethodInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "minimal-professional";
  const reduce = useReducedMotion();
  const [creatingManual, setCreatingManual] = useState(false);

  const selectedTemplate = useMemo(
    () => TEMPLATES_CATALOG.find((t) => t.id === templateId) || null,
    [templateId]
  );

  async function startManualPortfolio() {
    setCreatingManual(true);
    try {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/login");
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
        router.push(`/portfolios/${data.portfolio.id}/review`);
      }
    } finally {
      setCreatingManual(false);
    }
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl w-full px-4 py-10 sm:py-14 sm:px-6 lg:px-8 flex-1">
      {/* Top Context Bar */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="flex flex-wrap items-center justify-between gap-3 mb-8"
      >
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" />
            Step 1 of 4
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
            <Layout className="h-3.5 w-3.5 text-brand-600" />
            Template: {selectedTemplate?.name || "Minimal Professional"}
          </span>
        </div>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT }}
        className="text-center max-w-2xl mx-auto"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          How Would You Like to{" "}
          <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
            Create Your Portfolio?
          </span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          Start with an existing resume for fastest results, fill in guided
          forms manually, or answer conversational prompts with our AI assistant.
        </p>
      </motion.div>

      {/* 3 Method Cards */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Option 1: Upload Existing Resume (Recommended) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT }}
          whileHover={reduce ? undefined : { y: -4 }}
          className="relative rounded-3xl bg-white/95 backdrop-blur-xl p-7 border-2 border-brand-500 shadow-xl shadow-indigo-950/10 flex flex-col justify-between"
        >
          <span className="absolute -top-3.5 left-6 rounded-full bg-gradient-to-r from-brand-600 to-violet-600 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
            Recommended
          </span>

          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 mb-5">
              <Upload className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              1. Upload Existing Resume
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Upload a PDF, DOCX, or scanned PNG/JPG resume. PDF.js, Mammoth,
              OCR, and NLP auto-fill your experience, skills, education, and
              projects.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
              {[
                "Digital PDF & DOCX parsing",
                "Built-in OCR for scanned images",
                "ATS check & side-by-side review",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/resumes/upload?template=${encodeURIComponent(templateId)}`}
            className="group tpl-card-gleam mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 px-4 text-sm font-semibold text-white shadow-md shadow-brand-600/20 hover:bg-brand-700 transition"
          >
            Upload Resume
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {/* Option 2: Guided Forms */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT }}
          whileHover={reduce ? undefined : { y: -4 }}
          className="rounded-3xl bg-white/90 backdrop-blur-xl p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 hover:border-slate-300 transition flex flex-col justify-between"
        >
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 mb-5">
              <FormInput className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              2. Guided Manual Forms
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Enter your details section by section through clean guided forms
              — ideal if you prefer building from scratch.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
              {[
                "Skip optional sections anytime",
                "Add multiple roles & projects",
                "AI writing polish next to fields",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={startManualPortfolio}
            disabled={creatingManual}
            className="group mt-8 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-50 transition"
          >
            {creatingManual && <Loader2 className="h-4 w-4 animate-spin" />}
            {creatingManual ? "Creating Draft..." : "Fill Guided Forms"}
            {!creatingManual && (
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            )}
          </button>
        </motion.div>

        {/* Option 3: AI-Assisted Flow */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.22, ease: EASE_OUT }}
          whileHover={reduce ? undefined : { y: -4 }}
          className="rounded-3xl bg-white/90 backdrop-blur-xl p-7 border border-slate-200/90 shadow-lg shadow-indigo-950/5 hover:border-violet-300 transition flex flex-col justify-between"
        >
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 border border-violet-100 text-violet-600 mb-5">
              <MessageSquare className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              3. AI-Assisted Flow
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Answer a short set of conversational questions about your role,
              skills, and projects to assemble your portfolio draft.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
              {[
                "Step-by-step Q&A prompts",
                "Auto-categorizes your skills",
                "Fully editable before publishing",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/create/ai-assistant?template=${encodeURIComponent(templateId)}`}
            className="group tpl-card-gleam mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 px-4 text-sm font-semibold text-white hover:bg-brand-600 transition"
          >
            Start AI Conversation
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </main>
  );
}

export default function CreatePage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <StudioBackdrop showDoodles />
      <Navbar />
      <Suspense
        fallback={
          <div className="relative z-10 flex-1 flex items-center justify-center p-16 text-sm text-slate-500">
            Loading creation options...
          </div>
        }
      >
        <CreateMethodInner />
      </Suspense>
      <Footer />
    </div>
  );
}
