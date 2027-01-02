"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  getFontClass,
  getInitials,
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
import { LedgerSkills } from "./skill-sections";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const EXEC_NAV_LABELS: Record<string, string> = {
  summary: "Executive Brief",
  experience: "Leadership",
  achievements: "Honors",
  education: "Education",
  certifications: "Governance",
  skills: "Competencies",
  projects: "Initiatives",
  contact: "Advisory",
};

export function ExecutiveTemplate({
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
  const baseAccent = settings.accentColor || "#92400e";
  const accent = isDark ? readableAccent(baseAccent, "dark") : baseAccent;
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );
  const groupedSkills = useMemo(
    () => groupSkillsByCategory(data.skills),
    [data.skills]
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarSections = sections.filter((k) =>
    ["skills", "education", "certifications"].includes(k)
  );
  const mainSections = sections.filter(
    (k) => !["skills", "education", "certifications"].includes(k)
  );

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 180 ? `${first.slice(0, 177)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-stone-950 text-stone-100"
    : "bg-stone-50 text-stone-900";
  const cardCls = isDark
    ? "bg-stone-900/90 border-stone-800 hover:border-stone-700"
    : "bg-white border-stone-200 hover:border-stone-300 shadow-xs";
  const headingCls = isDark ? "text-stone-50" : "text-stone-950";
  const bodyCls = isDark ? "text-stone-300" : "text-stone-600";
  const mutedCls = isDark ? "text-stone-400" : "text-stone-500";
  const borderCls = isDark ? "border-stone-800" : "border-stone-200";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily === "sans" ? "serif" : settings.fontFamily
      )}`}
    >
      {/* Sticky Boardroom Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-stone-800 bg-stone-950/90"
            : "border-stone-200 bg-stone-50/90"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3 font-sans">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-serif font-bold text-white shadow-sm"
            >
              {getInitials(data.personal.name)}
            </span>
            <span className={`truncate text-sm font-semibold ${headingCls}`}>
              {data.personal.name || "Executive Dossier"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 5).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-stone-300 hover:bg-stone-900 hover:text-white"
                    : "text-stone-600 hover:bg-stone-200/70 hover:text-stone-950"
                }`}
              >
                {EXEC_NAV_LABELS[key] || key}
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
            <a
              href="#contact"
              style={{ backgroundColor: accent }}
              onClick={() => onTrackEvent?.("CONTACT_CLICK", "exec_nav")}
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Briefing
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle executive navigation"
              className={`tpl-mobile-toggle items-center justify-center rounded-md border p-1.5 ${
                isDark
                  ? "border-stone-800 text-stone-200"
                  : "border-stone-300 text-stone-700"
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
              className={`overflow-hidden border-t px-4 py-3 font-sans ${borderCls} ${
                isDark ? "bg-stone-950" : "bg-stone-50"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${cardCls}`}
                  >
                    {EXEC_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Executive Masthead Hero */}
      <section
        id="top"
        className={`relative overflow-hidden border-b-2 ${
          isDark ? "border-stone-800" : "border-stone-900"
        }`}
      >
        <ThemeDoodleBackdrop
          variant="executive"
          accentColor={accent}
          isDark={isDark}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16">
          <div className="tpl-hero-grid">
            <div>
              <HeroFadeUp delay={0.03}>
                <p
                  style={{ color: accent }}
                  className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.22em]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Executive Leadership Profile
                </p>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1
                  className={`mt-3 text-3xl sm:text-5xl font-bold tracking-tight leading-tight ${headingCls}`}
                >
                  {data.personal.name || "Executive Name"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p className={`mt-2 text-lg sm:text-xl ${bodyCls}`}>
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
                <div className="mt-6 flex flex-wrap items-center gap-3 font-sans">
                  <a
                    href={
                      data.experience.length > 0 ? "#experience" : "#summary"
                    }
                    style={{ backgroundColor: accent }}
                    className="group inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5"
                  >
                    Review Leadership Record
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href="#contact"
                    onClick={() => onTrackEvent?.("CONTACT_CLICK", "exec_hero")}
                    className={`inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                      isDark
                        ? "border-stone-700 bg-stone-900 text-stone-100 hover:bg-stone-800"
                        : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                    }`}
                  >
                    Request Briefing
                  </a>
                </div>
              </HeroFadeUp>
            </div>

            {/* Right: Sculpted Organic Portrait & Mandate Dossier Card (Ref Image 4) */}
            <HeroFadeUp delay={0.16}>
              <div
                className={`tpl-card-gleam rounded-2xl border p-6 shadow-sm ${cardCls}`}
              >
                <div className="flex items-center gap-4">
                  {data.personal.profileImage ? (
                    <img
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      style={{
                        borderRadius: "44% 56% 60% 40% / 48% 40% 60% 52%",
                      }}
                      className="h-24 w-24 object-cover border-2 border-stone-300 shadow-md transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div
                      style={{
                        backgroundColor: accent,
                        borderRadius: "44% 56% 60% 40% / 48% 40% 60% 52%",
                      }}
                      className="flex h-22 w-22 h-20 w-20 shrink-0 items-center justify-center text-2xl font-bold text-white shadow-md"
                    >
                      {getInitials(data.personal.name)}
                    </div>
                  )}
                  <div className="min-w-0 font-sans">
                    <div
                      style={{ color: accent }}
                      className="text-[11px] font-bold uppercase tracking-widest"
                    >
                      Board &amp; Advisory Brief
                    </div>
                    <div className={`mt-0.5 truncate font-bold ${headingCls}`}>
                      {data.personal.name || "Executive"}
                    </div>
                    {data.personal.location && (
                      <div
                        className={`mt-1 inline-flex items-center gap-1 text-xs ${mutedCls}`}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {data.personal.location}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`mt-5 pt-4 border-t grid grid-cols-3 gap-2 font-sans text-center ${borderCls}`}
                >
                  <div>
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.experience.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Mandates
                    </div>
                  </div>
                  <div>
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.achievements.length + data.certifications.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Honors
                    </div>
                  </div>
                  <div>
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.skills.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Domains
                    </div>
                  </div>
                </div>
              </div>
            </HeroFadeUp>
          </div>
        </div>

        {/* Ref Image 4: Dark Charcoal Full-Bleed KPI Counter Bar */}
        <div
          className={`border-t font-sans ${
            isDark
              ? "border-stone-800 bg-stone-950/90"
              : "border-stone-800 bg-stone-900 text-stone-100"
          }`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-8 py-5 tpl-stats-grid text-center divide-y sm:divide-y-0 sm:divide-x divide-stone-800">
            <div className="py-1">
              <div
                style={{ color: `color-mix(in srgb, ${accent} 40%, #fde68a)` }}
                className="text-2xl font-bold"
              >
                {data.experience.length}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-stone-400">
                Leadership Roles
              </div>
            </div>
            <div className="py-1">
              <div
                style={{ color: `color-mix(in srgb, ${accent} 40%, #fde68a)` }}
                className="text-2xl font-bold"
              >
                {data.projects.length}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-stone-400">
                Initiatives
              </div>
            </div>
            <div className="py-1">
              <div
                style={{ color: `color-mix(in srgb, ${accent} 40%, #fde68a)` }}
                className="text-2xl font-bold"
              >
                {data.skills.length}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-stone-400">
                Core Domains
              </div>
            </div>
            <div className="py-1">
              <div
                style={{ color: `color-mix(in srgb, ${accent} 40%, #fde68a)` }}
                className="text-2xl font-bold"
              >
                {data.certifications.length + data.achievements.length}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-stone-400">
                Credentials
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Executive Dossier Body */}
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12">
        <div className="tpl-executive-grid">
          {/* Left Rail */}
          <aside className="space-y-6 font-sans">
            <InteractiveCard className={`rounded-xl p-5 border ${cardCls}`}>
              <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
                Contact &amp; Channels
              </h2>
              <ContactBadges
                data={data}
                onTrackEvent={onTrackEvent}
                dark={isDark}
              />
            </InteractiveCard>

            {sidebarSections.map((key, idx) => {
              if (key === "skills") {
                return (
                  <div key={key} id="skills" className="scroll-mt-20">
                    <InteractiveCard
                      index={idx}
                      className={`rounded-xl p-5 border ${cardCls}`}
                    >
                      <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
                        Core Competencies
                      </h2>
                      <LedgerSkills
                        groups={groupedSkills}
                        accentColor={accent}
                        isDark={isDark}
                      />
                    </InteractiveCard>
                  </div>
                );
              }

              if (key === "education") {
                return (
                  <div key={key} id="education" className="scroll-mt-20">
                    <InteractiveCard
                      index={idx}
                      className={`rounded-xl p-5 border ${cardCls}`}
                    >
                      <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
                        Academic Credentials
                      </h2>
                      <div className="space-y-3">
                        {data.education.map((edu) => (
                          <div key={edu.id}>
                            <div
                              className={`flex items-center gap-1.5 text-sm font-semibold ${headingCls}`}
                            >
                              <GraduationCap
                                style={{ color: accent }}
                                className="h-4 w-4 shrink-0"
                              />
                              {edu.institution}
                            </div>
                            <div className={`text-xs mt-0.5 ${bodyCls}`}>
                              {[edu.degree, edu.field, edu.grade]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                            <div className="text-[11px] text-stone-400 mt-0.5">
                              {[
                                edu.startDate,
                                edu.endDate || (edu.current ? "Present" : ""),
                              ]
                                .filter(Boolean)
                                .join(" – ")}
                            </div>
                            <EducationSubjectsList
                              subjects={edu.subjects}
                              accentColor={accent}
                              isDark={isDark}
                              className="mt-2"
                            />
                          </div>
                        ))}
                      </div>
                    </InteractiveCard>
                  </div>
                );
              }

              return (
                <div key={key} id="certifications" className="scroll-mt-20">
                  <InteractiveCard
                    index={idx}
                    className={`rounded-xl p-5 border ${cardCls}`}
                  >
                    <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
                      Board &amp; Certifications
                    </h2>
                    <ul className={`space-y-2 text-xs ${bodyCls}`}>
                      {data.certifications.map((c) => (
                        <li key={c.id} className="flex items-start gap-2">
                          <ShieldCheck
                            style={{ color: accent }}
                            className="h-3.5 w-3.5 mt-0.5 shrink-0"
                          />
                          <span>
                            <strong className={headingCls}>{c.name}</strong>
                            {c.issuer ? ` — ${c.issuer}` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </InteractiveCard>
                </div>
              );
            })}
          </aside>

          {/* Main Executive Column */}
          <main className="space-y-12">
            {mainSections.map((key) => {
              if (key === "summary") {
                return (
                  <TemplateSectionReveal key={key} id="summary">
                    <h2
                      style={{ color: accent }}
                      className="text-xs font-sans font-bold uppercase tracking-widest mb-3"
                    >
                      Executive Brief
                    </h2>
                    <div
                      style={{ borderLeftColor: accent }}
                      className={`rounded-xl border border-l-4 p-6 ${cardCls}`}
                    >
                      <p
                        className={`text-lg leading-relaxed ${
                          isDark ? "text-stone-200" : "text-stone-800"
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
                    <h2
                      style={{ color: accent }}
                      className="text-xs font-sans font-bold uppercase tracking-widest mb-4"
                    >
                      Leadership &amp; Experience
                    </h2>
                    {/* Classic Hairline-Divided Roman Numeral Executive Mandates */}
                    <div className={`divide-y border-y font-sans ${borderCls}`}>
                      {data.experience.map((exp, i) => (
                        <InteractiveCard
                          key={exp.id}
                          index={i}
                          hoverY={-2}
                          className="py-6 transition-colors"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-3">
                              <span
                                style={{ color: accent }}
                                className="font-serif text-base font-bold italic"
                              >
                                {["I.", "II.", "III.", "IV.", "V.", "VI."][i] ||
                                  `${i + 1}.`}
                              </span>
                              <h3
                                className={`font-serif text-xl font-bold ${headingCls}`}
                              >
                                {exp.role}
                              </h3>
                            </div>
                            <span
                              className={`text-xs font-semibold uppercase tracking-wider ${mutedCls}`}
                            >
                              {[
                                exp.startDate,
                                exp.endDate || (exp.current ? "Present" : ""),
                              ]
                                .filter(Boolean)
                                .join(" – ")}
                            </span>
                          </div>
                          {exp.company && (
                            <div
                              className={`mt-1 pl-7 text-sm font-semibold ${bodyCls}`}
                            >
                              {exp.company}
                              {exp.location ? ` · ${exp.location}` : ""}
                            </div>
                          )}
                          {exp.description && (
                            <p
                              className={`mt-3 pl-7 text-sm leading-relaxed ${bodyCls}`}
                            >
                              {exp.description}
                            </p>
                          )}
                          {exp.highlights.length > 0 && (
                            <ul
                              className={`mt-3 pl-7 space-y-1.5 text-sm ${bodyCls}`}
                            >
                              {exp.highlights.map((h, hi) => (
                                <li key={hi} className="flex items-start gap-2">
                                  <CheckCircle2
                                    style={{ color: accent }}
                                    className="h-3.5 w-3.5 mt-1 shrink-0"
                                  />
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </InteractiveCard>
                      ))}
                    </div>
                  </TemplateSectionReveal>
                );
              }

              if (key === "achievements") {
                return (
                  <TemplateSectionReveal key={key} id="achievements">
                    <h2
                      style={{ color: accent }}
                      className="text-xs font-sans font-bold uppercase tracking-widest mb-4"
                    >
                      Key Milestones &amp; Honors
                    </h2>
                    <div className="tpl-grid-2 font-sans">
                      {data.achievements.map((ach, i) => (
                        <InteractiveCard
                          key={ach.id}
                          index={i}
                          className={`rounded-xl p-4 border flex items-start gap-3 ${cardCls}`}
                        >
                          <Award
                            style={{ color: accent }}
                            className="h-5 w-5 shrink-0 mt-0.5"
                          />
                          <div>
                            <div
                              className={`font-semibold text-sm ${headingCls}`}
                            >
                              {ach.title}
                            </div>
                            {ach.description && (
                              <p className={`text-xs mt-1 ${bodyCls}`}>
                                {ach.description}
                              </p>
                            )}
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
                    <h2
                      style={{ color: accent }}
                      className="text-xs font-sans font-bold uppercase tracking-widest mb-4"
                    >
                      Strategic Initiatives
                    </h2>
                    <div className="space-y-4 font-sans">
                      {data.projects.map((p, i) => (
                        <InteractiveCard
                          key={p.id}
                          index={i}
                          className={`rounded-xl p-5 border ${cardCls}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className={`font-bold ${headingCls}`}>
                              {p.name}
                            </div>
                            {(p.liveUrl || p.repoUrl) && (
                              <a
                                href={p.liveUrl || p.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onTrackEvent?.("PROJECT_CLICK", p.name)
                                }
                                style={{ color: accent }}
                                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                              >
                                Details <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                          {p.description && (
                            <p className={`text-sm mt-1.5 ${bodyCls}`}>
                              {p.description}
                            </p>
                          )}
                          <HighlightList
                            items={p.highlights}
                            accentColor={accent}
                            className={`${bodyCls}`}
                          />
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
                    layout="cards"
                    cardClassName={cardCls}
                    headingClassName={headingCls}
                    bodyClassName={bodyCls}
                  />
                  <TemplateSectionReveal id="contact">
                    <div
                      className={`font-sans rounded-xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardCls}`}
                    >
                      <div>
                        <div
                          style={{ color: accent }}
                          className="text-xs font-bold uppercase tracking-widest"
                        >
                          Advisory &amp; Correspondence
                        </div>
                        <p
                          className={`mt-1 text-base font-semibold ${headingCls}`}
                        >
                          {data.contact.headline ||
                            "Available for executive leadership & board advisory."}
                        </p>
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
            {!mainSections.includes("contact") && (
              <OptionalPortfolioSections
                data={data}
                accentColor={accent}
                isDark={isDark}
                layout="cards"
                cardClassName={cardCls}
                headingClassName={headingCls}
                bodyClassName={bodyCls}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
