"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Atom,
  Award,
  BarChart3,
  BookOpen,
  Boxes,
  Braces,
  Brain,
  Briefcase,
  Building2,
  ChevronDown,
  Cloud,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Figma,
  FileCode2,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
} from "lucide-react";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  SkillItem,
} from "@/lib/portfolio-schema";
import { AnimatedProgressBar, DoodleFloat, InteractiveCard } from "./motion-helpers";
import { EducationSubjectsList } from "./OptionalPortfolioSections";

export type TemplateVisualVariant =
  | "minimal"
  | "developer"
  | "creative"
  | "executive"
  | "student"
  | "gradient"
  | "showcase"
  | "timeline"
  | "glass"
  | "editorial";

export function SkillGlyph({
  name,
  className = "h-5 w-5",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const lower = name.toLowerCase();
  if (lower.includes("react") || lower.includes("next")) {
    return <Atom className={className} style={style} />;
  }
  if (lower.includes("figma")) {
    return <Figma className={className} style={style} />;
  }
  if (
    lower.includes("ui") ||
    lower.includes("ux") ||
    lower.includes("design") ||
    lower.includes("css") ||
    lower.includes("tailwind")
  ) {
    return <Palette className={className} style={style} />;
  }
  if (lower.includes("html") || lower.includes("markup")) {
    return <FileCode2 className={className} style={style} />;
  }
  if (lower.includes("typescript") || lower.includes("javascript") || lower === "ts" || lower === "js") {
    return <Braces className={className} style={style} />;
  }
  if (
    lower.includes("sql") ||
    lower.includes("postgres") ||
    lower.includes("mongo") ||
    lower.includes("redis") ||
    lower.includes("prisma")
  ) {
    return <Database className={className} style={style} />;
  }
  if (
    lower.includes("ai") ||
    lower.includes("ml") ||
    lower.includes("machine") ||
    lower.includes("tensor") ||
    lower.includes("pytorch") ||
    lower.includes("llm") ||
    lower.includes("nlp")
  ) {
    return <Brain className={className} style={style} />;
  }
  if (lower.includes("data") || lower.includes("analytics") || lower.includes("tableau") || lower.includes("bi")) {
    return <BarChart3 className={className} style={style} />;
  }
  if (lower.includes("python") || lower.includes("node") || lower.includes("go") || lower.includes("java") || lower.includes("rust")) {
    return <Server className={className} style={style} />;
  }
  if (lower.includes("docker") || lower.includes("kubernetes") || lower.includes("k8s")) {
    return <Boxes className={className} style={style} />;
  }
  if (lower.includes("aws") || lower.includes("gcp") || lower.includes("azure") || lower.includes("cloud")) {
    return <Cloud className={className} style={style} />;
  }
  if (lower.includes("git") || lower.includes("ci") || lower.includes("devops")) {
    return <GitBranch className={className} style={style} />;
  }
  if (lower.includes("bash") || lower.includes("shell") || lower.includes("cli") || lower.includes("linux")) {
    return <Terminal className={className} style={style} />;
  }
  if (lower.includes("security") || lower.includes("auth") || lower.includes("oauth")) {
    return <Lock className={className} style={style} />;
  }
  if (lower.includes("graphql") || lower.includes("api") || lower.includes("rest") || lower.includes("workflow")) {
    return <Workflow className={className} style={style} />;
  }
  if (lower.includes("architecture") || lower.includes("system")) {
    return <Cpu className={className} style={style} />;
  }
  if (lower.includes("product") || lower.includes("strategy")) {
    return <Layers className={className} style={style} />;
  }
  if (lower.includes("web") || lower.includes("seo")) {
    return <Globe className={className} style={style} />;
  }
  if (lower.includes("test") || lower.includes("vitest") || lower.includes("jest")) {
    return <Wrench className={className} style={style} />;
  }
  return <Code2 className={className} style={style} />;
}

function getSkillLevelPercent(level?: SkillItem["level"], index = 0): number {
  switch (level) {
    case "Expert":
      return 95;
    case "Advanced":
      return 84;
    case "Intermediate":
      return 70;
    case "Beginner":
      return 52;
    default:
      return 76 + ((index * 7) % 18);
  }
}

export function SkillTileShowcase({
  groupedSkills,
  accentColor,
  isDark,
  variant = "minimal",
}: {
  groupedSkills: [string, SkillItem[]][];
  accentColor: string;
  isDark: boolean;
  variant?: TemplateVisualVariant;
}) {
  const isGlass = variant === "glass";
  const isEditorial = variant === "editorial" || variant === "executive";

  const tileCls = isGlass
    ? isDark
      ? "bg-white/[0.07] border-white/15 hover:bg-white/[0.13] hover:border-white/35 backdrop-blur-xl shadow-lg shadow-black/20"
      : "bg-white/70 border-white/80 hover:bg-white/95 hover:border-slate-300 backdrop-blur-xl shadow-sm"
    : isDark
      ? "bg-[#141428]/90 border-white/10 hover:border-white/25 hover:bg-[#1a1a36] shadow-lg shadow-black/25"
      : isEditorial
        ? "bg-white/90 border-stone-200 hover:border-stone-400 shadow-sm"
        : "bg-white border-slate-200/90 hover:border-slate-300 shadow-sm hover:shadow-md";

  const iconBoxCls = isDark
    ? "bg-white/[0.07] border border-white/10"
    : isEditorial
      ? "bg-stone-100 border border-stone-200/80"
      : "bg-slate-50 border border-slate-200/80";

  const titleCls = isDark ? "text-white" : "text-slate-900";
  const catCls = isDark ? "text-slate-100" : "text-slate-900";
  const subCls = isDark ? "text-slate-400" : "text-slate-500";
  const trackCls = isDark ? "bg-white/10" : "bg-slate-200/80";

  return (
    <div className="space-y-8">
      {groupedSkills.map(([category, items]) => (
        <div key={category} className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span
              className="h-5 w-1 rounded-full"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 0 12px ${accentColor}88`,
              }}
            />
            <h3 className={`text-sm font-bold tracking-wide uppercase ${catCls}`}>
              {category}
            </h3>
            <span className={`text-xs font-medium ${subCls}`}>({items.length})</span>
          </div>

          <div className="tpl-skill-grid">
            {items.map((skill, idx) => {
              const pct = getSkillLevelPercent(skill.level, idx);
              return (
                <InteractiveCard key={skill.id} index={idx}>
                  <div
                    className={`group tpl-card-gleam relative flex h-full flex-col items-center justify-between rounded-2xl border p-4 text-center transition-all duration-300 ${tileCls}`}
                    style={{
                      boxShadow: isDark
                        ? `0 10px 24px -14px ${accentColor}33`
                        : undefined,
                    }}
                  >
                    {/* Hover halo */}
                    <div
                      className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        boxShadow: `0 0 22px -6px ${accentColor}66`,
                        border: `1px solid ${accentColor}55`,
                      }}
                    />

                    <div
                      className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${iconBoxCls}`}
                    >
                      <SkillGlyph
                        name={skill.name}
                        className="h-5 w-5"
                        style={{ color: accentColor }}
                      />
                    </div>

                    <div className={`text-xs font-bold leading-snug ${titleCls}`}>
                      {skill.name}
                    </div>

                    {skill.level && (
                      <div className={`mt-1 text-[10px] font-medium ${subCls}`}>
                        {skill.level}
                      </div>
                    )}

                    <div className="mt-3 w-full">
                      <AnimatedProgressBar
                        percent={pct}
                        accentColor={accentColor}
                        trackClass={trackCls}
                        delay={Math.min(idx * 0.04, 0.25)}
                      />
                    </div>
                  </div>
                </InteractiveCard>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TimelineExperienceCards({
  experience,
  accentColor,
  isDark,
  variant = "minimal",
}: {
  experience: ExperienceItem[];
  accentColor: string;
  isDark: boolean;
  variant?: TemplateVisualVariant;
}) {
  const isGlass = variant === "glass";
  const cardCls = isGlass
    ? isDark
      ? "bg-white/[0.07] border-white/15 hover:bg-white/[0.12] hover:border-white/30 backdrop-blur-xl"
      : "bg-white/75 border-white/80 hover:bg-white/95 backdrop-blur-xl shadow-sm"
    : isDark
      ? "bg-[#141428]/90 border-white/10 hover:border-white/25 hover:bg-[#191934]"
      : "bg-white border-slate-200/90 hover:border-slate-300 shadow-sm hover:shadow-md";

  const headingCls = isDark ? "text-white" : "text-slate-900";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const subCls = isDark ? "text-slate-400" : "text-slate-500";
  const dateBadgeCls = isDark
    ? "bg-amber-500/15 text-amber-300 border-amber-400/25"
    : "bg-amber-50 text-amber-800 border-amber-200";
  const tagCls = isDark
    ? "bg-white/[0.06] text-slate-200 border-white/10"
    : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="relative pl-6 sm:pl-7">
      {/* Glowing vertical spine */}
      <div
        className="absolute left-2 top-2 bottom-2 w-0.5 rounded-full"
        style={{
          background: `linear-gradient(180deg, ${accentColor}, ${accentColor}35 85%, transparent)`,
        }}
      />

      <div className="space-y-5">
        {experience.map((exp, i) => {
          const period = [exp.startDate, exp.current ? "Present" : exp.endDate]
            .filter(Boolean)
            .join(" – ");
          const chips =
            exp.highlights.length > 0
              ? exp.highlights.slice(0, 3)
              : [exp.location, exp.current ? "Active Role" : ""].filter(Boolean);

          return (
            <div key={exp.id} className="relative">
              {/* Timeline glowing node */}
              <span
                className="absolute -left-6 sm:-left-7 top-6 flex h-4 w-4 items-center justify-center rounded-full border-2"
                style={{
                  borderColor: accentColor,
                  backgroundColor: isDark ? "#0d0d1a" : "#ffffff",
                  boxShadow: `0 0 12px ${accentColor}99`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accentColor }}
                />
              </span>

              <InteractiveCard index={i}>
                <div
                  className={`group tpl-card-gleam rounded-2xl border p-5 transition-all duration-300 ${cardCls}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: `${accentColor}1a`,
                          borderColor: `${accentColor}40`,
                          color: accentColor,
                        }}
                      >
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className={`text-base font-bold leading-snug ${headingCls}`}>
                          {exp.role}
                        </h3>
                        <div className={`text-xs font-medium mt-0.5 ${subCls}`}>
                          {[exp.company, exp.location].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                    </div>

                    {period && (
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold tracking-wide ${dateBadgeCls}`}
                      >
                        {period}
                      </span>
                    )}
                  </div>

                  {exp.description && (
                    <p className={`mt-3 text-sm leading-relaxed ${bodyCls}`}>
                      {exp.description}
                    </p>
                  )}

                  {chips.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {chips.map((chip, idx) => (
                        <span
                          key={idx}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tagCls}`}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </InteractiveCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WorkshopsCertsColumn({
  certifications,
  accentColor,
  isDark,
  variant = "minimal",
  heading = "Workshops & Certifications",
}: {
  certifications: CertificationItem[];
  accentColor: string;
  isDark: boolean;
  variant?: TemplateVisualVariant;
  heading?: string;
}) {
  const isGlass = variant === "glass";
  const cardCls = isGlass
    ? isDark
      ? "bg-white/[0.07] border-white/15 hover:bg-white/[0.12] backdrop-blur-xl"
      : "bg-white/75 border-white/80 hover:bg-white/95 backdrop-blur-xl shadow-sm"
    : isDark
      ? "bg-[#141428]/90 border-white/10 hover:border-white/25 hover:bg-[#191934]"
      : "bg-white border-slate-200/90 hover:border-slate-300 shadow-sm";

  const headingCls = isDark ? "text-white" : "text-slate-900";
  const subCls = isDark ? "text-slate-400" : "text-slate-500";
  const amberColor = isDark ? "#fbbf24" : "#d97706";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <span
          className="h-5 w-1 rounded-full"
          style={{
            backgroundColor: amberColor,
            boxShadow: `0 0 10px ${amberColor}88`,
          }}
        />
        <h3 className={`text-sm font-bold tracking-wide uppercase ${headingCls}`}>
          {heading}
        </h3>
      </div>

      <div className="space-y-3">
        {certifications.map((cert, i) => (
          <InteractiveCard key={cert.id} index={i}>
            <div
              className={`group tpl-card-gleam flex items-start justify-between gap-3 rounded-2xl border p-4 transition-all duration-300 ${cardCls}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:rotate-6"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(251, 191, 36, 0.14)"
                      : "rgba(217, 119, 6, 0.1)",
                    borderColor: isDark
                      ? "rgba(251, 191, 36, 0.3)"
                      : "rgba(217, 119, 6, 0.25)",
                    color: amberColor,
                  }}
                >
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <div className={`text-sm font-bold leading-snug ${headingCls}`}>
                    {cert.name}
                  </div>
                  {cert.issuer && (
                    <div className={`text-xs mt-0.5 ${subCls}`}>{cert.issuer}</div>
                  )}
                  {cert.date && (
                    <div
                      className="mt-1 text-[11px] font-semibold"
                      style={{ color: accentColor }}
                    >
                      {cert.date}
                    </div>
                  )}
                </div>
              </div>
              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`shrink-0 rounded-lg p-1.5 transition hover:scale-110 ${subCls}`}
                  aria-label={`View credential for ${cert.name}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </InteractiveCard>
        ))}
      </div>
    </div>
  );
}

export function EducationShowcaseGrid({
  education,
  accentColor,
  isDark,
  variant = "minimal",
}: {
  education: EducationItem[];
  accentColor: string;
  isDark: boolean;
  variant?: TemplateVisualVariant;
}) {
  const isGlass = variant === "glass";
  const cardCls = isGlass
    ? isDark
      ? "bg-white/[0.07] border-white/15 hover:bg-white/[0.13] backdrop-blur-xl"
      : "bg-white/75 border-white/80 hover:bg-white/95 backdrop-blur-xl shadow-sm"
    : isDark
      ? "bg-[#141428]/90 border-white/10 hover:border-white/25 hover:bg-[#191934]"
      : "bg-white border-slate-200/90 hover:border-slate-300 shadow-sm hover:shadow-md";

  const headingCls = isDark ? "text-white" : "text-slate-900";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const subCls = isDark ? "text-slate-400" : "text-slate-500";
  const gradeBadgeCls = isDark
    ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
    : "bg-amber-50 text-amber-800 border-amber-200";

  return (
    <div className={education.length >= 3 ? "tpl-grid-3" : "tpl-grid-2"}>
      {education.map((edu, i) => {
        const period = [
          edu.startDate,
          edu.endDate || (edu.current ? "Present" : ""),
        ]
          .filter(Boolean)
          .join(" – ");
        const isPrimary = i === 0;
        return (
          <InteractiveCard key={edu.id} index={i}>
            <div
              className={`group tpl-card-gleam relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${cardCls}`}
              style={{
                boxShadow:
                  isPrimary && isDark
                    ? `0 12px 32px -12px ${accentColor}55`
                    : undefined,
              }}
            >
              {/* Top illuminated highlight bar */}
              <div
                className="absolute inset-x-0 top-0 h-1 transition-opacity duration-300"
                style={{
                  background: isPrimary
                    ? `linear-gradient(90deg, ${accentColor}, #f59e0b)`
                    : `linear-gradient(90deg, ${accentColor}77, transparent)`,
                  opacity: isPrimary ? 1 : 0.45,
                }}
              />

              <div>
                <div className="flex items-start justify-between gap-2 pt-1">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: isPrimary
                        ? "rgba(245, 158, 11, 0.14)"
                        : `${accentColor}1a`,
                      borderColor: isPrimary
                        ? "rgba(245, 158, 11, 0.35)"
                        : `${accentColor}38`,
                      color: isPrimary ? "#f59e0b" : accentColor,
                    }}
                  >
                    {isPrimary ? (
                      <GraduationCap className="h-5 w-5" />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </div>

                  {edu.grade && (
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${gradeBadgeCls}`}
                    >
                      {edu.grade}
                    </span>
                  )}
                </div>

                <h3 className={`mt-4 text-base font-bold leading-snug ${headingCls}`}>
                  {[edu.degree, edu.field].filter(Boolean).join(" · ") || edu.degree}
                </h3>
                <div className={`mt-1.5 text-sm ${bodyCls}`}>{edu.institution}</div>
                {edu.description && (
                  <p className={`mt-2 text-xs leading-relaxed ${subCls}`}>
                    {edu.description}
                  </p>
                )}
                <EducationSubjectsList
                  subjects={edu.subjects}
                  accentColor={accentColor}
                  isDark={isDark}
                />
              </div>

              {period && (
                <div className={`mt-4 flex items-center gap-2 text-xs font-medium ${subCls}`}>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span>{period}</span>
                </div>
              )}
            </div>
          </InteractiveCard>
        );
      })}
    </div>
  );
}

/**
 * Theme-matched ambient backdrops, grid patterns, and animated SVG techy/creative doodles.
 */
export function ThemeDoodleBackdrop({
  variant,
  accentColor,
  isDark,
}: {
  variant: TemplateVisualVariant;
  accentColor: string;
  isDark: boolean;
}) {
  const ink = isDark ? "#ffffff" : "#0f172a";
  const softOpacity = isDark ? 0.16 : 0.1;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Ambient Radial Aura */}
      <div
        className="absolute -top-28 -right-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500"
        style={{ backgroundColor: accentColor, opacity: isDark ? 0.16 : 0.1 }}
      />
      <div
        className="absolute top-1/3 -left-28 h-72 w-72 rounded-full blur-3xl transition-colors duration-500"
        style={{
          backgroundColor: variant === "student" || variant === "creative" ? "#f59e0b" : accentColor,
          opacity: isDark ? 0.1 : 0.06,
        }}
      />

      {/* Variant-specific pattern + SVG Doodles */}
      {(variant === "developer" || variant === "timeline") && (
        <>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(${accentColor} 1px, transparent 1px)`,
              backgroundSize: "26px 26px",
              opacity: isDark ? 0.16 : 0.09,
            }}
          />
          <DoodleFloat
            duration={7}
            yOffset={10}
            rotate={4}
            className="absolute right-8 top-24 hidden sm:block"
          >
            <svg width="118" height="82" viewBox="0 0 118 82" fill="none">
              <path
                d="M28 16L10 41L28 66M90 16L108 41L90 66M68 12L50 70"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={isDark ? 0.45 : 0.28}
              />
            </svg>
          </DoodleFloat>
          <DoodleFloat
            duration={8.5}
            yOffset={8}
            rotate={-3}
            className="absolute left-6 top-64 hidden md:block"
          >
            <svg width="140" height="64" viewBox="0 0 140 64" fill="none">
              <path
                d="M4 32H44L58 14H98L114 32H136"
                stroke={accentColor}
                strokeWidth="2"
                strokeDasharray="6 6"
                className="tpl-dash-flow"
                strokeOpacity={isDark ? 0.42 : 0.25}
              />
              <circle cx="44" cy="32" r="4" fill={accentColor} fillOpacity="0.6" />
              <circle cx="98" cy="14" r="4" fill="#10b981" fillOpacity="0.6" />
            </svg>
          </DoodleFloat>
        </>
      )}

      {(variant === "creative" || variant === "showcase") && (
        <>
          <DoodleFloat
            duration={7.5}
            yOffset={9}
            rotate={5}
            className="absolute right-10 top-20 hidden sm:block"
          >
            <svg width="126" height="106" viewBox="0 0 126 106" fill="none">
              <path
                d="M14 82C32 22 94 22 112 82"
                stroke={accentColor}
                strokeWidth="2.2"
                strokeDasharray="5 5"
                className="tpl-dash-flow"
                strokeOpacity={isDark ? 0.5 : 0.35}
              />
              <circle cx="14" cy="82" r="5" fill={accentColor} fillOpacity="0.7" />
              <circle cx="63" cy="24" r="5" fill="#f59e0b" fillOpacity="0.75" />
              <circle cx="112" cy="82" r="5" fill={accentColor} fillOpacity="0.7" />
            </svg>
          </DoodleFloat>
          <DoodleFloat
            duration={9}
            yOffset={7}
            rotate={-4}
            className="absolute left-8 bottom-32 hidden md:block"
          >
            <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
              <rect
                x="12"
                y="12"
                width="64"
                height="64"
                rx="16"
                stroke={ink}
                strokeOpacity={softOpacity}
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <path
                d="M44 28L47.5 40.5L60 44L47.5 47.5L44 60L40.5 47.5L28 44L40.5 40.5Z"
                fill={accentColor}
                fillOpacity={isDark ? 0.5 : 0.35}
              />
            </svg>
          </DoodleFloat>
        </>
      )}

      {(variant === "minimal" || variant === "executive" || variant === "editorial") && (
        <>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
              backgroundSize: "52px 52px",
              opacity: isDark ? 0.04 : 0.035,
            }}
          />
          <DoodleFloat
            duration={8}
            yOffset={6}
            rotate={2}
            className="absolute right-8 top-24 hidden sm:block"
          >
            <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
              <circle
                cx="48"
                cy="48"
                r="38"
                stroke={accentColor}
                strokeWidth="1.5"
                strokeDasharray="4 6"
                strokeOpacity={isDark ? 0.45 : 0.3}
              />
              <path
                d="M48 4V20M48 76V92M4 48H20M76 48H92"
                stroke={accentColor}
                strokeWidth="1.5"
                strokeOpacity={isDark ? 0.45 : 0.3}
              />
            </svg>
          </DoodleFloat>
        </>
      )}

      {(variant === "student" || variant === "gradient" || variant === "glass") && (
        <>
          <DoodleFloat
            duration={6.8}
            yOffset={11}
            rotate={6}
            className="absolute right-10 top-24 hidden sm:block"
          >
            <svg width="120" height="110" viewBox="0 0 120 110" fill="none">
              <polygon
                points="60,8 106,34 106,82 60,104 14,82 14,34"
                stroke={accentColor}
                strokeWidth="1.8"
                strokeOpacity={isDark ? 0.45 : 0.28}
              />
              <polygon
                points="60,24 88,40 88,72 60,88 32,72 32,40"
                stroke="#38bdf8"
                strokeWidth="1.4"
                strokeDasharray="4 4"
                strokeOpacity={isDark ? 0.5 : 0.32}
              />
            </svg>
          </DoodleFloat>
          <DoodleFloat
            duration={9.2}
            yOffset={8}
            rotate={-5}
            className="absolute left-10 top-80 hidden md:block"
          >
            <BookOpen
              className="h-9 w-9"
              style={{ color: accentColor, opacity: isDark ? 0.24 : 0.16 }}
            />
          </DoodleFloat>
        </>
      )}
    </div>
  );
}

/** Ref Image 3: Full-width infinite contrast marquee ticker */
export function MarqueeTicker({
  items,
  accentColor,
  isDark,
}: {
  items: string[];
  accentColor: string;
  isDark: boolean;
}) {
  if (items.length === 0) return null;
  const doubled = [...items, ...items];
  return (
    <div
      className={`overflow-hidden border-y py-3 select-none ${
        isDark
          ? "bg-stone-950 border-stone-800 text-stone-100"
          : "bg-stone-950 border-stone-900 text-white"
      }`}
    >
      <div className="tpl-marquee-track items-center gap-8 text-xs font-bold uppercase tracking-[0.22em]">
        {doubled.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-6 shrink-0">
            <span>{item}</span>
            <span style={{ color: accentColor }} aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Ref Image 3: High-contrast interactive expandable category accordion rows */
export function AccordionCraftList({
  groupedSkills,
  accentColor,
  isDark,
}: {
  groupedSkills: [string, SkillItem[]][];
  accentColor: string;
  isDark: boolean;
}) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="space-y-3">
      {groupedSkills.map(([category, items], i) => {
        const isOpen = openIdx === i;
        return (
          <div
            key={category}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              isOpen
                ? isDark
                  ? "bg-white text-stone-950 border-white shadow-xl"
                  : "bg-stone-950 text-white border-stone-950 shadow-xl"
                : isDark
                  ? "bg-stone-900/75 text-stone-200 border-stone-800 hover:border-stone-700"
                  : "bg-white text-stone-900 border-stone-200 hover:border-stone-300 shadow-xs"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : i)}
              className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
            >
              <div className="flex items-center gap-3">
                <span
                  style={{ color: accentColor }}
                  className="font-mono text-xs font-bold"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-base sm:text-lg font-bold tracking-tight">
                  {category}
                </span>
                <span className="text-xs opacity-60 font-sans">
                  ({items.length} skills)
                </span>
              </div>
              <span
                style={isOpen ? { backgroundColor: accentColor } : undefined}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-300 ${
                  isOpen
                    ? "text-white rotate-180"
                    : isDark
                      ? "bg-stone-800 text-stone-300"
                      : "bg-stone-100 text-stone-700"
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-5 pt-1 flex flex-wrap gap-2 font-sans">
                    {items.map((sk) => (
                      <span
                        key={sk.id}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          isDark
                            ? "bg-stone-900 text-white"
                            : "bg-white/15 text-white border border-white/15"
                        }`}
                      >
                        <SkillGlyph
                          name={sk.name}
                          className="h-3.5 w-3.5"
                          style={{ color: accentColor }}
                        />
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/** Ref Image 5: Clean Swiss 4-column percentage skill cards (icon + % + crisp bar) */
export function SwissSkillMatrix({
  skills,
  accentColor,
  isDark,
}: {
  skills: SkillItem[];
  accentColor: string;
  isDark: boolean;
}) {
  return (
    <div className="tpl-grid-4">
      {skills.map((skill, idx) => {
        const pct = getSkillLevelPercent(skill.level, idx);
        return (
          <InteractiveCard key={skill.id} index={idx}>
            <div
              className={`group tpl-card-gleam rounded-2xl border p-4 transition-all duration-300 ${
                isDark
                  ? "border-slate-800 bg-slate-900/80 hover:border-slate-700"
                  : "border-slate-200/90 bg-white hover:border-slate-300 shadow-xs hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `${accentColor}16`,
                    color: accentColor,
                  }}
                >
                  <SkillGlyph name={skill.name} className="h-4 w-4" />
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  {pct}%
                </span>
              </div>

              <div
                className={`mt-3 text-sm font-bold truncate ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {skill.name}
              </div>
              <div
                className={`text-[11px] mt-0.5 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {skill.category || "Core"}
              </div>

              <div className="mt-3">
                <AnimatedProgressBar
                  percent={pct}
                  accentColor={accentColor}
                  trackClass={isDark ? "bg-slate-800" : "bg-slate-100"}
                  delay={Math.min(idx * 0.04, 0.25)}
                />
              </div>
            </div>
          </InteractiveCard>
        );
      })}
    </div>
  );
}

/** Ref Image 1: Dramatic spotlight centered circular-icon skill matrix */
export function SpotlightCircularSkillGrid({
  skills,
  accentColor,
  isDark,
}: {
  skills: SkillItem[];
  accentColor: string;
  isDark: boolean;
}) {
  return (
    <div className="tpl-grid-3">
      {skills.map((skill, idx) => (
        <InteractiveCard key={skill.id} index={idx}>
          <div
            className={`group tpl-card-gleam relative flex h-full flex-col items-center rounded-2xl border px-5 pb-5 pt-7 text-center transition-all duration-300 ${
              isDark
                ? "border-neutral-800 bg-neutral-900/90 hover:border-neutral-600"
                : "border-neutral-200 bg-white hover:border-neutral-300 shadow-sm"
            }`}
          >
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-300 group-hover:scale-110"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 8px 20px -4px ${accentColor}88`,
              }}
            >
              <SkillGlyph name={skill.name} className="h-5 w-5" />
            </div>

            <div
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-white" : "text-neutral-900"
              }`}
            >
              {skill.name}
            </div>
            <div
              className={`mt-1 text-xs ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              {skill.category}
            </div>

            <span
              style={{ backgroundColor: `${accentColor}1c`, color: accentColor }}
              className="mt-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-transform group-hover:scale-105"
            >
              {skill.level || "Core Medium"}
              <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </InteractiveCard>
      ))}
    </div>
  );
}

/** Frosted circular SVG ring gauges for Glassmorphism */
export function RadialGlassSkillGrid({
  skills,
  accentColor,
  isDark,
}: {
  skills: SkillItem[];
  accentColor: string;
  isDark: boolean;
}) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="tpl-skill-grid">
      {skills.map((skill, idx) => {
        const pct = getSkillLevelPercent(skill.level, idx);
        const offset = circumference - (pct / 100) * circumference;

        return (
          <InteractiveCard key={skill.id} index={idx}>
            <div
              className={`group tpl-card-gleam flex flex-col items-center rounded-2xl border p-4 text-center backdrop-blur-xl transition-all duration-300 ${
                isDark
                  ? "border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:border-white/30"
                  : "border-white/80 bg-white/70 hover:bg-white/95 shadow-sm"
              }`}
            >
              <div className="relative flex h-16 w-16 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60">
                  <circle
                    cx="30"
                    cy="30"
                    r={radius}
                    fill="none"
                    stroke={isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.08)"}
                    strokeWidth="4"
                  />
                  <circle
                    cx="30"
                    cy="30"
                    r={radius}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <SkillGlyph
                  name={skill.name}
                  className="absolute h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                  style={{ color: accentColor }}
                />
              </div>

              <div
                className={`mt-2 text-xs font-bold leading-snug ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {skill.name}
              </div>
              <div
                className={`mt-0.5 text-[10px] font-medium ${
                  isDark ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {pct}% · {skill.category}
              </div>
            </div>
          </InteractiveCard>
        );
      })}
    </div>
  );
}
