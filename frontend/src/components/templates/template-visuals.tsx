"use client";

import React from "react";
import {
  Atom,
  Award,
  BarChart3,
  Boxes,
  Braces,
  Brain,
  Briefcase,
  Building2,
  Cloud,
  Cpu,
  Database,
  ExternalLink,
  Figma,
  FileCode2,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  Palette,
  Server,
  Tag,
  Terminal,
  Users,
  Workflow,
  Wrench,
} from "lucide-react";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from "@/lib/portfolio-schema";
import { DoodleFloat, InteractiveCard } from "./motion-helpers";
import { HighlightList } from "./section-helpers";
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
  // Short tokens must be whole words: "ai" is not in "email", nor "ui" in "build"
  const word = (...tokens: string[]) =>
    tokens.some((t) => new RegExp(`(^|[^a-z])${t}([^a-z]|$)`).test(lower));
  if (
    /communicat|leader|team|collaborat|mentor|stakeholder|people|negotiat|customer/.test(
      lower
    )
  ) {
    return <Users className={className} style={style} />;
  }
  if (/problem|critical|creativ|analytical thinking/.test(lower)) {
    return <Lightbulb className={className} style={style} />;
  }
  if (
    /agile|scrum|kanban|jira|trello|project management|time management|planning/.test(
      lower
    )
  ) {
    return <ListChecks className={className} style={style} />;
  }
  if (lower.includes("react") || lower.includes("next")) {
    return <Atom className={className} style={style} />;
  }
  if (lower.includes("figma")) {
    return <Figma className={className} style={style} />;
  }
  if (
    word("ui", "ux") ||
    lower.includes("design") ||
    lower.includes("css") ||
    lower.includes("tailwind")
  ) {
    return <Palette className={className} style={style} />;
  }
  if (lower.includes("html") || lower.includes("markup")) {
    return <FileCode2 className={className} style={style} />;
  }
  if (
    lower.includes("typescript") ||
    lower.includes("javascript") ||
    lower === "ts" ||
    lower === "js"
  ) {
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
    word("ai", "ml") ||
    lower.includes("machine") ||
    lower.includes("tensor") ||
    lower.includes("pytorch") ||
    lower.includes("llm") ||
    lower.includes("nlp")
  ) {
    return <Brain className={className} style={style} />;
  }
  if (
    lower.includes("data") ||
    lower.includes("analytics") ||
    lower.includes("tableau") ||
    word("bi")
  ) {
    return <BarChart3 className={className} style={style} />;
  }
  if (
    lower.includes("python") ||
    lower.includes("node") ||
    word("go", "golang") ||
    lower.includes("java") ||
    lower.includes("rust")
  ) {
    return <Server className={className} style={style} />;
  }
  if (
    lower.includes("docker") ||
    lower.includes("kubernetes") ||
    lower.includes("k8s")
  ) {
    return <Boxes className={className} style={style} />;
  }
  if (
    lower.includes("aws") ||
    lower.includes("gcp") ||
    lower.includes("azure") ||
    lower.includes("cloud")
  ) {
    return <Cloud className={className} style={style} />;
  }
  if (lower.includes("git") || word("ci", "cd") || lower.includes("devops")) {
    return <GitBranch className={className} style={style} />;
  }
  if (
    lower.includes("bash") ||
    lower.includes("shell") ||
    lower.includes("cli") ||
    lower.includes("linux")
  ) {
    return <Terminal className={className} style={style} />;
  }
  if (
    lower.includes("security") ||
    lower.includes("auth") ||
    lower.includes("oauth")
  ) {
    return <Lock className={className} style={style} />;
  }
  if (
    lower.includes("graphql") ||
    lower.includes("api") ||
    lower.includes("rest") ||
    lower.includes("workflow")
  ) {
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
  if (
    lower.includes("test") ||
    lower.includes("vitest") ||
    lower.includes("jest")
  ) {
    return <Wrench className={className} style={style} />;
  }
  return <Tag className={className} style={style} />;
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
                        <h3
                          className={`text-base font-bold leading-snug ${headingCls}`}
                        >
                          {exp.role}
                        </h3>
                        <div className={`text-xs font-medium mt-0.5 ${subCls}`}>
                          {[exp.company, exp.location]
                            .filter(Boolean)
                            .join(" · ")}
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

                  <HighlightList
                    items={exp.highlights}
                    accentColor={accentColor}
                    className={bodyCls}
                  />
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
        <h3
          className={`text-sm font-bold tracking-wide uppercase ${headingCls}`}
        >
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
                  <div
                    className={`text-sm font-bold leading-snug ${headingCls}`}
                  >
                    {cert.name}
                  </div>
                  {cert.issuer && (
                    <div className={`text-xs mt-0.5 ${subCls}`}>
                      {cert.issuer}
                    </div>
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

                <h3
                  className={`mt-4 text-base font-bold leading-snug ${headingCls}`}
                >
                  {[edu.degree, edu.field].filter(Boolean).join(" · ") ||
                    edu.degree}
                </h3>
                <div className={`mt-1.5 text-sm ${bodyCls}`}>
                  {edu.institution}
                </div>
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
                <div
                  className={`mt-4 flex items-center gap-2 text-xs font-medium ${subCls}`}
                >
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
          backgroundColor:
            variant === "student" || variant === "creative"
              ? "#f59e0b"
              : accentColor,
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
          {variant === "timeline" && (
            <DoodleFloat
              duration={8.5}
              yOffset={8}
              rotate={-3}
              className="absolute left-6 top-64 hidden xl:block"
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
                <circle
                  cx="44"
                  cy="32"
                  r="4"
                  fill={accentColor}
                  fillOpacity="0.6"
                />
                <circle
                  cx="98"
                  cy="14"
                  r="4"
                  fill="#10b981"
                  fillOpacity="0.6"
                />
              </svg>
            </DoodleFloat>
          )}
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
              <circle
                cx="14"
                cy="82"
                r="5"
                fill={accentColor}
                fillOpacity="0.7"
              />
              <circle cx="63" cy="24" r="5" fill="#f59e0b" fillOpacity="0.75" />
              <circle
                cx="112"
                cy="82"
                r="5"
                fill={accentColor}
                fillOpacity="0.7"
              />
            </svg>
          </DoodleFloat>
        </>
      )}

      {(variant === "minimal" ||
        variant === "executive" ||
        variant === "editorial") && (
        <>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
              backgroundSize: "52px 52px",
              opacity: isDark ? 0.04 : 0.035,
            }}
          />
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
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-6 shrink-0"
          >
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
