"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

function FloatingDoodle({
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
 * Ambient dot-grid, gradient orbs, and resume/OCR-themed floating SVG doodles
 * for the /resumes/upload page backdrop.
 */
export function UploadFloatingDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
    >
      {/* Radial-masked blueprint dot grid */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(rgba(99, 102, 241, 0.2) 1.2px, transparent 1.2px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 35%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 35%, black 35%, transparent 100%)",
        }}
      />

      {/* Ambient gradient orbs */}
      <div className="landing-orb-drift absolute -top-24 left-[12%] h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl" />
      <div
        className="landing-orb-drift absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl"
        style={{ animationDelay: "-4s" }}
      />
      <div
        className="landing-orb-drift absolute -bottom-24 left-[20%] h-72 w-72 rounded-full bg-sky-200/35 blur-3xl"
        style={{ animationDelay: "-8s" }}
      />

      {/* Top-left: Floating Resume Document with Scan Line Doodle */}
      <FloatingDoodle
        duration={8.2}
        y={11}
        rotate={-5}
        delay={0.1}
        className="absolute left-[3%] top-28 hidden lg:block"
      >
        <svg width="96" height="114" viewBox="0 0 96 114" fill="none">
          <rect
            x="6"
            y="6"
            width="84"
            height="102"
            rx="14"
            fill="white"
            fillOpacity="0.72"
            stroke="#6366f1"
            strokeOpacity="0.28"
            strokeWidth="1.6"
          />
          <rect
            x="18"
            y="22"
            width="24"
            height="10"
            rx="4"
            fill="#6366f1"
            fillOpacity="0.18"
          />
          <path
            d="M18 44H78M18 56H70M18 68H62M18 80H48"
            stroke="#6366f1"
            strokeOpacity="0.3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* OCR Scan Beam */}
          <line
            x1="10"
            y1="50"
            x2="86"
            y2="50"
            stroke="#0ea5e9"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <circle
            cx="72"
            cy="84"
            r="8"
            fill="#10b981"
            fillOpacity="0.18"
            stroke="#10b981"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <path
            d="M68.5 84L71 86.5L75.5 81.5"
            stroke="#10b981"
            strokeOpacity="0.8"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </FloatingDoodle>

      {/* Top-right: Structured JSON Output Doodle */}
      <FloatingDoodle
        duration={7.6}
        y={10}
        rotate={5}
        delay={0.25}
        className="absolute right-[4%] top-32 hidden lg:block"
      >
        <svg width="110" height="84" viewBox="0 0 110 84" fill="none">
          <rect
            x="4"
            y="6"
            width="102"
            height="72"
            rx="16"
            fill="white"
            fillOpacity="0.7"
            stroke="#8b5cf6"
            strokeOpacity="0.26"
            strokeWidth="1.6"
          />
          <path
            d="M34 26C28 26 27 30 27 34V37C27 40 24 42 22 42C24 42 27 44 27 47V50C27 54 28 58 34 58"
            stroke="#6366f1"
            strokeOpacity="0.5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M76 26C82 26 83 30 83 34V37C83 40 86 42 88 42C86 42 83 44 83 47V50C83 54 82 58 76 58"
            stroke="#6366f1"
            strokeOpacity="0.5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="44" cy="42" r="3" fill="#10b981" fillOpacity="0.55" />
          <circle cx="55" cy="42" r="3" fill="#6366f1" fillOpacity="0.55" />
          <circle cx="66" cy="42" r="3" fill="#f59e0b" fillOpacity="0.55" />
        </svg>
      </FloatingDoodle>

      {/* Mid-left: Dashed Flow Arc */}
      <FloatingDoodle
        duration={9}
        y={12}
        rotate={3}
        delay={0.35}
        className="absolute left-[5%] bottom-24 hidden xl:block"
      >
        <svg width="112" height="72" viewBox="0 0 112 72" fill="none">
          <path
            d="M10 54C30 14 82 14 102 54"
            stroke="#6366f1"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="tpl-dash-flow"
          />
          <circle cx="10" cy="54" r="4.5" fill="white" stroke="#6366f1" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="56" cy="24" r="4.5" fill="#f59e0b" fillOpacity="0.55" />
          <circle cx="102" cy="54" r="4.5" fill="white" stroke="#10b981" strokeOpacity="0.65" strokeWidth="2" />
        </svg>
      </FloatingDoodle>

      {/* Bottom-right: Sparkle Orbit Ring */}
      <FloatingDoodle
        duration={7.2}
        y={9}
        rotate={-6}
        delay={0.4}
        className="absolute right-[5%] bottom-20 hidden xl:block"
      >
        <svg width="92" height="92" viewBox="0 0 92 92" fill="none">
          <circle
            cx="46"
            cy="46"
            r="32"
            stroke="#8b5cf6"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M46 25L50 42L67 46L50 50L46 67L42 50L25 46L42 42Z"
            fill="#6366f1"
            fillOpacity="0.16"
            stroke="#6366f1"
            strokeOpacity="0.42"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="75" cy="26" r="3" fill="#0ea5e9" fillOpacity="0.5" />
        </svg>
      </FloatingDoodle>

      {/* Small floating accent squiggle & plus */}
      <FloatingDoodle
        duration={6.6}
        y={7}
        rotate={-8}
        delay={0.2}
        className="absolute left-[18%] top-20 hidden md:block"
      >
        <svg width="48" height="20" viewBox="0 0 48 20" fill="none">
          <path
            d="M4 12C9 4 15 4 20 12C25 20 31 20 36 12C41 4 44 6 45 9"
            stroke="#0ea5e9"
            strokeOpacity="0.38"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </FloatingDoodle>

      <FloatingDoodle
        duration={8}
        y={8}
        rotate={7}
        delay={0.45}
        className="absolute right-[20%] top-20 hidden md:block"
      >
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
          <path
            d="M13 6V18M7 12H19"
            stroke="#f59e0b"
            strokeOpacity="0.48"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="25"
            y="22"
            width="9"
            height="9"
            rx="2"
            transform="rotate(45 29.5 26.5)"
            stroke="#6366f1"
            strokeOpacity="0.38"
            strokeWidth="1.5"
          />
        </svg>
      </FloatingDoodle>
    </div>
  );
}
