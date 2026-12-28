"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TemplateSectionReveal({
  children,
  className = "",
  id,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <section id={id} className={className}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export function HeroFadeUp({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveCard({
  children,
  className = "",
  index = 0,
  hoverY = -5,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
  hoverY?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.055, 0.3),
        ease: EASE_OUT_EXPO,
      }}
      whileHover={{
        y: hoverY,
        scale: 1.012,
        transition: { duration: 0.22, ease: "easeOut" },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedProgressBar({
  percent,
  accentColor,
  trackClass = "bg-white/10",
  delay = 0.08,
}: {
  percent: number;
  accentColor: string;
  trackClass?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const clamped = Math.max(25, Math.min(100, percent));

  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full ${trackClass}`}>
      {reduce ? (
        <div
          className="h-full rounded-full"
          style={{ width: `${clamped}%`, backgroundColor: accentColor }}
        />
      ) : (
        <motion.div
          initial={{ width: "0%" }}
          whileInView={{ width: `${clamped}%` }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.85, delay, ease: EASE_OUT_EXPO }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${accentColor}, ${accentColor}cc)`,
            boxShadow: `0 0 10px ${accentColor}66`,
          }}
        />
      )}
    </div>
  );
}

export function DoodleFloat({
  children,
  className = "",
  duration = 6,
  yOffset = 8,
  rotate = 3,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  yOffset?: number;
  rotate?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [0, -yOffset, 0],
        rotate: [0, rotate, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
