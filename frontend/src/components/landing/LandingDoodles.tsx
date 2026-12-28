"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Reusable gentle floating wrapper for background vector doodles.
 */
function FloatingItem({
  children,
  className = "",
  duration = 7,
  y = 10,
  x = 0,
  rotate = 4,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  y?: number;
  x?: number;
  rotate?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: [0, -y, 0],
        x: x ? [0, x, 0] : 0,
        rotate: [0, rotate, 0],
      }}
      transition={{
        opacity: { duration: 0.8, delay },
        scale: { duration: 0.8, delay },
        y: { duration, repeat: Infinity, ease: "easeInOut", delay },
        x: x ? { duration: duration * 1.25, repeat: Infinity, ease: "easeInOut", delay } : undefined,
        rotate: { duration: duration * 1.15, repeat: Infinity, ease: "easeInOut", delay },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Hero ambient grid, soft glowing orbs, and floating portfolio/AI doodle elements.
 */
export function HeroFloatingDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle blueprint dot grid masked towards edges */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(99, 102, 241, 0.22) 1.25px, transparent 1.25px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)",
        }}
      />

      {/* Ambient gradient orbs */}
      <div className="landing-orb-drift absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl" />
      <div
        className="landing-orb-drift absolute top-16 -right-20 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl"
        style={{ animationDelay: "-4s" }}
      />
      <div
        className="landing-orb-drift absolute bottom-8 -left-24 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl"
        style={{ animationDelay: "-8s" }}
      />

      {/* 1. Top-left: Mini Resume Wireframe Doodle */}
      <FloatingItem
        duration={8}
        y={12}
        rotate={-5}
        delay={0.1}
        className="absolute left-[4%] top-20 hidden lg:block"
      >
        <svg width="92" height="104" viewBox="0 0 92 104" fill="none">
          <rect
            x="6"
            y="6"
            width="80"
            height="92"
            rx="14"
            fill="white"
            fillOpacity="0.7"
            stroke="#6366f1"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <circle cx="26" cy="28" r="8" stroke="#6366f1" strokeOpacity="0.45" strokeWidth="1.6" />
          <path
            d="M42 24H72M42 32H64M20 50H72M20 62H66M20 74H52"
            stroke="#6366f1"
            strokeOpacity="0.32"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="72" cy="76" r="6" fill="#10b981" fillOpacity="0.22" stroke="#10b981" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M69.5 76L71.3 77.8L74.8 74.2" stroke="#10b981" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </FloatingItem>

      {/* 2. Top-right: Code Brackets & Cursor Doodle */}
      <FloatingItem
        duration={7.2}
        y={10}
        rotate={6}
        delay={0.25}
        className="absolute right-[5%] top-24 hidden lg:block"
      >
        <svg width="108" height="82" viewBox="0 0 108 82" fill="none">
          <rect
            x="4"
            y="8"
            width="100"
            height="66"
            rx="16"
            fill="white"
            fillOpacity="0.65"
            stroke="#8b5cf6"
            strokeOpacity="0.26"
            strokeWidth="1.5"
          />
          <path
            d="M36 28L22 41L36 54M72 28L86 41L72 54M60 25L48 57"
            stroke="#6366f1"
            strokeOpacity="0.48"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </FloatingItem>

      {/* 3. Mid-left: Bezier Design Curve Doodle */}
      <FloatingItem
        duration={9.2}
        y={14}
        x={6}
        rotate={4}
        delay={0.4}
        className="absolute left-[6%] top-[46%] hidden xl:block"
      >
        <svg width="112" height="74" viewBox="0 0 112 74" fill="none">
          <path
            d="M12 58C28 14 84 14 100 58"
            stroke="#8b5cf6"
            strokeOpacity="0.4"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <line x1="20" y1="16" x2="92" y2="16" stroke="#6366f1" strokeOpacity="0.24" strokeWidth="1.2" />
          <circle cx="12" cy="58" r="4.5" fill="white" stroke="#6366f1" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="56" cy="16" r="4.5" fill="#f59e0b" fillOpacity="0.55" />
          <circle cx="100" cy="58" r="4.5" fill="white" stroke="#8b5cf6" strokeOpacity="0.6" strokeWidth="2" />
        </svg>
      </FloatingItem>

      {/* 4. Mid-right: Starburst Sparkle & Orbit Ring */}
      <FloatingItem
        duration={6.8}
        y={11}
        rotate={-7}
        delay={0.35}
        className="absolute right-[6%] top-[44%] hidden xl:block"
      >
        <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
          <circle
            cx="48"
            cy="48"
            r="34"
            stroke="#6366f1"
            strokeOpacity="0.2"
            strokeWidth="1.4"
            strokeDasharray="4 6"
          />
          <path
            d="M48 26L52.2 43.8L70 48L52.2 52.2L48 70L43.8 52.2L26 48L43.8 43.8Z"
            fill="#6366f1"
            fillOpacity="0.16"
            stroke="#6366f1"
            strokeOpacity="0.42"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="77" cy="27" r="3" fill="#ec4899" fillOpacity="0.45" />
          <circle cx="21" cy="70" r="2.5" fill="#06b6d4" fillOpacity="0.5" />
        </svg>
      </FloatingItem>

      {/* 5. Small floating squiggle (top center-left) */}
      <FloatingItem
        duration={6.4}
        y={7}
        rotate={-6}
        delay={0.2}
        className="absolute left-[18%] top-14 hidden md:block"
      >
        <svg width="56" height="22" viewBox="0 0 56 22" fill="none">
          <path
            d="M4 14C10 4 16 4 22 14C28 24 34 24 40 14C46 4 50 6 52 10"
            stroke="#0ea5e9"
            strokeOpacity="0.42"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </FloatingItem>

      {/* 6. Small floating plus + diamond cluster (top center-right) */}
      <FloatingItem
        duration={7.6}
        y={8}
        rotate={8}
        delay={0.5}
        className="absolute right-[19%] top-16 hidden md:block"
      >
        <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
          <path
            d="M15 7V19M9 13H21"
            stroke="#f59e0b"
            strokeOpacity="0.5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="28"
            y="24"
            width="10"
            height="10"
            rx="2"
            transform="rotate(45 33 29)"
            stroke="#6366f1"
            strokeOpacity="0.4"
            strokeWidth="1.6"
          />
        </svg>
      </FloatingItem>

      {/* 7. Bottom-left: Mini Layout Frame Doodle */}
      <FloatingItem
        duration={8.8}
        y={9}
        rotate={-3}
        delay={0.3}
        className="absolute left-[3%] bottom-16 hidden lg:block"
      >
        <svg width="96" height="68" viewBox="0 0 96 68" fill="none">
          <rect
            x="4"
            y="4"
            width="88"
            height="60"
            rx="12"
            fill="white"
            fillOpacity="0.65"
            stroke="#6366f1"
            strokeOpacity="0.24"
            strokeWidth="1.5"
          />
          <rect x="12" y="12" width="72" height="10" rx="4" fill="#6366f1" fillOpacity="0.14" />
          <rect x="12" y="28" width="32" height="26" rx="6" fill="#8b5cf6" fillOpacity="0.12" />
          <rect x="50" y="28" width="34" height="11" rx="4" fill="#0ea5e9" fillOpacity="0.14" />
          <rect x="50" y="43" width="24" height="11" rx="4" fill="#10b981" fillOpacity="0.14" />
        </svg>
      </FloatingItem>

      {/* 8. Bottom-right: Dotted Arc + Node Doodle */}
      <FloatingItem
        duration={7.8}
        y={10}
        rotate={5}
        delay={0.45}
        className="absolute right-[4%] bottom-20 hidden lg:block"
      >
        <svg width="110" height="72" viewBox="0 0 110 72" fill="none">
          <path
            d="M8 54Q55 6 102 36"
            stroke="#10b981"
            strokeOpacity="0.38"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <circle cx="8" cy="54" r="4" fill="#10b981" fillOpacity="0.5" />
          <circle cx="57" cy="23" r="4.5" fill="#6366f1" fillOpacity="0.45" />
          <circle cx="102" cy="36" r="4" fill="#f59e0b" fillOpacity="0.55" />
        </svg>
      </FloatingItem>
    </div>
  );
}

/**
 * Dark AI section ambient grid, radial glows, and subtle floating vector doodles.
 */
export function DarkSectionDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #818cf8 1px, transparent 1px), linear-gradient(to bottom, #818cf8 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div className="landing-orb-drift absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
      <div
        className="landing-orb-drift absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
        style={{ animationDelay: "-5s" }}
      />

      <FloatingItem
        duration={8.2}
        y={9}
        rotate={5}
        className="absolute right-10 top-12 hidden md:block"
      >
        <svg width="104" height="84" viewBox="0 0 104 84" fill="none">
          <circle cx="20" cy="24" r="4" fill="#818cf8" fillOpacity="0.6" />
          <circle cx="60" cy="14" r="3.5" fill="#34d399" fillOpacity="0.6" />
          <circle cx="86" cy="52" r="4.5" fill="#fbbf24" fillOpacity="0.55" />
          <circle cx="34" cy="66" r="3" fill="#818cf8" fillOpacity="0.45" />
          <path
            d="M20 24L60 14L86 52L34 66Z"
            stroke="#818cf8"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="tpl-dash-flow"
          />
        </svg>
      </FloatingItem>

      <FloatingItem
        duration={9.4}
        y={8}
        rotate={-4}
        delay={0.3}
        className="absolute left-8 bottom-10 hidden lg:block"
      >
        <svg width="78" height="78" viewBox="0 0 78 78" fill="none">
          <path
            d="M39 10L43 35L68 39L43 43L39 68L35 43L10 39L35 35Z"
            stroke="#818cf8"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            fill="#818cf8"
            fillOpacity="0.08"
          />
        </svg>
      </FloatingItem>
    </div>
  );
}

/**
 * Final CTA floating doodles (sparkles, orbital rings, and launch trajectory).
 */
export function CtaFloatingDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="landing-orb-drift absolute -top-20 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div
        className="landing-orb-drift absolute -bottom-24 -right-12 h-72 w-72 rounded-full bg-violet-400/25 blur-3xl"
        style={{ animationDelay: "-4s" }}
      />

      <FloatingItem
        duration={7.5}
        y={10}
        rotate={-6}
        className="absolute left-10 top-10 hidden md:block"
      >
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
          <circle
            cx="44"
            cy="44"
            r="32"
            stroke="white"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <path
            d="M44 24L47 41L64 44L47 47L44 64L41 47L24 44L41 41Z"
            fill="white"
            fillOpacity="0.22"
          />
        </svg>
      </FloatingItem>

      <FloatingItem
        duration={8.4}
        y={9}
        rotate={5}
        delay={0.2}
        className="absolute right-12 bottom-10 hidden md:block"
      >
        <svg width="110" height="72" viewBox="0 0 110 72" fill="none">
          <path
            d="M12 56C34 48 56 26 88 16"
            stroke="white"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <path
            d="M78 10L98 14L84 30L83 19Z"
            fill="white"
            fillOpacity="0.32"
          />
        </svg>
      </FloatingItem>
    </div>
  );
}
