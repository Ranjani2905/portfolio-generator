"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpen, Menu, X } from "lucide-react";
import {
  getFontClass,
  getVisibleSections,
  groupSkillsByCategory,
  readableAccent,
  useTemplateTheme,
  type TemplateRenderProps,
} from "./types";
import {
  ContactBadges,
  hasSectionContent,
  ResumePrintButton,
  HighlightList,
  ThemeToggleButton,
} from "./section-helpers";
import {
  HeroFadeUp,
  InteractiveCard,
  TemplateSectionReveal,
} from "./motion-helpers";
import { ThemeDoodleBackdrop } from "./template-visuals";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";
import { BookIndexSkills } from "./skill-sections";

const EDITORIAL_SECTION_NAMES: Record<string, string> = {
  summary: "Profile Note",
  experience: "Career Record",
  projects: "Selected Works",
  skills: "Index & Craft",
  education: "Education",
  certifications: "Credentials",
  achievements: "Honors",
  contact: "Correspondence",
};

export function EditorialStyleTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const { isDark, toggleTheme } = useTemplateTheme(
    false,
    settings,
    themeMode,
    onToggleTheme
  );
  const baseAccent = settings.accentColor || "#dc2626";
  const accent = isDark ? readableAccent(baseAccent, "dark") : baseAccent;
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 180 ? `${first.slice(0, 177)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-[#121110] text-neutral-100"
    : "bg-[#fffdf9] text-neutral-900";
  const headingCls = isDark ? "text-neutral-50" : "text-neutral-950";
  const bodyCls = isDark ? "text-neutral-300" : "text-neutral-700";
  const mutedCls = isDark ? "text-neutral-400" : "text-neutral-500";
  const borderCls = isDark ? "border-neutral-800" : "border-neutral-200";
  const strongBorderCls = isDark ? "border-neutral-700" : "border-neutral-900";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily === "sans" ? "serif" : settings.fontFamily
      )}`}
    >
      {/* Sticky Broadsheet Masthead Bar */}
      <div
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors font-sans ${
          isDark
            ? "border-neutral-800 bg-[#121110]/90"
            : "border-neutral-200 bg-[#fffdf9]/90"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-12 flex items-center justify-between gap-3">
          <a
            href="#top"
            className="text-[11px] font-bold uppercase tracking-[0.22em] truncate"
          >
            Portfolia Editorial Edition
          </a>

          <nav className="tpl-nav-links items-center gap-3 text-xs">
            {sections.slice(0, 5).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`transition hover:underline ${mutedCls}`}
              >
                {EDITORIAL_SECTION_NAMES[key] || key}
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
                  dark={isDark}
                  onTrackEvent={onTrackEvent}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle editorial index"
              className={`tpl-mobile-toggle items-center justify-center rounded border p-1 ${borderCls}`}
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
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={`overflow-hidden border-t px-4 py-3 ${borderCls}`}
            >
              <div className="flex flex-wrap gap-3 text-xs">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="underline"
                  >
                    {EDITORIAL_SECTION_NAMES[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10 sm:py-12">
        {/* Print-Magazine Cover Hero */}
        <header
          id="top"
          className={`relative overflow-hidden border-y-2 py-8 sm:py-10 ${strongBorderCls}`}
        >
          <ThemeDoodleBackdrop
            variant="editorial"
            accentColor={accent}
            isDark={isDark}
          />
          <HeroFadeUp delay={0.03} className="relative">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 font-sans text-xs uppercase tracking-[0.25em] mb-5 ${mutedCls}`}
            >
              <span>Vol. I · Curated Monograph</span>
              <span>{data.personal.location || "Worldwide"}</span>
            </div>
          </HeroFadeUp>

          <div className="tpl-hero-grid items-start">
            <div>
              <HeroFadeUp delay={0.09}>
                <h1
                  className={`text-4xl sm:text-6xl font-black tracking-tight leading-[1.02] ${headingCls}`}
                >
                  {data.personal.name || "Editorial Profile"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p
                    style={{ color: accent }}
                    className="mt-3 text-lg sm:text-2xl italic font-medium"
                  >
                    {data.personal.title}
                  </p>
                </HeroFadeUp>
              )}

              {leadExcerpt && (
                <HeroFadeUp delay={0.19}>
                  <p
                    className={`mt-4 max-w-2xl font-sans text-sm sm:text-base leading-relaxed ${bodyCls}`}
                  >
                    {leadExcerpt}
                  </p>
                </HeroFadeUp>
              )}

              <HeroFadeUp delay={0.24}>
                <div className="mt-6 flex flex-wrap items-center gap-4 font-sans">
                  <a
                    href={
                      data.experience.length > 0 ? "#experience" : "#summary"
                    }
                    style={{ backgroundColor: accent }}
                    className="group inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:opacity-90"
                  >
                    Read Monograph
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <ContactBadges
                    data={data}
                    onTrackEvent={onTrackEvent}
                    dark={isDark}
                  />
                </div>
              </HeroFadeUp>
            </div>

            {/* Cover Table of Contents Box */}
            <HeroFadeUp delay={0.16}>
              <div className={`border p-5 font-sans ${strongBorderCls}`}>
                <div
                  style={{ color: accent }}
                  className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] mb-3"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Contents
                </div>
                <ol className="space-y-1.5 text-xs">
                  {sections.map((key, idx) => (
                    <li
                      key={key}
                      className={`flex items-center justify-between border-b pb-1 last:border-0 ${borderCls}`}
                    >
                      <a
                        href={`#${key}`}
                        className={`font-medium hover:underline ${headingCls}`}
                      >
                        {String(idx + 1).padStart(2, "0")}.{" "}
                        {EDITORIAL_SECTION_NAMES[key] || key}
                      </a>
                      <span className={mutedCls}>→</span>
                    </li>
                  ))}
                </ol>
              </div>
            </HeroFadeUp>
          </div>
        </header>

        <main className="mt-12 space-y-14">
          {sections.map((key, idx) => {
            const num = String(idx + 1).padStart(2, "0");

            if (key === "summary") {
              return (
                <TemplateSectionReveal key={key} id="summary">
                  <div className="tpl-editorial-row items-start">
                    <div
                      className={`font-sans text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                    >
                      {num} / Profile Note
                    </div>
                    <p
                      className={`text-lg sm:text-xl leading-relaxed first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:font-black first-letter:leading-none ${
                        isDark ? "text-neutral-200" : "text-neutral-800"
                      }`}
                    >
                      {data.summary}
                    </p>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "experience") {
              return (
                <TemplateSectionReveal key={key} id="experience">
                  <div
                    className={`tpl-editorial-row border-t pt-10 ${borderCls}`}
                  >
                    <div
                      className={`font-sans text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                    >
                      {num} / Career Record
                    </div>
                    {/* Broadsheet Gazette Hairline Columns */}
                    <div className={`divide-y ${borderCls}`}>
                      {data.experience.map((exp, i) => (
                        <InteractiveCard
                          key={exp.id}
                          index={i}
                          hoverY={-2}
                          className="py-5 first:pt-0"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className={`text-2xl font-bold ${headingCls}`}>
                              {exp.role}
                            </h3>
                            <span
                              className={`font-sans text-xs uppercase tracking-wider ${mutedCls}`}
                            >
                              {[
                                exp.startDate,
                                exp.endDate || (exp.current ? "Present" : ""),
                              ]
                                .filter(Boolean)
                                .join(" — ")}
                            </span>
                          </div>
                          {exp.company && (
                            <div
                              style={{ color: accent }}
                              className="text-base italic font-medium mt-0.5"
                            >
                              {exp.company}
                              {exp.location ? `, ${exp.location}` : ""}
                            </div>
                          )}
                          {exp.description && (
                            <p
                              className={`font-sans mt-3 text-sm leading-relaxed ${bodyCls}`}
                            >
                              {exp.description}
                            </p>
                          )}
                          <HighlightList
                            items={exp.highlights}
                            accentColor={accent}
                            className={`font-sans ${bodyCls}`}
                          />
                        </InteractiveCard>
                      ))}
                    </div>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "projects") {
              return (
                <TemplateSectionReveal key={key} id="projects">
                  <div
                    className={`tpl-editorial-row border-t pt-10 ${borderCls}`}
                  >
                    <div
                      className={`font-sans text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                    >
                      {num} / Selected Works
                    </div>
                    {/* Illustrated Print Plate Layout */}
                    <div className="tpl-grid-2 font-sans">
                      {data.projects.map((p, i) => (
                        <InteractiveCard
                          key={p.id}
                          index={i}
                          className={`tpl-card-gleam border-2 p-5 transition-all duration-300 ${strongBorderCls}`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                            <span style={{ color: accent }}>
                              Plate No. {String(i + 1).padStart(2, "0")}
                            </span>
                            {(p.liveUrl || p.repoUrl) && (
                              <a
                                href={p.liveUrl || p.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onTrackEvent?.("PROJECT_CLICK", p.name)
                                }
                                style={{ color: accent }}
                                className="inline-flex items-center gap-0.5 hover:underline"
                              >
                                Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          <h3
                            className={`font-serif text-xl font-bold ${headingCls}`}
                          >
                            {p.name}
                          </h3>
                          <p
                            className={`mt-2 text-sm leading-relaxed ${bodyCls}`}
                          >
                            {p.description}
                          </p>
                          <HighlightList
                            items={p.highlights}
                            accentColor={accent}
                            className={`${bodyCls}`}
                          />
                          {p.technologies.length > 0 && (
                            <div
                              className={`mt-3 pt-2 border-t text-[11px] font-medium ${borderCls} ${mutedCls}`}
                            >
                              Mediums: {p.technologies.join(" · ")}
                            </div>
                          )}
                        </InteractiveCard>
                      ))}
                    </div>
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (key === "skills") {
              return (
                <TemplateSectionReveal key={key} id="skills">
                  <div
                    className={`tpl-editorial-row border-t pt-10 ${borderCls}`}
                  >
                    <div
                      className={`font-sans text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                    >
                      {num} / Classified Index
                    </div>
                    <BookIndexSkills
                      groups={groupSkillsByCategory(data.skills)}
                      accentColor={accent}
                      isDark={isDark}
                    />
                  </div>
                </TemplateSectionReveal>
              );
            }

            if (
              key === "education" ||
              key === "certifications" ||
              key === "achievements"
            ) {
              return (
                <TemplateSectionReveal key={key} id={key}>
                  <div
                    className={`tpl-editorial-row border-t pt-10 ${borderCls}`}
                  >
                    <div
                      className={`font-sans text-xs font-bold uppercase tracking-widest capitalize ${mutedCls}`}
                    >
                      {num} / {key}
                    </div>
                    <div
                      className={`divide-y font-sans text-sm ${borderCls} ${bodyCls}`}
                    >
                      {key === "education" &&
                        data.education.map((e) => (
                          <div key={e.id} className="py-3 first:pt-0">
                            <div className="flex flex-wrap justify-between gap-2">
                              <span>
                                <strong className={headingCls}>
                                  {e.institution}
                                </strong>{" "}
                                —{" "}
                                {[e.degree, e.field, e.grade]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                              <span className={`text-xs ${mutedCls}`}>
                                {[
                                  e.startDate,
                                  e.endDate || (e.current ? "Present" : ""),
                                ]
                                  .filter(Boolean)
                                  .join(" – ")}
                              </span>
                            </div>
                            <EducationSubjectsList
                              subjects={e.subjects}
                              accentColor={accent}
                              isDark={isDark}
                              className="mt-2"
                            />
                          </div>
                        ))}
                      {key === "certifications" &&
                        data.certifications.map((c) => (
                          <div
                            key={c.id}
                            className="py-2.5 first:pt-0 flex justify-between gap-2"
                          >
                            <strong className={headingCls}>{c.name}</strong>
                            <span className={`text-xs ${mutedCls}`}>
                              {c.issuer}
                            </span>
                          </div>
                        ))}
                      {key === "achievements" &&
                        data.achievements.map((a) => (
                          <div key={a.id} className="py-2.5 first:pt-0">
                            <strong className={headingCls}>{a.title}</strong>
                            {a.description ? ` — ${a.description}` : ""}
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
                  layout="split"
                  headingClassName={headingCls}
                  bodyClassName={bodyCls}
                  mutedClassName={mutedCls}
                  borderClassName={borderCls}
                />
                <TemplateSectionReveal id="contact">
                  <div
                    className={`border-t-2 pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans ${strongBorderCls}`}
                  >
                    <span className="text-base font-bold">
                      {data.contact.headline || "Inquiries & Correspondence"}
                    </span>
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
              layout="split"
              headingClassName={headingCls}
              bodyClassName={bodyCls}
              mutedClassName={mutedCls}
              borderClassName={borderCls}
            />
          )}
        </main>
      </div>
    </div>
  );
}
