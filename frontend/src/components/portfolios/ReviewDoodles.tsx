"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

function FloatingItem({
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

/**
 * Ambient dot-matrix grid, soft gradient orbs, and review/polish SVG doodles
 * for the /portfolios/[id]/review workspace backdrop.
 */
export function ReviewFloatingDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
    >
      {/* Radial-masked blueprint dot grid */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(99, 102, 241, 0.2) 1.2px, transparent 1.2px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 30%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 30%, black 35%, transparent 100%)",
        }}
      />

      {/* Ambient gradient orbs */}
      <div className="landing-orb-drift absolute -top-24 left-[10%] h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl" />
      <div
        className="landing-orb-drift absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl"
        style={{ animationDelay: "-4s" }}
      />
      <div
        className="landing-orb-drift absolute -bottom-24 left-[22%] h-72 w-72 rounded-full bg-emerald-200/25 blur-3xl"
        style={{ animationDelay: "-8s" }}
      />

      {/* Top-left: Verified Checklist Card Doodle */}
      <FloatingItem
        duration={8.2}
        y={10}
        rotate={-4}
        delay={0.1}
        className="absolute left-[2.5%] top-36 hidden xl:block"
      >
        <svg width="94" height="106" viewBox="0 0 94 106" fill="none">
          <rect
            x="6"
            y="6"
            width="82"
            height="94"
            rx="14"
            fill="white"
            fillOpacity="0.72"
            stroke="#6366f1"
            strokeOpacity="0.25"
            strokeWidth="1.6"
          />
          <circle cx="24" cy="28" r="6" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeOpacity="0.65" strokeWidth="1.4" />
          <path d="M21.5 28L23.2 29.7L26.5 26.3" stroke="#10b981" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 28H72" stroke="#6366f1" strokeOpacity="0.32" strokeWidth="2.2" strokeLinecap="round" />

          <circle cx="24" cy="50" r="6" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeOpacity="0.65" strokeWidth="1.4" />
          <path d="M21.5 50L23.2 51.7L26.5 48.3" stroke="#10b981" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 50H66" stroke="#6366f1" strokeOpacity="0.28" strokeWidth="2.2" strokeLinecap="round" />

          <circle cx="24" cy="72" r="6" fill="#6366f1" fillOpacity="0.14" stroke="#6366f1" strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M36 72H58" stroke="#6366f1" strokeOpacity="0.24" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </FloatingItem>

      {/* Top-right: AI Sparkle & Polish Wand Doodle */}
      <FloatingItem
        duration={7.4}
        y={10}
        rotate={5}
        delay={0.25}
        className="absolute right-[2.5%] top-36 hidden xl:block"
      >
        <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
          <circle
            cx="48"
            cy="48"
            r="34"
            stroke="#8b5cf6"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M48 25L52 44L71 48L52 52L48 71L44 52L25 48L44 44Z"
            fill="#6366f1"
            fillOpacity="0.16"
            stroke="#6366f1"
            strokeOpacity="0.44"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="75" cy="27" r="3" fill="#f59e0b" fillOpacity="0.55" />
        </svg>
      </FloatingItem>

      {/* Bottom-left: Dashed Curve Connector */}
      <FloatingItem
        duration={9}
        y={11}
        rotate={3}
        delay={0.35}
        className="absolute left-[3%] bottom-24 hidden xl:block"
      >
        <svg width="108" height="68" viewBox="0 0 108 68" fill="none">
          <path
            d="M10 52C30 12 78 12 98 52"
            stroke="#6366f1"
            strokeOpacity="0.34"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <circle cx="10" cy="52" r="4" fill="white" stroke="#6366f1" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="54" cy="22" r="4" fill="#10b981" fillOpacity="0.55" />
          <circle cx="98" cy="52" r="4" fill="white" stroke="#8b5cf6" strokeOpacity="0.55" strokeWidth="2" />
        </svg>
      </FloatingItem>

      {/* Bottom-right: Mini Layout Preview Doodle */}
      <FloatingItem
        duration={8.4}
        y={9}
        rotate={-5}
        delay={0.4}
        className="absolute right-[3%] bottom-20 hidden xl:block"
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
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <rect x="12" y="12" width="72" height="10" rx="4" fill="#6366f1" fillOpacity="0.14" />
          <rect x="12" y="28" width="32" height="26" rx="6" fill="#8b5cf6" fillOpacity="0.12" />
          <rect x="50" y="28" width="34" height="11" rx="4" fill="#10b981" fillOpacity="0.14" />
          <rect x="50" y="43" width="24" height="11" rx="4" fill="#0ea5e9" fillOpacity="0.14" />
        </svg>
      </FloatingItem>
    </div>
  );
}
