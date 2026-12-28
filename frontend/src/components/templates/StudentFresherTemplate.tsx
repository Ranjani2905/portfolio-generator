"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  GraduationCap,
  MapPin,
  Menu,
  Rocket,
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
  EducationShowcaseGrid,
  SkillGlyph,
  ThemeDoodleBackdrop,
} from "./template-visuals";
import { OptionalPortfolioSections } from "./OptionalPortfolioSections";

const STUDENT_NAV_LABELS: Record<string, string> = {
  summary: "Goal",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
  experience: "Internships",
  certifications: "Certificates",
  achievements: "Awards",
  contact: "Hire Me",
};

export function StudentFresherTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const accent = settings.accentColor || "#0d9488";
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

  const [selectedSkillCat, setSelectedSkillCat] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleSkills =
    selectedSkillCat === "All"
      ? data.skills
      : data.skills.filter(
          (s) => (s.category || "Technical") === selectedSkillCat
        );

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 170 ? `${first.slice(0, 167)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-slate-950 text-slate-100"
    : "bg-teal-50/40 text-slate-900";
  const cardCls = isDark
    ? "bg-slate-900/90 border-slate-800 hover:border-slate-700"
    : "bg-white border-teal-100 hover:border-teal-200 shadow-xs";
  const headingCls = isDark ? "text-white" : "text-slate-900";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const mutedCls = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky Academic Nav Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-slate-800 bg-slate-950/90"
            : "border-teal-100 bg-white/90"
        }`}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
            >
              {getInitials(data.personal.name)}
            </span>
            <span className={`truncate text-sm font-bold ${headingCls}`}>
              {data.personal.name || "Graduate Portfolio"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 6).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-slate-300 hover:bg-slate-900 hover:text-white"
                    : "text-slate-600 hover:bg-teal-50 hover:text-slate-950"
                }`}
              >
                {STUDENT_NAV_LABELS[key] || key}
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
              aria-label="Toggle student menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
                isDark
                  ? "border-slate-800 text-slate-200"
                  : "border-teal-200 text-slate-700"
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
              transition={{ duration: 0.2 }}
              className={`overflow-hidden border-t px-4 py-3 ${
                isDark
                  ? "border-slate-800 bg-slate-950"
                  : "border-teal-100 bg-white"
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
                    {STUDENT_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Vibrant Launchpad Hero Banner */}
      <section
        id="top"
        style={{
          background: `linear-gradient(135deg, ${accent}, #0f766e 60%, #0284c7)`,
        }}
        className="relative overflow-hidden text-white px-4 sm:px-8 py-12 sm:py-16"
      >
        <ThemeDoodleBackdrop
          variant="student"
          accentColor="#ffffff"
          isDark
        />

        <div className="relative mx-auto max-w-5xl">
          <div className="tpl-hero-grid">
            <div>
              <HeroFadeUp delay={0.03}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  Graduate &amp; Early Career Portfolio
                </span>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight">
                  {data.personal.name || "Graduate Name"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p className="mt-2 text-base sm:text-xl text-white/90 font-medium">
                    {data.personal.title}
                  </p>
                </HeroFadeUp>
              )}

              {leadExcerpt && (
                <HeroFadeUp delay={0.19}>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/85 leading-relaxed">
                    {leadExcerpt}
                  </p>
                </HeroFadeUp>
              )}

              <HeroFadeUp delay={0.24}>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={data.projects.length > 0 ? "#projects" : "#education"}
                    className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 shadow-md transition hover:-translate-y-0.5"
                  >
                    {data.projects.length > 0
                      ? "See My Projects"
                      : "Academic Background"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href="#contact"
                    onClick={() => onTrackEvent?.("CONTACT_CLICK", "student_hero")}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Connect With Me
                  </a>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.29}>
                <div className="mt-6">
                  <ContactBadges data={data} onTrackEvent={onTrackEvent} dark />
                </div>
              </HeroFadeUp>
            </div>

            {/* Right: Academic Readiness Card */}
            <HeroFadeUp delay={0.16}>
              <div className="rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md p-5 sm:p-6 shadow-xl">
                <div className="flex items-center gap-4">
                  {data.personal.profileImage ? (
                    <img
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      className="h-18 w-18 h-16 w-16 rounded-2xl object-cover border-2 border-white/50"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-xl font-bold text-white">
                      {getInitials(data.personal.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                      Academic Readiness
                    </div>
                    <div className="mt-0.5 truncate text-base font-bold text-white">
                      {data.education[0]?.degree ||
                        data.personal.title ||
                        "Early Career Talent"}
                    </div>
                    {data.personal.location && (
                      <div className="mt-1 inline-flex items-center gap-1 text-xs text-white/80">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{data.personal.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/15 p-3">
                    <div className="text-[11px] text-white/75">Projects</div>
                    <div className="text-lg font-bold">{data.projects.length}</div>
                  </div>
                  <div className="rounded-xl bg-white/15 p-3">
                    <div className="text-[11px] text-white/75">Skills</div>
                    <div className="text-lg font-bold">{data.skills.length}</div>
                  </div>
                  <div className="rounded-xl bg-white/15 p-3">
                    <div className="text-[11px] text-white/75">Education</div>
                    <div className="text-lg font-bold">{data.education.length}</div>
                  </div>
                  <div className="rounded-xl bg-white/15 p-3">
                    <div className="text-[11px] text-white/75">Certificates</div>
                    <div className="text-lg font-bold">
                      {data.certifications.length}
                    </div>
                  </div>
                </div>
              </div>
            </HeroFadeUp>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 sm:px-8 py-10 sm:py-14 space-y-10">
        {sections.map((key) => {
          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                <div className={`rounded-2xl p-6 border ${cardCls}`}>
                  <h2
                    className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${mutedCls}`}
                  >
                    <BookOpen style={{ color: accent }} className="h-4 w-4" />
                    Career Objective &amp; About Me
                  </h2>
                  <p className={`mt-3 text-base leading-relaxed ${bodyCls}`}>
                    {data.summary}
                  </p>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "education") {
            return (
              <TemplateSectionReveal key={key} id="education">
                <div className="mb-5 text-center">
                  <div
                    style={{ color: accent }}
                    className="text-xs font-bold uppercase tracking-widest"
                  >
                    Academic Foundation
                  </div>
                  <h2 className={`mt-1 text-2xl sm:text-3xl font-bold ${headingCls}`}>
                    Education
                  </h2>
                </div>
                <EducationShowcaseGrid
                  education={data.education}
                  accentColor={accent}
                  isDark={isDark}
                  variant="student"
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <h2
                  className={`flex items-center gap-2 text-lg font-bold mb-4 ${headingCls}`}
                >
                  <Rocket style={{ color: accent }} className="h-5 w-5" />
                  Academic &amp; Personal Projects
                </h2>
                {/* Hackathon Build-Sticker Cards (#01, #02) */}
                <div className="tpl-grid-2">
                  {data.projects.map((proj, i) => (
                    <InteractiveCard
                      key={proj.id}
                      index={i}
                      className={`group tpl-card-gleam rounded-2xl p-6 border-2 border-dashed flex flex-col justify-between transition-all duration-300 ${cardCls}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              style={{ backgroundColor: accent }}
                              className="rounded-md px-2 py-0.5 font-mono text-[10px] font-bold text-white"
                            >
                              #{String(i + 1).padStart(2, "0")}
                            </span>
                            <h3 className={`font-bold ${headingCls}`}>
                              {proj.name}
                            </h3>
                          </div>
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
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        {proj.description && (
                          <p className={`mt-2.5 text-sm leading-relaxed ${bodyCls}`}>
                            {proj.description}
                          </p>
                        )}
                      </div>
                      {proj.technologies.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {proj.technologies.map((t, ti) => (
                            <span
                              key={ti}
                              className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${
                                isDark
                                  ? "bg-slate-800 text-teal-300"
                                  : "bg-teal-50 text-teal-800"
                              }`}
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

          if (key === "skills") {
            const visibleSkillGroups =
              selectedSkillCat === "All"
                ? groupedSkills
                : groupedSkills.filter(([cat]) => cat === selectedSkillCat);

            return (
              <TemplateSectionReveal key={key} id="skills">
                {/* Interactive Campus Folder Tabs + Icon Chip Matrix */}
                <div className={`rounded-2xl border p-6 ${cardCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h2 className={`text-xl font-bold ${headingCls}`}>
                      Technical &amp; Soft Skills
                    </h2>
                    {groupedSkills.length > 1 && (
                      <div className="no-print flex flex-wrap gap-1.5">
                        {["All", ...groupedSkills.map(([cat]) => cat)].map(
                          (cat) => {
                            const active = selectedSkillCat === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedSkillCat(cat)}
                                style={
                                  active ? { backgroundColor: accent } : undefined
                                }
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                  active
                                    ? "text-white shadow-sm"
                                    : isDark
                                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          }
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {visibleSkillGroups
                      .flatMap(([, list]) => list)
                      .map((sk) => (
                        <motion.span
                          key={sk.id}
                          whileHover={{ scale: 1.05, y: -2 }}
                          style={{ borderColor: `${accent}44` }}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition-colors ${
                            isDark
                              ? "bg-slate-950 text-slate-100 hover:border-teal-500/60"
                              : "bg-slate-50/80 text-slate-800 hover:bg-white"
                          }`}
                        >
                          <SkillGlyph
                            name={sk.name}
                            className="h-3.5 w-3.5"
                            style={{ color: accent }}
                          />
                          {sk.name}
                        </motion.span>
                      ))}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "experience") {
            return (
              <TemplateSectionReveal key={key} id="experience">
                <h2 className={`text-xl font-bold mb-4 ${headingCls}`}>
                  Internships &amp; Experience
                </h2>
                <div className="tpl-grid-2">
                  {data.experience.map((exp, i) => (
                    <InteractiveCard
                      key={exp.id}
                      index={i}
                      className={`tpl-card-gleam rounded-2xl border p-5 ${cardCls}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className={`font-bold ${headingCls}`}>{exp.role}</div>
                        <span
                          style={{ backgroundColor: `${accent}16`, color: accent }}
                          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        >
                          {[exp.startDate, exp.endDate || (exp.current ? "Present" : "")]
                            .filter(Boolean)
                            .join(" – ")}
                        </span>
                      </div>
                      {exp.company && (
                        <div className={`mt-1 text-xs font-medium ${mutedCls}`}>
                          {exp.company}
                        </div>
                      )}
                      {exp.description && (
                        <p className={`mt-2.5 text-sm leading-relaxed ${bodyCls}`}>
                          {exp.description}
                        </p>
                      )}
                    </InteractiveCard>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications" || key === "achievements") {
            const items =
              key === "certifications"
                ? data.certifications.map((c) => ({
                    id: c.id,
                    title: c.name,
                    sub: [c.issuer, c.date].filter(Boolean).join(" · "),
                  }))
                : data.achievements.map((a) => ({
                    id: a.id,
                    title: a.title,
                    sub: a.description || [a.issuer, a.date].filter(Boolean).join(" · "),
                  }));

            return (
              <TemplateSectionReveal key={key} id={key}>
                <div className={`rounded-2xl p-6 border ${cardCls}`}>
                  <h2
                    className={`flex items-center gap-2 text-lg font-bold capitalize mb-4 ${headingCls}`}
                  >
                    <Award style={{ color: accent }} className="h-5 w-5" />
                    {key}
                  </h2>
                  <div className="tpl-grid-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3.5 ${
                          isDark ? "border-slate-800 bg-slate-950/60" : "border-slate-100 bg-slate-50"
                        }`}
                      >
                        <div className={`text-sm font-bold ${headingCls}`}>{item.title}</div>
                        {item.sub && <div className={`mt-0.5 text-xs ${mutedCls}`}>{item.sub}</div>}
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
                <div className={`rounded-2xl p-7 text-center border ${cardCls}`}>
                  <h2 className={`text-lg font-bold ${headingCls}`}>
                    {data.contact.headline ||
                      "Open to internships and entry-level roles"}
                  </h2>
                  {data.contact.availability && (
                    <p className={`mt-1 text-xs ${mutedCls}`}>
                      {data.contact.availability}
                    </p>
                  )}
                  <div className="mt-4 flex justify-center">
                    <ContactBadges
                      data={data}
                      onTrackEvent={onTrackEvent}
                      dark={isDark}
                    />
                  </div>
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
  );
}
