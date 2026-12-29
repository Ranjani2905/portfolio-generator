"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

function FloatingAccent({
  children,
  className = "",
  duration = 8,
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
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Match the server render first, then drop the animation for reduced motion.
  const reduce = mounted && prefersReduced;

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
 * Shared studio backdrop: radial-masked dot-matrix grid, drifting ambient gradient orbs,
 * and subtle floating vector doodles for core workspace pages.
 */
export function StudioBackdrop({ showDoodles = true }: { showDoodles?: boolean }) {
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
        className="landing-orb-drift absolute -bottom-24 left-[20%] h-72 w-72 rounded-full bg-sky-200/35 blur-3xl"
        style={{ animationDelay: "-8s" }}
      />

      {showDoodles && (
        <>
          <FloatingAccent
            duration={8.2}
            y={10}
            rotate={-4}
            delay={0.1}
            className="absolute left-[2.5%] top-32 hidden xl:block"
          >
            <svg width="92" height="70" viewBox="0 0 92 70" fill="none">
              <rect
                x="4"
                y="4"
                width="84"
                height="62"
                rx="12"
                fill="white"
                fillOpacity="0.7"
                stroke="#6366f1"
                strokeOpacity="0.25"
                strokeWidth="1.5"
              />
              <rect x="12" y="12" width="68" height="10" rx="4" fill="#6366f1" fillOpacity="0.14" />
              <rect x="12" y="28" width="30" height="28" rx="6" fill="#8b5cf6" fillOpacity="0.12" />
              <rect x="48" y="28" width="32" height="12" rx="4" fill="#10b981" fillOpacity="0.14" />
              <rect x="48" y="44" width="22" height="12" rx="4" fill="#0ea5e9" fillOpacity="0.14" />
            </svg>
          </FloatingAccent>

          <FloatingAccent
            duration={7.4}
            y={10}
            rotate={5}
            delay={0.25}
            className="absolute right-[3%] top-32 hidden xl:block"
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
            </svg>
          </FloatingAccent>

          <FloatingAccent
            duration={9}
            y={10}
            rotate={-3}
            delay={0.35}
            className="absolute right-[4%] bottom-20 hidden xl:block"
          >
            <svg width="108" height="68" viewBox="0 0 108 68" fill="none">
              <path
                d="M10 52C30 12 78 12 98 52"
                stroke="#6366f1"
                strokeOpacity="0.32"
                strokeWidth="2"
                strokeDasharray="5 5"
                className="tpl-dash-flow"
              />
              <circle cx="10" cy="52" r="4" fill="white" stroke="#6366f1" strokeOpacity="0.55" strokeWidth="2" />
              <circle cx="54" cy="22" r="4" fill="#10b981" fillOpacity="0.55" />
              <circle cx="98" cy="52" r="4" fill="white" stroke="#8b5cf6" strokeOpacity="0.55" strokeWidth="2" />
            </svg>
          </FloatingAccent>
        </>
      )}
    </div>
  );
}
