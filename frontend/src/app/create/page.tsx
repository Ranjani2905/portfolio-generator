"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Upload,
  FormInput,
  MessageSquare,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch } from "@/lib/api";

function CreateMethodInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "minimal-professional";
  const [creatingManual, setCreatingManual] = useState(false);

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
    <main className="mx-auto max-w-5xl w-full px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <Sparkles className="h-3.5 w-3.5" />
          Step 1 of 4
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          How Would You Like to Create Your Portfolio?
        </h1>
        <p className="mt-3 text-slate-600">
          Start with an existing resume for fastest results, fill in guided
          forms manually, or answer conversational prompts with our AI assistant.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Option 1: Upload Existing Resume (Primary) */}
        <div className="relative rounded-3xl bg-white p-7 border-2 border-brand-500 shadow-lg flex flex-col justify-between">
          <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            Recommended
          </span>
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 mb-5">
              <Upload className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              1. Upload Existing Resume
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Upload a PDF, DOCX, or scanned PNG/JPG resume. OCR (Tesseract.js),
              PDF.js, Mammoth, and local NLP auto-fill your experience, skills,
              education, and projects.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Digital PDF &amp; DOCX parsing
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Built-in OCR for scanned images
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ATS check &amp; side-by-side review
              </li>
            </ul>
          </div>
          <Link
            href={`/resumes/upload?template=${encodeURIComponent(templateId)}`}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Upload Resume <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Option 2: Guided Forms */}
        <div className="rounded-3xl bg-white p-7 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 mb-5">
              <FormInput className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              2. Guided Manual Forms
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Enter your details section by section through clean guided forms
              — ideal if you prefer building from scratch.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Skip optional sections anytime
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Add multiple roles &amp; projects
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                AI writing polish next to fields
              </li>
            </ul>
          </div>
          <button
            onClick={startManualPortfolio}
            disabled={creatingManual}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {creatingManual ? "Creating Draft..." : "Fill Guided Forms"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Option 3: AI-Assisted Flow */}
        <div className="rounded-3xl bg-white p-7 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 mb-5">
              <MessageSquare className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              3. AI-Assisted Flow
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Answer a short set of conversational questions about your role,
              skills, and projects to assemble your portfolio draft.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Step-by-step Q&amp;A prompts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Auto-categorizes your skills
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Fully editable before publishing
              </li>
            </ul>
          </div>
          <Link
            href={`/create/ai-assistant?template=${encodeURIComponent(templateId)}`}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Start AI Conversation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CreatePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
        <CreateMethodInner />
      </Suspense>
    </div>
  );
}
