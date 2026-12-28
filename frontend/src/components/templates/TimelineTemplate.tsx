"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CircleDot,
  ExternalLink,
  MapPin,
  Menu,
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

const TIMELINE_NAV_LABELS: Record<string, string> = {
  summary: "Overview",
  experience: "Career",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certs",
  achievements: "Milestones",
  contact: "Connect",
};

export function TimelineTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const accent = settings.accentColor || "#2563eb";
  const { isDark, toggleTheme } = useTemplateTheme(
    false,
    settings,
    themeMode,
    onToggleTheme
  );
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );

  const [timelineFilter, setTimelineFilter] = useState<
    "all" | "career" | "academic"
  >("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 165 ? `${first.slice(0, 162)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-slate-950 text-slate-100"
    : "bg-white text-slate-900";
  const headingCls = isDark ? "text-white" : "text-slate-950";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const mutedCls = isDark ? "text-slate-400" : "text-slate-500";
  const cardCls = isDark
    ? "bg-slate-900 border-slate-800 hover:border-slate-700"
    : "bg-slate-50/80 border-slate-200/80 hover:border-slate-300";
  const borderCls = isDark ? "border-slate-800" : "border-slate-200";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky Milestone Navigation */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-slate-800 bg-slate-950/90"
            : "border-slate-200 bg-white/90"
        }`}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            >
              {getInitials(data.personal.name)}
            </span>
            <span className={`truncate text-sm font-bold ${headingCls}`}>
              {data.personal.name || "Career Timeline"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 5).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-slate-300 hover:bg-slate-900 hover:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {TIMELINE_NAV_LABELS[key] || key}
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
              aria-label="Toggle timeline menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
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
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={`overflow-hidden border-t px-4 py-3 ${borderCls} ${
                isDark ? "bg-slate-950" : "bg-white"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${cardCls}`}
                  >
                    {TIMELINE_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Chronological Overview Hero */}
      <section
        id="top"
        className={`relative overflow-hidden border-b ${borderCls}`}
      >
        <ThemeDoodleBackdrop
          variant="timeline"
          accentColor={accent}
          isDark={isDark}
        />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-8 py-12 sm:py-14">
          <HeroFadeUp delay={0.03}>
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
              <Calendar style={{ color: accent }} className="h-3.5 w-3.5" />
              <span>
                Chronological Record ·{" "}
                {data.experience.length + data.education.length} Milestones
              </span>
            </div>
          </HeroFadeUp>

          <HeroFadeUp delay={0.09}>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-5">
              {data.personal.profileImage ? (
                <img
                  src={data.personal.profileImage}
                  alt={data.personal.name}
                  className="h-20 w-20 rounded-full object-cover border-2"
                  style={{ borderColor: accent }}
                />
              ) : (
                <div
                  style={{ backgroundColor: accent }}
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white shadow-md"
                >
                  {getInitials(data.personal.name)}
                </div>
              )}
              <div>
                <h1
                  className={`text-3xl sm:text-4xl font-bold tracking-tight ${headingCls}`}
                >
                  {data.personal.name || "Career Timeline"}
                </h1>
                {data.personal.title && (
                  <p
                    style={{ color: accent }}
                    className="mt-1 text-base sm:text-lg font-semibold"
                  >
                    {data.personal.title}
                  </p>
                )}
                {data.personal.location && (
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-xs ${mutedCls}`}
                  >
                    <MapPin className="h-3 w-3" />
                    {data.personal.location}
                  </div>
                )}
              </div>
            </div>
          </HeroFadeUp>

          {leadExcerpt && (
            <HeroFadeUp delay={0.14}>
              <p className={`mt-4 max-w-2xl text-sm sm:text-base ${bodyCls}`}>
                {leadExcerpt}
              </p>
            </HeroFadeUp>
          )}

          <HeroFadeUp delay={0.19}>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#experience"
                  style={{ backgroundColor: accent }}
                  className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
                >
                  Follow Timeline
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
                <ContactBadges
                  data={data}
                  onTrackEvent={onTrackEvent}
                  dark={isDark}
                />
              </div>

              {/* Interactive Timeline Filter */}
              {(data.experience.length > 0 || data.education.length > 0) && (
                <div
                  className={`no-print inline-flex rounded-xl border p-1 text-xs font-semibold ${cardCls}`}
                >
                  {(
                    [
                      ["all", "All Milestones"],
                      ["career", "Career"],
                      ["academic", "Academic"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTimelineFilter(val)}
                      style={
                        timelineFilter === val
                          ? { backgroundColor: accent }
                          : undefined
                      }
                      className={`rounded-lg px-2.5 py-1 transition ${
                        timelineFilter === val ? "text-white" : mutedCls
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </HeroFadeUp>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 sm:px-8 py-10 sm:py-12 space-y-12">
        {sections.map((key) => {
          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                <div className={`rounded-2xl p-6 border ${cardCls}`}>
                  <p className={`text-base leading-relaxed ${bodyCls}`}>
                    {data.summary}
                  </p>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "experience" || key === "education") {
            if (key === "experience" && timelineFilter === "academic") {
              return null;
            }
            if (key === "education" && timelineFilter === "career") {
              return null;
            }
            const isExp = key === "experience";
            return (
              <TemplateSectionReveal key={key} id={key}>
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">
                  {isExp ? "Career Progression" : "Academic Timeline"}
                </h2>
                <div
                  className={`relative border-l-2 pl-7 space-y-6 ml-2 ${borderCls}`}
                >
                  {isExp
                    ? data.experience.map((exp, i) => (
                        <InteractiveCard
                          key={exp.id}
                          index={i}
                          className="relative"
                        >
                          <CircleDot
                            style={{ color: accent }}
                            className={`absolute -left-[37px] top-4 h-4 w-4 ${
                              isDark ? "bg-slate-950" : "bg-white"
                            }`}
                          />
                          <div className={`rounded-2xl border p-5 ${cardCls}`}>
                            <span
                              style={{ color: accent }}
                              className="text-xs font-bold uppercase tracking-wider"
                            >
                              {[
                                exp.startDate,
                                exp.endDate || (exp.current ? "Present" : ""),
                              ]
                                .filter(Boolean)
                                .join(" – ")}
                            </span>
                            <h3 className={`mt-1 text-lg font-bold ${headingCls}`}>
                              {exp.role}
                              {exp.company ? ` · ${exp.company}` : ""}
                            </h3>
                            {exp.description && (
                              <p className={`mt-2 text-sm ${bodyCls}`}>
                                {exp.description}
                              </p>
                            )}
                            {exp.highlights.length > 0 && (
                              <ul
                                className={`mt-2 list-disc pl-4 space-y-1 text-sm ${bodyCls}`}
                              >
                                {exp.highlights.map((h, hi) => (
                                  <li key={hi}>{h}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </InteractiveCard>
                      ))
                    : data.education.map((edu, i) => (
                        <InteractiveCard
                          key={edu.id}
                          index={i}
                          className="relative"
                        >
                          <CircleDot
                            style={{ color: accent }}
                            className={`absolute -left-[37px] top-4 h-4 w-4 ${
                              isDark ? "bg-slate-950" : "bg-white"
                            }`}
                          />
                          <div className={`rounded-2xl border p-5 ${cardCls}`}>
                            <span
                              style={{ color: accent }}
                              className="text-xs font-bold uppercase tracking-wider"
                            >
                              {[
                                edu.startDate,
                                edu.endDate || (edu.current ? "Present" : ""),
                              ]
                                .filter(Boolean)
                                .join(" – ")}
                            </span>
                            <h3 className={`mt-1 text-lg font-bold ${headingCls}`}>
                              {edu.institution}
                            </h3>
                            <p className={`text-sm ${bodyCls}`}>
                              {[edu.degree, edu.field, edu.grade]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            <EducationSubjectsList
                              subjects={edu.subjects}
                              accentColor={accent}
                              isDark={isDark}
                            />
                          </div>
                        </InteractiveCard>
                      ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">
                  Key Projects
                </h2>
                <div className="tpl-grid-2">
                  {data.projects.map((p, i) => (
                    <InteractiveCard
                      key={p.id}
                      index={i}
                      className={`tpl-card-gleam rounded-2xl border p-5 transition-all duration-300 ${cardCls}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`font-bold ${headingCls}`}>{p.name}</h3>
                        {(p.liveUrl || p.repoUrl) && (
                          <a
                            href={p.liveUrl || p.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              onTrackEvent?.("PROJECT_CLICK", p.name)
                            }
                            style={{ color: accent }}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                      <p className={`mt-1.5 text-xs ${bodyCls}`}>
                        {p.description}
                      </p>
                    </InteractiveCard>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">
                  Skills &amp; Domain Stack
                </h2>
                <div className="space-y-3">
                  {groupSkillsByCategory(data.skills).map(([cat, list]) => (
                    <div
                      key={cat}
                      className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-xl border p-3.5 ${cardCls}`}
                    >
                      <span
                        style={{ color: accent }}
                        className="w-32 shrink-0 text-xs font-bold uppercase tracking-wider"
                      >
                        {cat}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {list.map((s) => (
                          <span
                            key={s.id}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                              isDark
                                ? "border-slate-800 bg-slate-950 text-slate-200"
                                : "border-slate-200 bg-slate-50 text-slate-800"
                            }`}
                          >
                            <SkillGlyph
                              name={s.name}
                              className="h-3 w-3"
                              style={{ color: accent }}
                            />
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications" || key === "achievements") {
            return (
              <TemplateSectionReveal key={key} id={key}>
                <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 capitalize">
                  {key}
                </h2>
                <div className="tpl-grid-2">
                  {(key === "certifications"
                    ? data.certifications.map((c) => ({
                        id: c.id,
                        title: c.name,
                        meta: [c.issuer, c.date].filter(Boolean).join(" · "),
                      }))
                    : data.achievements.map((a) => ({
                        id: a.id,
                        title: a.title,
                        meta: [a.issuer, a.date, a.description]
                          .filter(Boolean)
                          .join(" · "),
                      }))
                  ).map((item, idx) => (
                    <InteractiveCard
                      key={item.id}
                      index={idx}
                      className={`tpl-card-gleam rounded-xl border p-4 ${cardCls}`}
                    >
                      <div className={`text-sm font-bold ${headingCls}`}>
                        {item.title}
                      </div>
                      {item.meta && (
                        <div className={`mt-1 text-xs ${mutedCls}`}>
                          {item.meta}
                        </div>
                      )}
                    </InteractiveCard>
                  ))}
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
                layout="timeline"
                cardClassName={cardCls}
                headingClassName={headingCls}
                bodyClassName={bodyCls}
                mutedClassName={mutedCls}
                borderClassName={borderCls}
              />
              <TemplateSectionReveal id="contact">
                <div
                  className={`border-t pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${borderCls}`}
                >
                  <p className={`text-sm font-semibold ${bodyCls}`}>
                    {data.contact.headline}
                  </p>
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
            layout="timeline"
            cardClassName={cardCls}
            headingClassName={headingCls}
            bodyClassName={bodyCls}
            mutedClassName={mutedCls}
            borderClassName={borderCls}
          />
        )}
      </main>
    </div>
  );
}
