"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function FloatingAuthDoodle({
  children,
  className = "",
  duration = 7.5,
  y = 10,
  rotate = 4,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  y?: number;
  rotate?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: [0, -y, 0],
        rotate: [0, rotate, 0],
      }}
      transition={{
        opacity: { duration: 0.7, delay },
        scale: { duration: 0.7, delay },
        y: { duration, repeat: Infinity, ease: "easeInOut", delay },
        rotate: { duration: duration * 1.15, repeat: Infinity, ease: "easeInOut", delay },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AuthBackdropDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
    >
      {/* Blueprint dot-matrix grid */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(99, 102, 241, 0.2) 1.2px, transparent 1.2px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 38%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 38%, black 35%, transparent 100%)",
        }}
      />

      {/* Ambient gradient orbs */}
      <div className="landing-orb-drift absolute -top-24 left-[12%] h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl" />
      <div
        className="landing-orb-drift absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl"
        style={{ animationDelay: "-4s" }}
      />
      <div
        className="landing-orb-drift absolute -bottom-24 left-[18%] h-72 w-72 rounded-full bg-sky-200/35 blur-3xl"
        style={{ animationDelay: "-8s" }}
      />

      {/* Floating Resume Wireframe Doodle */}
      <FloatingAuthDoodle
        duration={8.2}
        y={10}
        rotate={-5}
        delay={0.1}
        className="absolute left-[4%] top-28 hidden lg:block"
      >
        <svg width="88" height="100" viewBox="0 0 88 100" fill="none">
          <rect
            x="6"
            y="6"
            width="76"
            height="88"
            rx="14"
            fill="white"
            fillOpacity="0.72"
            stroke="#6366f1"
            strokeOpacity="0.26"
            strokeWidth="1.6"
          />
          <circle cx="24" cy="26" r="7" stroke="#6366f1" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M38 23H68M38 30H58M18 46H68M18 58H62M18 70H48"
            stroke="#6366f1"
            strokeOpacity="0.3"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </FloatingAuthDoodle>

      {/* Floating Sparkle Orbit Doodle */}
      <FloatingAuthDoodle
        duration={7.4}
        y={9}
        rotate={5}
        delay={0.25}
        className="absolute right-[4%] top-28 hidden lg:block"
      >
        <svg width="90" height="90" viewBox="0 0 90 90" fill="none">
          <circle
            cx="45"
            cy="45"
            r="32"
            stroke="#8b5cf6"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M45 24L49 41L66 45L49 49L45 66L41 49L24 45L41 41Z"
            fill="#6366f1"
            fillOpacity="0.16"
            stroke="#6366f1"
            strokeOpacity="0.42"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </FloatingAuthDoodle>

      {/* Bottom-right Dashed Curve */}
      <FloatingAuthDoodle
        duration={8.8}
        y={10}
        rotate={-4}
        delay={0.35}
        className="absolute right-[5%] bottom-20 hidden xl:block"
      >
        <svg width="106" height="68" viewBox="0 0 106 68" fill="none">
          <path
            d="M8 52C28 12 78 12 98 52"
            stroke="#6366f1"
            strokeOpacity="0.32"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <circle cx="8" cy="52" r="4" fill="white" stroke="#6366f1" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="53" cy="22" r="4" fill="#10b981" fillOpacity="0.55" />
          <circle cx="98" cy="52" r="4" fill="white" stroke="#8b5cf6" strokeOpacity="0.55" strokeWidth="2" />
        </svg>
      </FloatingAuthDoodle>
    </div>
  );
}

/**
 * Reusable password field with leading lock icon and accessible Eye / EyeOff visibility toggle.
 */
export function PasswordField({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
  required = true,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: string;
  minLength?: number;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
      />
      <input
        id={id}
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300/90 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

/**
 * Split-card studio wrapper shared across Login and Signup pages.
 */
export function AuthShell({
  sideBadge,
  sideTitle,
  sideSubtitle,
  children,
}: {
  sideBadge: string;
  sideTitle: string;
  sideSubtitle: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-indigo-50/55 via-slate-50 to-white">
      <AuthBackdropDoodles />
      <Navbar />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-14 sm:px-6">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-xl shadow-2xl shadow-indigo-950/10 overflow-hidden"
        >
          {/* Left Brand & Highlights Panel */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #818cf8 1px, transparent 1px), linear-gradient(to bottom, #818cf8 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            <div className="relative z-10 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-brand-400" />
                {sideBadge}
              </span>

              <h2 className="text-2xl font-extrabold leading-snug tracking-tight">
                {sideTitle}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {sideSubtitle}
              </p>

              <ul className="space-y-3 pt-2 text-xs text-slate-200">
                {[
                  "PDF, DOCX & OCR extraction with zero fabricated facts",
                  "10 switchable portfolio templates & live editor",
                  "Private resume storage & instant public URL + QR",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mini Portfolio Snapshot Footer Card */}
            <div className="relative z-10 mt-8 rounded-2xl border border-white/10 bg-white/[0.06] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-200">
                  <FileText className="h-3.5 w-3.5 text-brand-400" />
                  Fact-Safe AI Workspace
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> Private
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Every field extracted from your resume stays editable and under
                your approval before publishing.
              </p>
            </div>
          </div>

          {/* Right Form Area */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            {children}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
