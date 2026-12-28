"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Layout,
  QrCode,
  ScanText,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Wand2,
} from "lucide-react";
import { TEMPLATES_CATALOG, type TemplateDefinition } from "@/lib/templates-catalog";
import { DoodleFloat } from "@/components/templates/motion-helpers";
import {
  CtaFloatingDoodles,
  DarkSectionDoodles,
  HeroFloatingDoodles,
} from "./LandingDoodles";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_PREVIEW_TEMPLATES = [
  {
    id: "modern-gradient",
    label: "Modern Gradient",
    dark: false,
    accent: "#6366f1",
    bgClass: "bg-gradient-to-br from-indigo-50 via-white to-violet-50",
    fontClass: "font-sans",
    badge: "Bento SaaS",
  },
  {
    id: "developer-dark",
    label: "Developer Dark",
    dark: true,
    accent: "#22d3ee",
    bgClass: "bg-slate-950",
    fontClass: "font-mono",
    badge: "IDE Terminal",
  },
  {
    id: "editorial-style",
    label: "Editorial Style",
    dark: false,
    accent: "#dc2626",
    bgClass: "bg-[#faf8f5]",
    fontClass: "font-serif",
    badge: "Monograph",
  },
  {
    id: "glassmorphism",
    label: "Glassmorphism",
    dark: true,
    accent: "#a855f7",
    bgClass: "bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950",
    fontClass: "font-sans",
    badge: "Frosted UI",
  },
] as const;

const TEMPLATE_FILTERS = [
  { id: "All", label: "All (10)" },
  { id: "Tech", label: "Tech & Dev" },
  { id: "Design", label: "Design & Creative" },
  { id: "Corporate", label: "Corporate & Exec" },
  { id: "Student", label: "Student" },
] as const;

function matchesFilter(tpl: TemplateDefinition, filterId: string) {
  if (filterId === "All") return true;
  if (filterId === "Tech") {
    return tpl.categories.some((c) =>
      ["Tech", "Developer", "Engineering", "Product", "Startup", "Modern"].includes(c)
    );
  }
  if (filterId === "Design") {
    return tpl.categories.some((c) =>
      ["Design", "Creative", "UI/UX", "Photography", "Writing"].includes(c)
    );
  }
  if (filterId === "Corporate") {
    return tpl.categories.some((c) =>
      ["Corporate", "Consulting", "Business", "Management", "Executive"].includes(c)
    );
  }
  if (filterId === "Student") {
    return tpl.categories.some((c) =>
      ["Student", "Graduate", "Fresher"].includes(c)
    );
  }
  return true;
}

export function HeroSection() {
  const reduce = useReducedMotion();
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const activePreview = HERO_PREVIEW_TEMPLATES[activePreviewIdx];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/75 via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-24">
      <HeroFloatingDoodles />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Announcement Badge */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-200/90 bg-white/85 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Sparkles className="h-3.5 w-3.5 text-brand-600" />
            <span>AI-Powered Resume-to-Portfolio Builder</span>
            <span className="hidden sm:inline-block text-indigo-300">·</span>
            <span className="hidden sm:inline-block text-indigo-600/80">
              10 Live Templates
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
            className="mx-auto max-w-4xl text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]"
          >
            Your Resume. Your Story.{" "}
            <span className="relative inline-block">
              <span className="landing-gradient-pan bg-gradient-to-r from-brand-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent">
                Your Portfolio.
              </span>
              {/* Animated hand-drawn underline doodle */}
              <svg
                aria-hidden="true"
                viewBox="0 0 280 18"
                fill="none"
                className="pointer-events-none absolute -bottom-2 left-0 w-full h-3.5 text-brand-500/70"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M4 12C68 3 196 3 276 11"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={290}
                  initial={reduce ? { strokeDashoffset: 0 } : { strokeDashoffset: 290 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.9, delay: 0.45, ease: EASE_OUT }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
            className="mx-auto mt-7 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed"
          >
            Turn any PDF, DOCX, or scanned resume into a polished, customizable,
            and shareable online portfolio in minutes — no coding or design
            experience required.
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Link
              href="/create"
              className="group tpl-card-gleam w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 hover:-translate-y-0.5 transition-all"
            >
              Create My Portfolio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/resumes/upload"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/90 backdrop-blur-sm px-7 py-3.5 text-base font-semibold text-slate-800 shadow-sm hover:bg-white hover:border-brand-300 hover:-translate-y-0.5 transition-all"
            >
              <Upload className="h-4 w-4 text-brand-600" />
              Upload Resume
            </Link>
            <Link
              href="/p/aarav-mehta"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View Live Example
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Trust Pills */}
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-xs font-medium text-slate-600"
          >
            {[
              "PDF, DOCX & OCR Images",
              "10 Distinct Templates",
              "Fact-Safe AI Assistant",
              "Instant Public URL & QR",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center justify-center gap-1.5 rounded-full border border-slate-200/70 bg-white/75 backdrop-blur-sm py-1.5 px-3 shadow-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{item}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Interactive Resume -> Live Portfolio Transformation Showcase */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.34, ease: EASE_OUT }}
          className="relative mx-auto mt-14 max-w-5xl"
        >
          {/* Floating micro-badges */}
          <DoodleFloat
            duration={6.5}
            yOffset={7}
            rotate={-2}
            className="hidden md:flex absolute -left-5 top-10 z-20 items-center gap-2 rounded-xl border border-emerald-200/90 bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-lg shadow-slate-900/5"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="text-left">
              <div className="text-[11px] font-bold text-slate-900">
                0 Fabricated Facts
              </div>
              <div className="text-[10px] text-slate-500">
                Source-attributed JSON
              </div>
            </div>
          </DoodleFloat>

          <DoodleFloat
            duration={7.4}
            yOffset={8}
            rotate={2}
            className="hidden md:flex absolute -right-4 bottom-8 z-20 items-center gap-2 rounded-xl border border-indigo-200/90 bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-lg shadow-slate-900/5"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
              <QrCode className="h-4 w-4" />
            </span>
            <div className="text-left">
              <div className="text-[11px] font-bold text-slate-900">
                Ready to Share
              </div>
              <div className="text-[10px] text-slate-500">
                Custom URL + QR + PDF
              </div>
            </div>
          </DoodleFloat>

          {/* Main Glass Showcase Frame */}
          <div className="rounded-3xl border border-slate-200/90 bg-white/80 backdrop-blur-xl p-4 sm:p-6 shadow-2xl shadow-indigo-950/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left: Mini Resume Input with Scanning Line */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                      <FileText className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        aarav_resume.pdf
                      </div>
                      <div className="text-[10px] text-slate-500">
                        OCR &amp; Schema Parsed
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    98% Match
                  </span>
                </div>

                {/* Animated OCR Scan Preview */}
                <div className="relative my-4 rounded-xl border border-slate-200/90 bg-white p-3.5 overflow-hidden shadow-xs">
                  <div className="landing-scan-line pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-brand-500/20 to-transparent border-t-2 border-brand-500/60" />
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="h-2.5 w-24 rounded bg-slate-800" />
                      <div className="h-2 w-12 rounded bg-brand-200" />
                    </div>
                    <div className="h-2 w-36 rounded bg-slate-300" />
                    <div className="pt-1 space-y-1.5">
                      <div className="h-1.5 w-full rounded bg-slate-200" />
                      <div className="h-1.5 w-5/6 rounded bg-slate-200" />
                      <div className="h-1.5 w-4/6 rounded bg-slate-200" />
                    </div>
                  </div>
                </div>

                {/* Extracted Verified Tags */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Extracted Sections
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "6+ yrs Experience",
                      "8 Verified Skills",
                      "3 Projects",
                      "AWS Certified",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Center Bridge on Mobile / Hidden or Compact Indicator on Desktop */}
              <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-2 py-1">
                <div className="h-0.5 w-8 lg:w-0.5 lg:h-12 bg-gradient-to-r lg:bg-gradient-to-b from-slate-200 via-brand-400 to-slate-200 rounded-full" />
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-brand-600 shadow-sm">
                  <Wand2 className="h-4 w-4" />
                </div>
                <div className="h-0.5 w-8 lg:w-0.5 lg:h-12 bg-gradient-to-r lg:bg-gradient-to-b from-slate-200 via-brand-400 to-slate-200 rounded-full" />
              </div>

              {/* Right: Interactive Live Portfolio Browser Window */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col">
                {/* Browser Top Bar + Template Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="ml-1 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-medium text-slate-500">
                      portfolia.ai/p/aarav-mehta
                    </span>
                  </div>

                  {/* Interactive Template Switcher Pills */}
                  <div className="flex items-center gap-1 rounded-lg bg-slate-200/60 p-0.5">
                    {HERO_PREVIEW_TEMPLATES.map((tpl, idx) => {
                      const selected = idx === activePreviewIdx;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setActivePreviewIdx(idx)}
                          className={`relative rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                            selected
                              ? "text-slate-900"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="heroPreviewTab"
                              transition={{ type: "spring", stiffness: 380, damping: 30 }}
                              className="absolute inset-0 rounded-md bg-white shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{tpl.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Morphing Portfolio Surface */}
                <div className="relative flex-1 min-h-[235px] p-4 sm:p-5 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreview.id}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                      className={`h-full rounded-xl border p-4 sm:p-5 transition-colors ${
                        activePreview.bgClass
                      } ${activePreview.fontClass} ${
                        activePreview.dark
                          ? "border-white/10 text-white"
                          : "border-slate-200/80 text-slate-900"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
                            style={{ backgroundColor: activePreview.accent }}
                          >
                            AM
                          </div>
                          <div>
                            <div className="text-sm sm:text-base font-bold leading-tight">
                              Aarav Mehta
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 ${
                                activePreview.dark ? "text-slate-300" : "text-slate-600"
                              }`}
                            >
                              Senior Full-Stack Engineer · San Francisco
                            </div>
                          </div>
                        </div>

                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold border"
                          style={{
                            borderColor: `${activePreview.accent}55`,
                            backgroundColor: `${activePreview.accent}1a`,
                            color: activePreview.dark ? "#ffffff" : activePreview.accent,
                          }}
                        >
                          {activePreview.badge}
                        </span>
                      </div>

                      <p
                        className={`mt-3 text-xs leading-relaxed line-clamp-2 ${
                          activePreview.dark ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        Designing resilient web platforms, design systems, and
                        AI-assisted developer workflows with measurable velocity.
                      </p>

                      {/* Mini Bento Cards inside Preview */}
                      <div className="mt-4 grid grid-cols-3 gap-2.5">
                        {[
                          { label: "Northstar Cloud", sub: "42% faster p95" },
                          { label: "TraceFlow UI", sub: "1.8k+ Stars" },
                          { label: "DocuParse AI", sub: "98% Schema" },
                        ].map((card) => (
                          <div
                            key={card.label}
                            className={`rounded-lg border p-2.5 ${
                              activePreview.dark
                                ? "border-white/10 bg-white/[0.06]"
                                : "border-slate-200/70 bg-white/85 shadow-2xs"
                            }`}
                          >
                            <div
                              className="h-1.5 w-6 rounded-full mb-2"
                              style={{ backgroundColor: activePreview.accent }}
                            />
                            <div className="text-[11px] font-bold truncate">
                              {card.label}
                            </div>
                            <div
                              className={`text-[10px] truncate ${
                                activePreview.dark ? "text-slate-400" : "text-slate-500"
                              }`}
                            >
                              {card.sub}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const reduce = useReducedMotion();

  const steps = [
    {
      num: "01",
      title: "Upload or Enter Details",
      desc: "Upload a PDF, DOCX, or scanned resume image — or build through guided forms or our AI assistant.",
      icon: Upload,
      badge: "PDF · DOCX · OCR",
    },
    {
      num: "02",
      title: "OCR & AI Structuring",
      desc: "Document parsing and OCR extract text; AI structures sections into verified JSON without inventing facts.",
      icon: ScanText,
      badge: "Verified JSON",
    },
    {
      num: "03",
      title: "Review & Enhance",
      desc: "Verify uncertain fields side-by-side, run completeness & ATS checks, and polish writing with one click.",
      icon: Wand2,
      badge: "ATS & Tone Check",
    },
    {
      num: "04",
      title: "Customize & Publish",
      desc: "Switch freely across 10 distinct templates, customize fonts & colors, and share your unique public URL.",
      icon: Globe,
      badge: "Live URL & QR",
    },
  ];

  return (
    <section className="relative py-20 sm:py-24 bg-slate-50/85 border-y border-slate-200/70 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="text-center max-w-2xl mx-auto"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-3">
            Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Four Simple Steps from Resume to Published Portfolio
          </h2>
          <p className="mt-3 text-slate-600">
            Understand, Create, Customize, and Showcase — with full control over
            every word.
          </p>
        </motion.div>

        <div className="relative mt-14">
          {/* Animated dashed connector line on desktop */}
          <svg
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute top-11 left-[12%] w-[76%] h-6"
            viewBox="0 0 800 24"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 12H800"
              stroke="#6366f1"
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="tpl-dash-flow"
            />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: i * 0.08,
                    ease: EASE_OUT,
                  }}
                  whileHover={reduce ? undefined : { y: -5 }}
                  className="group tpl-card-gleam rounded-3xl bg-white p-6 border border-slate-200/90 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 hover:border-brand-300 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 border border-brand-100 text-brand-600 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-extrabold tracking-tight text-slate-300 group-hover:text-brand-400 transition-colors">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 group-hover:bg-brand-50 group-hover:text-brand-700 transition-colors">
                      {step.badge}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TemplatesShowcaseSection() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<string>("All");

  const visibleTemplates = useMemo(
    () => TEMPLATES_CATALOG.filter((tpl) => matchesFilter(tpl, filter)),
    [filter]
  );

  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-3">
              Design System
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              10 Professionally Crafted Templates
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Distinct layouts, typography, and section hierarchy — switch any
              time without re-entering a single word.
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {TEMPLATE_FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "text-slate-900"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landingTplFilter"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/templates"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 ml-1"
            >
              Explore Gallery
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {visibleTemplates.map((tpl, i) => (
            <motion.div
              key={tpl.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.35,
                delay: Math.min(i * 0.04, 0.25),
                ease: EASE_OUT,
              }}
              whileHover={reduce ? undefined : { y: -4 }}
            >
              <Link
                href={`/templates?preview=${tpl.id}`}
                className="group tpl-card-gleam h-full rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand-400 hover:shadow-lg hover:shadow-indigo-950/5 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Miniature UI Wireframe Card */}
                  <div
                    style={{
                      background: tpl.isDark
                        ? `linear-gradient(135deg, #0f172a, ${tpl.previewAccent}38)`
                        : `linear-gradient(135deg, #f8fafc, ${tpl.previewAccent}18)`,
                    }}
                    className="relative h-28 rounded-xl border border-slate-200/70 p-3 flex flex-col justify-between mb-3.5 overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          tpl.isDark ? "text-slate-400" : "text-slate-400"
                        }`}
                      >
                        #{String(TEMPLATES_CATALOG.indexOf(tpl) + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: tpl.previewAccent }}
                      />
                    </div>

                    {/* Mini Skeleton Wireframe */}
                    <div className="space-y-1.5 my-1">
                      <div
                        className="h-1.5 w-12 rounded-full"
                        style={{ backgroundColor: tpl.previewAccent, opacity: 0.85 }}
                      />
                      <div
                        className={`h-1.5 w-20 rounded-full ${
                          tpl.isDark ? "bg-white/25" : "bg-slate-900/15"
                        }`}
                      />
                      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                        <div
                          className={`h-4 rounded ${
                            tpl.isDark ? "bg-white/10" : "bg-white/80 border border-slate-200/60"
                          }`}
                        />
                        <div
                          className={`h-4 rounded ${
                            tpl.isDark ? "bg-white/10" : "bg-white/80 border border-slate-200/60"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-semibold truncate ${
                          tpl.isDark ? "text-white" : "text-slate-800"
                        }`}
                      >
                        {tpl.name}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
                  Preview <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AiFeaturesSection() {
  const reduce = useReducedMotion();

  const features = [
    {
      icon: FileText,
      iconColor: "text-brand-400",
      accentBg: "bg-brand-500/15 border-brand-400/25",
      title: "Multi-Format Parsing & OCR",
      desc: "Extracts digital PDFs, Word DOCX files, and scanned resume images with ATS compatibility scoring.",
      snippet: (
        <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/60 p-3 text-[11px] flex items-center justify-between">
          <span className="text-slate-300 font-mono">parse_confidence</span>
          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 font-semibold text-emerald-300">
            99.1% Verified
          </span>
        </div>
      ),
    },
    {
      icon: Target,
      iconColor: "text-emerald-400",
      accentBg: "bg-emerald-500/15 border-emerald-400/25",
      title: "Job Role Optimization",
      desc: "Tailor section ordering and highlight verified skills for Frontend, Backend, Full-Stack, Design, Data, or PM roles.",
      snippet: (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {["Full-Stack", "Frontend", "Design", "Product"].map((role, idx) => (
            <span
              key={role}
              className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${
                idx === 0
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              {role}
            </span>
          ))}
        </div>
      ),
    },
    {
      icon: ShieldCheck,
      iconColor: "text-amber-400",
      accentBg: "bg-amber-500/15 border-amber-400/25",
      title: "Resume Diff & Versioning",
      desc: "Re-upload an updated resume anytime to compare changes side-by-side and restore past portfolio versions.",
      snippet: (
        <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/60 p-3 text-[11px] font-mono space-y-1">
          <div className="text-emerald-300">+ Added: Senior Role (2024)</div>
          <div className="text-amber-300">~ Updated: 3 Project Metrics</div>
        </div>
      ),
    },
  ];

  return (
    <section className="relative py-20 sm:py-24 bg-slate-900 text-white overflow-hidden">
      <DarkSectionDoodles />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300 mb-3">
            Fact-Safe Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            AI That Polishes Your Story Without Fabricating Facts
          </h2>
          <p className="mt-3 text-slate-300 leading-relaxed">
            Built with strict JSON schema validation, source-text attribution,
            and human-in-the-loop approval.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.48,
                  delay: i * 0.08,
                  ease: EASE_OUT,
                }}
                whileHover={reduce ? undefined : { y: -4 }}
                className="group tpl-card-gleam rounded-3xl border border-slate-800 bg-slate-800/45 backdrop-blur-md p-6 hover:border-slate-700 hover:bg-slate-800/70 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border mb-5 transition-transform duration-300 group-hover:scale-110 ${feat.accentBg}`}
                  >
                    <Icon className={`h-5 w-5 ${feat.iconColor}`} />
                  </div>
                  <h3 className="text-lg font-bold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                {feat.snippet}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "Does Portfolia AI invent experience or skills?",
    a: "Never. Our AI strictly preserves your real companies, job titles, dates, education, and achievements. It flags uncertain fields for your review and always lets you accept, reject, or edit suggestions.",
  },
  {
    q: "What resume formats are supported?",
    a: "You can upload digital PDFs, DOCX Word documents, or scanned PNG/JPG resume images (processed via OCR). You can also skip upload and use guided forms or our conversational AI builder.",
  },
  {
    q: "Can I switch templates without losing my content?",
    a: "Yes! All 10 templates consume the exact same structured portfolio schema. Switching between Minimal Professional, Developer Dark, Editorial Style, or any other template updates only the design.",
  },
  {
    q: "Is my uploaded resume kept private?",
    a: "Yes. Original resume files are stored privately and never exposed via public portfolio APIs. You control whether email, phone, or specific sections appear publicly.",
  },
];

export function ExampleAndFaqSection() {
  const reduce = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Live Portfolio Showcase */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="lg:col-span-5"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-3">
            Live Demo
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            See a Live Published Portfolio
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Explore a published Portfolia AI site with responsive layout, QR
            sharing, PDF export, and an embedded visitor AI assistant.
          </p>

          <div className="group tpl-card-gleam mt-6 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-6 shadow-sm hover:shadow-lg hover:border-brand-300 transition-all">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white font-bold shadow-sm">
                  AM
                </span>
                <div>
                  <div className="font-bold text-slate-900">Aarav Mehta</div>
                  <div className="text-xs text-slate-500">
                    Senior Full-Stack Engineer · Modern Gradient
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              Includes categorized skills, verified work history, 3 featured
              projects, and a grounded public Q&amp;A chatbot.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {["TypeScript", "Next.js", "PostgreSQL", "Visitor AI Chat"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
                  >
                    {chip}
                  </span>
                )
              )}
            </div>

            <Link
              href="/p/aarav-mehta"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-brand-600/20 hover:bg-brand-700 transition-colors"
            >
              <Layout className="h-3.5 w-3.5" />
              Open /p/aarav-mehta
              <ExternalLink className="h-3 w-3 opacity-75" />
            </Link>
          </div>
        </motion.div>

        {/* Interactive FAQ Accordion */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
          className="lg:col-span-7"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-3">
            FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-6">
            Frequently Asked Questions
          </h2>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? "border-brand-200 bg-indigo-50/30 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="font-semibold text-slate-900 text-sm sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-brand-600" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm text-slate-600 leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  const reduce = useReducedMotion();

  return (
    <section className="relative py-20 bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-700 text-white overflow-hidden">
      <CtaFloatingDoodles />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: EASE_OUT }}
        className="relative z-10 mx-auto max-w-4xl px-4 text-center"
      >
        <DoodleFloat duration={6} yOffset={6} rotate={3} className="inline-block mb-5">
          <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md shadow-lg">
            <Layers className="h-7 w-7 text-white" />
          </div>
        </DoodleFloat>

        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Ready to Turn Your Resume Into a Portfolio?
        </h2>
        <p className="mt-3 text-indigo-100 max-w-xl mx-auto leading-relaxed">
          Create your free account, upload your resume or start with a guided
          form, and publish in minutes.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/signup"
            className="group tpl-card-gleam inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lg hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
          >
            Get Started Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/templates"
            className="rounded-xl border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/20 hover:-translate-y-0.5 transition-all"
          >
            Browse 10 Templates
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
