"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  ExternalLink,
  Layers,
  MapPin,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import {
  getFontClass,
  getInitials,
  getVisibleSections,
  groupSkillsByCategory,
  useTemplateTheme,
  type TemplateRenderProps,
} from "./types";
import {
  ContactBadges,
  hasSectionContent,
  ResumePrintButton,
  ThemeToggleButton,
} from "./section-helpers";
import {
  HeroFadeUp,
  InteractiveCard,
  TemplateSectionReveal,
} from "./motion-helpers";
import {
  SkillGlyph,
  ThemeDoodleBackdrop,
} from "./template-visuals";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const GRADIENT_NAV_LABELS: Record<string, string> = {
  summary: "Overview",
  skills: "Expertise",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Credentials",
  achievements: "Honors",
  contact: "Connect",
};

export function ModernGradientTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const accent = settings.accentColor || "#6366f1";
  const { isDark, toggleTheme } = useTemplateTheme(
    false,
    settings,
    themeMode,
    onToggleTheme
  );
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );
  const groupedSkills = useMemo(
    () => groupSkillsByCategory(data.skills),
    [data.skills]
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 170 ? `${first.slice(0, 167)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 text-slate-100"
    : "bg-gradient-to-br from-slate-50 via-indigo-50/40 to-fuchsia-50/40 text-slate-900";
  const cardCls = isDark
    ? "bg-slate-900/85 border-slate-800 hover:border-slate-700"
    : "bg-white/95 border-slate-200/80 hover:border-indigo-200 shadow-sm";
  const headingCls = isDark ? "text-white" : "text-slate-900";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const mutedCls = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Floating Bento Pill Navbar */}
      <header className="no-print sticky top-0 z-30 pt-3 px-4 sm:px-8">
        <div
          className={`mx-auto max-w-5xl rounded-2xl border px-4 h-14 flex items-center justify-between gap-3 backdrop-blur-xl shadow-sm ${
            isDark
              ? "border-slate-800 bg-slate-900/80"
              : "border-white/90 bg-white/80"
          }`}
        >
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{
                background: `linear-gradient(135deg, ${accent}, #ec4899)`,
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
            >
              {getInitials(data.personal.name)}
            </span>
            <span className={`truncate text-sm font-bold ${headingCls}`}>
              {data.personal.name || "Your Name"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 5).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                {GRADIENT_NAV_LABELS[key] || key}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggleButton
              isDark={isDark}
              onToggle={toggleTheme}
              accentColor={accent}
            />
            {showResumeDownload && (
              <div className="hidden sm:block">
                <ResumePrintButton
                  accentColor={accent}
                  onTrackEvent={onTrackEvent}
                  dark={isDark}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle modern menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-xl border p-1.5 ${
                isDark
                  ? "border-slate-800 text-slate-200"
                  : "border-slate-200 text-slate-700"
              }`}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`mx-auto max-w-5xl mt-2 rounded-2xl border p-3 shadow-lg backdrop-blur-xl ${
                isDark
                  ? "border-slate-800 bg-slate-900/95"
                  : "border-slate-200 bg-white/95"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${cardCls}`}
                  >
                    {GRADIENT_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-8 py-8 sm:py-12 space-y-10">
        {/* Bento Aurora Gradient Hero */}
        <section id="top">
          <div className="tpl-hero-grid">
            <HeroFadeUp delay={0.04}>
              <div
                style={{
                  background: `linear-gradient(135deg, ${accent}, #8b5cf6 58%, #ec4899)`,
                }}
                className="relative overflow-hidden rounded-3xl p-7 sm:p-10 text-white shadow-xl"
              >
                <ThemeDoodleBackdrop
                  variant="gradient"
                  accentColor="#ffffff"
                  isDark
                />
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.35, 0.2] }}
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/20 blur-2xl"
                />

                <div className="relative">
                  <div className="flex items-center gap-4">
                    {data.personal.profileImage ? (
                      <img
                        src={data.personal.profileImage}
                        alt={data.personal.name}
                        className="h-18 w-18 h-16 w-16 rounded-2xl object-cover ring-4 ring-white/30"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur text-xl font-bold">
                        {getInitials(data.personal.name)}
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                        <Sparkles className="h-3 w-3" />
                        {data.contact.availability || "Featured Portfolio"}
                      </span>
                      <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight">
                        {data.personal.name || "Your Name"}
                      </h1>
                      {data.personal.title && (
                        <p className="mt-1 text-base text-white/90 font-medium">
                          {data.personal.title}
                        </p>
                      )}
                    </div>
                  </div>

                  {leadExcerpt && (
                    <p className="mt-5 text-sm sm:text-base text-white/90 leading-relaxed">
                      {leadExcerpt}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={data.projects.length > 0 ? "#projects" : "#experience"}
                      className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 shadow-sm transition hover:-translate-y-0.5"
                    >
                      Explore Bento Work
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                    <a
                      href="#contact"
                      onClick={() =>
                        onTrackEvent?.("CONTACT_CLICK", "gradient_hero")
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20"
                    >
                      Get in Touch
                    </a>
                  </div>

                  <div className="mt-6">
                    <ContactBadges data={data} onTrackEvent={onTrackEvent} dark />
                  </div>
                </div>
              </div>
            </HeroFadeUp>

            {/* Right: Offset Framed Bento Matrix (Ref Image 2) */}
            <HeroFadeUp delay={0.14}>
              <div className="relative">
                <div
                  aria-hidden="true"
                  style={{ borderColor: accent }}
                  className="pointer-events-none absolute -inset-2 rounded-[28px] border-2 opacity-30 translate-x-2 translate-y-2"
                />
                <div className="relative grid grid-cols-2 gap-3">
                  <div className={`tpl-card-gleam rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1 ${cardCls}`}>
                    <Layers style={{ color: accent }} className="h-5 w-5" />
                    <div className={`mt-3 text-2xl font-bold ${headingCls}`}>
                      {data.skills.length}
                    </div>
                    <div className={`text-xs ${mutedCls}`}>Core Skills</div>
                  </div>
                  <div className={`tpl-card-gleam rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1 ${cardCls}`}>
                    <Briefcase style={{ color: accent }} className="h-5 w-5" />
                    <div className={`mt-3 text-2xl font-bold ${headingCls}`}>
                      {data.experience.length}
                    </div>
                    <div className={`text-xs ${mutedCls}`}>Roles Held</div>
                  </div>
                  <div className={`tpl-card-gleam rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1 ${cardCls}`}>
                    <Sparkles style={{ color: accent }} className="h-5 w-5" />
                    <div className={`mt-3 text-2xl font-bold ${headingCls}`}>
                      {data.projects.length}
                    </div>
                    <div className={`text-xs ${mutedCls}`}>Projects</div>
                  </div>
                  <div className={`tpl-card-gleam rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1 ${cardCls}`}>
                    <MapPin style={{ color: accent }} className="h-5 w-5" />
                    <div
                      className={`mt-3 truncate text-sm font-bold ${headingCls}`}
                    >
                      {data.personal.location || "Global"}
                    </div>
                    <div className={`text-xs ${mutedCls}`}>Location</div>
                  </div>
                </div>
              </div>
            </HeroFadeUp>
          </div>

          {/* Ref Image 2: Oversized Hairline Metric Divider Row */}
          <div
            className={`mt-8 rounded-3xl border p-6 tpl-stats-grid text-center divide-y sm:divide-y-0 sm:divide-x ${
              isDark ? "divide-slate-800" : "divide-slate-200/80"
            } ${cardCls}`}
          >
            <div className="py-1">
              <div style={{ color: accent }} className="text-3xl font-black">
                {data.projects.length}+
              </div>
              <div className={`mt-0.5 text-xs font-medium ${mutedCls}`}>
                Projects Completed
              </div>
            </div>
            <div className="py-1">
              <div style={{ color: accent }} className="text-3xl font-black">
                {data.skills.length}+
              </div>
              <div className={`mt-0.5 text-xs font-medium ${mutedCls}`}>
                Skills &amp; Stack
              </div>
            </div>
            <div className="py-1">
              <div style={{ color: accent }} className="text-3xl font-black">
                {data.experience.length}+
              </div>
              <div className={`mt-0.5 text-xs font-medium ${mutedCls}`}>
                Experience Roles
              </div>
            </div>
            <div className="py-1">
              <div style={{ color: accent }} className="text-3xl font-black">
                {data.certifications.length + data.achievements.length}+
              </div>
              <div className={`mt-0.5 text-xs font-medium ${mutedCls}`}>
                Honors &amp; Certs
              </div>
            </div>
          </div>
        </section>

        <main className="space-y-10">
          {sections.map((key) => {
            if (key === "summary") {
              return (
                <TemplateSectionReveal key={key} id="summary">
                  <div
                    className={`rounded-3xl backdrop-blur p-7 border ${
                      isDark
                        ? "bg-slate-900/80 border-slate-800"
                        : "bg-white/90 border-white shadow-sm"
                    }`}
                  >
                    <div
                      style={{ color: accent }}
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                    >
                      <Sparkles className="h-4 w-4" />
                      Overview
                    </div>
                    <p
                      className={`mt-3 text-base sm:text-lg leading-relaxed ${bodyCls}`}
                    >
                      {data.summary}
                    </p>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "skills") {
              return (
                <TemplateSectionReveal key={key} id="skills">
                  {/* Ref Image 2: Left Intro + Right Staggered Capability Blocks */}
                  <div className="tpl-executive-grid items-start">
                    <div>
                      <span
                        style={{ color: accent }}
                        className="text-xs font-bold uppercase tracking-widest"
                      >
                        Capabilities
                      </span>
                      <h2 className={`mt-1 text-2xl font-bold ${headingCls}`}>
                        Skills &amp; Expertise
                      </h2>
                      <p className={`mt-2 text-sm leading-relaxed ${bodyCls}`}>
                        Specialized domains grouped across systems, engineering craft, and delivery tools.
                      </p>
                    </div>

                    <div className="tpl-grid-2">
                      {groupedSkills.map(([cat, list], i) => (
                        <InteractiveCard
                          key={cat}
                          index={i}
                          className={`tpl-card-gleam rounded-3xl border p-5 transition-all duration-300 ${cardCls} ${
                            i % 2 === 1 ? "sm:translate-y-3" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              style={{ color: accent }}
                              className="text-xs font-bold uppercase tracking-wider"
                            >
                              {cat}
                            </span>
                            <span className={`text-[11px] font-mono ${mutedCls}`}>
                              {list.length}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {list.map((sk) => (
                              <span
                                key={sk.id}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                                  isDark
                                    ? "bg-slate-800 text-slate-200"
                                    : "bg-slate-100 text-slate-800"
                                }`}
                              >
                                <SkillGlyph
                                  name={sk.name}
                                  className="h-3 w-3"
                                  style={{ color: accent }}
                                />
                                {sk.name}
                              </span>
                            ))}
                          </div>
                        </InteractiveCard>
                      ))}
                    </div>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "experience") {
              return (
                <TemplateSectionReveal key={key} id="experience">
                  <h2 className={`text-xl font-bold mb-5 px-1 ${headingCls}`}>
                    Experience
                  </h2>
                  {/* Soft Gradient Left-Accent Staggered Cards */}
                  <div className="space-y-4">
                    {data.experience.map((exp, i) => (
                      <InteractiveCard
                        key={exp.id}
                        index={i}
                        className={`tpl-card-gleam relative overflow-hidden rounded-3xl border p-6 transition-all duration-300 ${cardCls}`}
                      >
                        <div
                          className="absolute left-0 top-0 bottom-0 w-1.5"
                          style={{
                            background: `linear-gradient(180deg, ${accent}, #ec4899)`,
                          }}
                        />
                        <div className="pl-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span
                              style={{ backgroundColor: `${accent}18`, color: accent }}
                              className="flex h-10 w-10 items-center justify-center rounded-2xl"
                            >
                              <Briefcase className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className={`font-bold ${headingCls}`}>{exp.role}</h3>
                              <p className={`text-xs font-medium ${mutedCls}`}>
                                {[exp.company, exp.location].filter(Boolean).join(" · ")}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {[exp.startDate, exp.endDate || (exp.current ? "Present" : "")]
                              .filter(Boolean)
                              .join(" – ")}
                          </span>
                        </div>
                        {exp.description && (
                          <p className={`mt-3 pl-2 text-sm ${bodyCls}`}>{exp.description}</p>
                        )}
                      </InteractiveCard>
                    ))}
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "projects") {
              return (
                <TemplateSectionReveal key={key} id="projects">
                  <h2 className={`text-lg font-bold mb-4 px-1 ${headingCls}`}>
                    Featured Projects
                  </h2>
                  <div className="tpl-grid-2">
                    {data.projects.map((proj, i) => (
                      <InteractiveCard
                        key={proj.id}
                        index={i}
                        className={`group tpl-card-gleam rounded-3xl p-6 border flex flex-col justify-between transition-all duration-300 ${cardCls}`}
                      >
                        <div>
                          {proj.imageUrl && (
                            <div className="mb-4 overflow-hidden rounded-2xl">
                              <img
                                src={proj.imageUrl}
                                alt={proj.name}
                                className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                          )}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`text-lg font-bold ${headingCls}`}>
                              {proj.name}
                            </h3>
                            {(proj.liveUrl || proj.repoUrl) && (
                              <a
                                href={proj.liveUrl || proj.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onTrackEvent?.("PROJECT_CLICK", proj.name)
                                }
                                style={{ color: accent }}
                                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                              >
                                Open <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          {proj.description && (
                            <p className={`mt-2 text-sm ${bodyCls}`}>
                              {proj.description}
                            </p>
                          )}
                        </div>
                        {proj.technologies.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {proj.technologies.map((t, ti) => (
                              <span
                                key={ti}
                                style={{
                                  backgroundColor: `${accent}14`,
                                  color: accent,
                                }}
                                className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </InteractiveCard>
                    ))}
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "education") {
              return (
                <TemplateSectionReveal key={key} id="education">
                  <h2 className={`text-xl font-bold mb-4 px-1 ${headingCls}`}>
                    Education
                  </h2>
                  <div className="tpl-grid-2">
                    {data.education.map((edu, i) => (
                      <InteractiveCard
                        key={edu.id}
                        index={i}
                        className={`tpl-card-gleam rounded-3xl p-6 border ${cardCls}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className={`font-bold ${headingCls}`}>{edu.institution}</div>
                          {edu.grade && (
                            <span
                              style={{ backgroundColor: `${accent}18`, color: accent }}
                              className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                            >
                              {edu.grade}
                            </span>
                          )}
                        </div>
                        <div className={`text-sm mt-1 ${bodyCls}`}>
                          {[edu.degree, edu.field].filter(Boolean).join(" · ")}
                        </div>
                        <div className={`text-xs mt-2 ${mutedCls}`}>
                          {[edu.startDate, edu.endDate || (edu.current ? "Present" : "")].filter(Boolean).join(" – ")}
                        </div>
                        <EducationSubjectsList
                          subjects={edu.subjects}
                          accentColor={accent}
                          isDark={isDark}
                        />
                      </InteractiveCard>
                    ))}
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "certifications") {
              return (
                <TemplateSectionReveal key={key} id="certifications">
                  <div className={`rounded-3xl p-6 border ${cardCls}`}>
                    <h2 className={`flex items-center gap-2 text-base font-bold mb-3 ${headingCls}`}>
                      <Award style={{ color: accent }} className="h-4 w-4" />
                      Certifications
                    </h2>
                    <div className="tpl-grid-2">
                      {data.certifications.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-2xl border p-4 ${
                            isDark ? "border-slate-800 bg-slate-950/50" : "border-slate-100 bg-slate-50"
                          }`}
                        >
                          <div className={`text-sm font-bold ${headingCls}`}>{c.name}</div>
                          {(c.issuer || c.date) && (
                            <div className={`text-xs mt-0.5 ${mutedCls}`}>
                              {[c.issuer, c.date].filter(Boolean).join(" · ")}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "achievements") {
              return (
                <TemplateSectionReveal key={key} id={key}>
                  <div className={`rounded-3xl p-6 border tpl-card-gleam ${cardCls}`}>
                    <h2
                      className={`flex items-center gap-2 text-base font-bold capitalize mb-3 ${headingCls}`}
                    >
                      <Award style={{ color: accent }} className="h-4 w-4" />
                      Achievements
                    </h2>
                    <div className={`space-y-2 text-sm ${bodyCls}`}>
                      {data.achievements.map((a) => (
                        <div key={a.id}>
                          <strong className={headingCls}>{a.title}</strong>{" "}
                          {a.description ? `— ${a.description}` : ""}
                        </div>
                      ))}
                    </div>
                  </div>
                </TemplateSectionReveal>
              );
            }

            return (
              <React.Fragment key={key}>
                <OptionalPortfolioSections
                  data={data}
                  accentColor={accent}
                  isDark={isDark}
                  layout="cards"
                  cardClassName={cardCls}
                  headingClassName={headingCls}
                  bodyClassName={bodyCls}
                  mutedClassName={mutedCls}
                />
                <TemplateSectionReveal id="contact">
                  <div
                    className={`rounded-3xl p-7 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardCls}`}
                  >
                    <div>
                      <h2 className={`font-bold text-lg ${headingCls}`}>
                        {data.contact.headline || "Ready to collaborate?"}
                      </h2>
                      {data.contact.availability && (
                        <p className={`text-sm ${mutedCls}`}>
                          {data.contact.availability}
                        </p>
                      )}
                    </div>
                    <ContactBadges
                      data={data}
                      onTrackEvent={onTrackEvent}
                      dark={isDark}
                    />
                  </div>
                </TemplateSectionReveal>
              </React.Fragment>
            );
          })}
          {!sections.includes("contact") && (
            <OptionalPortfolioSections
              data={data}
              accentColor={accent}
              isDark={isDark}
              layout="cards"
              cardClassName={cardCls}
              headingClassName={headingCls}
              bodyClassName={bodyCls}
              mutedClassName={mutedCls}
            />
          )}
        </main>
      </div>
    </div>
  );
}
