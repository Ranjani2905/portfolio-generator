"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Layers,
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
  SwissSkillMatrix,
  ThemeDoodleBackdrop,
} from "./template-visuals";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const SECTION_NAV_TITLES: Record<string, string> = {
  summary: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  education: "Education",
  certifications: "Credentials",
  achievements: "Honors",
  contact: "Contact",
};

export function MinimalProfessionalTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const accent = settings.accentColor || "#1e293b";
  const { isDark: isDarkBg, toggleTheme } = useTemplateTheme(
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

  const [selectedSkillCategory, setSelectedSkillCategory] =
    useState<string>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleSkillGroups =
    selectedSkillCategory === "All"
      ? groupedSkills
      : groupedSkills.filter(([cat]) => cat === selectedSkillCategory);

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const firstSentence = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return firstSentence.length > 180
      ? `${firstSentence.slice(0, 177)}...`
      : firstSentence;
  }, [data.summary]);

  const primaryCtaTarget = data.projects.length > 0 ? "#projects" : "#experience";
  const primaryCtaLabel =
    data.projects.length > 0 ? "View Selected Work" : "Explore Experience";

  const surfaceClass = isDarkBg
    ? "bg-slate-950 text-slate-100"
    : settings.backgroundStyle === "subtle"
      ? "bg-slate-50 text-slate-900"
      : "bg-white text-slate-900";

  const cardSurface = isDarkBg
    ? "bg-slate-900/80 border-slate-800 hover:border-slate-700"
    : "bg-white border-slate-200/90 hover:border-slate-300";

  const mutedText = isDarkBg ? "text-slate-400" : "text-slate-500";
  const bodyText = isDarkBg ? "text-slate-300" : "text-slate-600";
  const headingText = isDarkBg ? "text-white" : "text-slate-950";
  const dividerBorder = isDarkBg ? "border-slate-800" : "border-slate-200";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${surfaceClass} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky Minimal Navigation Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDarkBg
            ? "border-slate-800/90 bg-slate-950/85"
            : "border-slate-200/80 bg-white/85"
        }`}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-sm"
            >
              {getInitials(data.personal.name)}
            </span>
            <span
              className={`truncate text-sm font-semibold tracking-tight ${headingText}`}
            >
              {data.personal.name || "Your Name"}
            </span>
          </a>

          {/* Desktop / Tablet Navigation Links */}
          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 6).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDarkBg
                    ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {SECTION_NAV_TITLES[key] || key}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggleButton
              isDark={isDarkBg}
              onToggle={toggleTheme}
              accentColor={accent}
            />
            {showResumeDownload && (
              <div className="hidden sm:block">
                <ResumePrintButton
                  accentColor={accent}
                  dark={isDarkBg}
                  onTrackEvent={onTrackEvent}
                />
              </div>
            )}
            <a
              href="#contact"
              style={{ backgroundColor: accent }}
              onClick={() => onTrackEvent?.("CONTACT_CLICK", "hero_nav")}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Connect
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle section menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
                isDarkBg
                  ? "border-slate-700 text-slate-200 hover:bg-slate-800"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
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

        {/* Mobile Dropdown Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className={`overflow-hidden border-t px-4 py-3 ${
                isDarkBg
                  ? "border-slate-800 bg-slate-950"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      isDarkBg
                        ? "border-slate-800 bg-slate-900 text-slate-200"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {SECTION_NAV_TITLES[key] || key}
                  </a>
                ))}
                {showResumeDownload && (
                  <ResumePrintButton
                    accentColor={accent}
                    dark={isDarkBg}
                    onTrackEvent={onTrackEvent}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Architectural Hero Section */}
      <section
        id="top"
        className={`relative overflow-hidden border-b ${dividerBorder}`}
      >
        <ThemeDoodleBackdrop
          variant="minimal"
          accentColor={accent}
          isDark={isDarkBg}
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-8 py-12 sm:py-16">
          <div className="tpl-hero-grid">
            {/* Hero Left Column */}
            <div>
              <HeroFadeUp delay={0.03}>
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                    isDarkBg
                      ? "border-slate-800 bg-slate-900/90 text-slate-300"
                      : "border-slate-200 bg-white/90 text-slate-700 shadow-xs"
                  }`}
                >
                  <span
                    style={{ backgroundColor: accent }}
                    className="h-2 w-2 rounded-full animate-pulse"
                  />
                  <span>
                    {data.contact.availability || "Portfolio · Verified Profile"}
                  </span>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1
                  className={`mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] ${headingText}`}
                >
                  {data.personal.name || "Your Name"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p
                    style={{ color: isDarkBg ? "#94a3b8" : accent }}
                    className="mt-2.5 text-base sm:text-xl font-semibold tracking-tight"
                  >
                    {data.personal.title}
                  </p>
                </HeroFadeUp>
              )}

              {leadExcerpt && (
                <HeroFadeUp delay={0.19}>
                  <p
                    className={`mt-4 max-w-2xl text-sm sm:text-base leading-relaxed ${bodyText}`}
                  >
                    {leadExcerpt}
                  </p>
                </HeroFadeUp>
              )}

              <HeroFadeUp delay={0.24}>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {(data.projects.length > 0 || data.experience.length > 0) && (
                    <a
                      href={primaryCtaTarget}
                      style={{ backgroundColor: accent }}
                      className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
                    >
                      {primaryCtaLabel}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={() => onTrackEvent?.("CONTACT_CLICK", "hero_cta")}
                    className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                      isDarkBg
                        ? "border-slate-700 bg-slate-900 text-white hover:bg-slate-800"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    Get in Touch
                  </a>
                  {showResumeDownload && (
                    <ResumePrintButton
                      accentColor={accent}
                      dark={isDarkBg}
                      onTrackEvent={onTrackEvent}
                    />
                  )}
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.29}>
                <div className="mt-6">
                  <ContactBadges
                    data={data}
                    onTrackEvent={onTrackEvent}
                    dark={isDarkBg}
                  />
                </div>
              </HeroFadeUp>
            </div>

            {/* Hero Right Column: Executive Profile Card */}
            <HeroFadeUp delay={0.16}>
              <div
                className={`rounded-2xl border p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-md ${cardSurface}`}
              >
                <div className="flex items-center gap-4">
                  {data.personal.profileImage ? (
                    <img
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border border-slate-200/80 shadow-sm"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: accent }}
                      className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl text-xl sm:text-2xl font-bold text-white shadow-sm"
                    >
                      {getInitials(data.personal.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}
                    >
                      Profile Brief
                    </div>
                    <div className={`mt-0.5 truncate text-base font-bold ${headingText}`}>
                      {data.personal.name || "Your Name"}
                    </div>
                    {data.personal.location && (
                      <div
                        className={`mt-1 inline-flex items-center gap-1 text-xs ${mutedText}`}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{data.personal.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fact-grounded Snapshot Stats */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div
                    className={`rounded-xl border p-3 ${
                      isDarkBg
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-100 bg-slate-50/80"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <Briefcase className="h-3.5 w-3.5" style={{ color: accent }} />
                      Roles
                    </div>
                    <div className={`mt-1 text-lg font-bold ${headingText}`}>
                      {data.experience.length}
                    </div>
                  </div>
                  <div
                    className={`rounded-xl border p-3 ${
                      isDarkBg
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-100 bg-slate-50/80"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <FolderGit2 className="h-3.5 w-3.5" style={{ color: accent }} />
                      Projects
                    </div>
                    <div className={`mt-1 text-lg font-bold ${headingText}`}>
                      {data.projects.length}
                    </div>
                  </div>
                  <div
                    className={`rounded-xl border p-3 ${
                      isDarkBg
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-100 bg-slate-50/80"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <Layers className="h-3.5 w-3.5" style={{ color: accent }} />
                      Skills
                    </div>
                    <div className={`mt-1 text-lg font-bold ${headingText}`}>
                      {data.skills.length}
                    </div>
                  </div>
                  <div
                    className={`rounded-xl border p-3 ${
                      isDarkBg
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-100 bg-slate-50/80"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <ShieldCheck className="h-3.5 w-3.5" style={{ color: accent }} />
                      Credentials
                    </div>
                    <div className={`mt-1 text-lg font-bold ${headingText}`}>
                      {data.certifications.length + data.education.length}
                    </div>
                  </div>
                </div>
              </div>
            </HeroFadeUp>
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <main className="mx-auto max-w-5xl px-4 sm:px-8 py-12 sm:py-16 space-y-14 sm:space-y-16">
        {sections.map((key, idx) => {
          const sectionNum = String(idx + 1).padStart(2, "0");

          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      About
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Executive overview
                    </p>
                  </div>
                  <div
                    style={{ borderLeftColor: accent }}
                    className={`rounded-2xl border p-5 sm:p-7 border-l-4 ${cardSurface}`}
                  >
                    <p
                      className={`text-sm sm:text-base leading-relaxed ${
                        isDarkBg ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {data.summary}
                    </p>
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "experience") {
            return (
              <TemplateSectionReveal key={key} id="experience">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Experience
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Career progression &amp; impact
                    </p>
                  </div>

                  {/* Ref Image 5: Clean 2x2 Elevated Card Grid */}
                  <div className="tpl-grid-2">
                    {data.experience.map((exp, i) => {
                      const period = [
                        exp.startDate,
                        exp.endDate || (exp.current ? "Present" : ""),
                      ]
                        .filter(Boolean)
                        .join(" – ");
                      return (
                        <InteractiveCard
                          key={exp.id}
                          index={i}
                          className={`group tpl-card-gleam rounded-2xl border p-5 transition-all duration-300 shadow-xs hover:shadow-md ${cardSurface}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`text-sm sm:text-base font-bold ${headingText}`}>
                              {exp.role}
                            </h3>
                            {period && (
                              <span
                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                  isDarkBg
                                    ? "border-slate-700 bg-slate-950 text-slate-300"
                                    : "border-slate-200 bg-slate-50 text-slate-600"
                                }`}
                              >
                                {period}
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex items-center gap-2.5">
                            <span
                              style={{
                                backgroundColor: `${accent}16`,
                                color: accent,
                              }}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                            >
                              <Briefcase className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              {exp.company && (
                                <div className={`truncate text-xs font-bold ${headingText}`}>
                                  {exp.company}
                                </div>
                              )}
                              {exp.location && (
                                <div className={`truncate text-[11px] ${mutedText}`}>
                                  {exp.location}
                                </div>
                              )}
                            </div>
                          </div>

                          {exp.description && (
                            <p className={`mt-3 text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                              {exp.description}
                            </p>
                          )}

                          {exp.highlights.length > 0 && (
                            <ul className="mt-2.5 space-y-1">
                              {exp.highlights.slice(0, 2).map((h, hi) => (
                                <li
                                  key={hi}
                                  className={`flex items-start gap-1.5 text-xs ${mutedText}`}
                                >
                                  <CheckCircle2
                                    style={{ color: accent }}
                                    className="h-3.5 w-3.5 shrink-0 mt-0.5"
                                  />
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </InteractiveCard>
                      );
                    })}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Core Skills
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Grouped capabilities
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Interactive Category Filter */}
                    {groupedSkills.length > 1 && (
                      <div className="no-print flex flex-wrap gap-1.5">
                        {["All", ...groupedSkills.map(([cat]) => cat)].map(
                          (cat) => {
                            const active = selectedSkillCategory === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedSkillCategory(cat)}
                                style={
                                  active ? { backgroundColor: accent } : undefined
                                }
                                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                  active
                                    ? "text-white shadow-sm"
                                    : isDarkBg
                                      ? "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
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

                    {/* Ref Image 5: Clean Swiss 4-column % skill cards + 01..04 Disciplines Strip */}
                    <SwissSkillMatrix
                      skills={visibleSkillGroups.flatMap(([, list]) => list)}
                      accentColor={accent}
                      isDark={isDarkBg}
                    />

                    {groupedSkills.length > 1 && (
                      <div className="pt-4">
                        <div className={`text-[11px] font-bold uppercase tracking-widest mb-3 ${mutedText}`}>
                          Disciplines &amp; Focus Areas
                        </div>
                        <div className="tpl-grid-4">
                          {groupedSkills.slice(0, 4).map(([cat, list], idx) => (
                            <div
                              key={cat}
                              className={`rounded-2xl border p-4 transition-all hover:-translate-y-0.5 ${cardSurface}`}
                            >
                              <span
                                style={{ color: accent }}
                                className="font-mono text-sm font-black"
                              >
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className={`mt-1.5 text-sm font-bold ${headingText}`}>
                                {cat}
                              </div>
                              <div className={`mt-1 text-[11px] line-clamp-2 ${mutedText}`}>
                                {list.map((s) => s.name).join(" · ")}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Selected Projects
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Architecture &amp; delivery
                    </p>
                  </div>

                  <div className="tpl-grid-2">
                    {data.projects.map((proj, i) => (
                      <InteractiveCard
                        key={proj.id}
                        index={i}
                        className={`group tpl-card-gleam flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-300 shadow-xs hover:shadow-lg ${cardSurface}`}
                      >
                        <div>
                          {/* Browser Window Chrome Header */}
                          <div
                            className={`flex items-center justify-between border-b px-4 py-2 ${dividerBorder} ${
                              isDarkBg ? "bg-slate-950/60" : "bg-slate-50/90"
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-slate-300" />
                              <span className="h-2 w-2 rounded-full bg-slate-300" />
                              <span className="h-2 w-2 rounded-full bg-slate-300" />
                            </div>
                            <span className={`font-mono text-[10px] ${mutedText}`}>
                              project-{String(i + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <div className="p-5">
                          {proj.imageUrl && (
                            <div className="mb-4 overflow-hidden rounded-xl border border-slate-200/70">
                              <img
                                src={proj.imageUrl}
                                alt={proj.name}
                                className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                          )}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`text-base font-bold ${headingText}`}>
                              {proj.name}
                            </h3>
                            <div className="flex items-center gap-2 shrink-0">
                              {proj.liveUrl && (
                                <a
                                  href={proj.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() =>
                                    onTrackEvent?.("PROJECT_CLICK", proj.name)
                                  }
                                  style={{ color: accent }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold transition hover:bg-slate-50"
                                >
                                  Live
                                  <ArrowUpRight className="h-3 w-3" />
                                </a>
                              )}
                              {proj.repoUrl && (
                                <a
                                  href={proj.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() =>
                                    onTrackEvent?.("PROJECT_CLICK", proj.name)
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                                    isDarkBg
                                      ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                                      : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                                  }`}
                                >
                                  <Code2 className="h-3 w-3" />
                                  Code
                                </a>
                              )}
                            </div>
                          </div>

                          {proj.description && (
                            <p
                              className={`mt-2.5 text-sm leading-relaxed ${bodyText}`}
                            >
                              {proj.description}
                            </p>
                          )}

                          {proj.highlights.length > 0 && (
                            <ul className="mt-2.5 space-y-1">
                              {proj.highlights.slice(0, 3).map((hl, hi) => (
                                <li
                                  key={hi}
                                  className={`text-xs leading-relaxed ${mutedText}`}
                                >
                                  • {hl}
                                </li>
                              ))}
                            </ul>
                          )}
                          </div>
                        </div>

                        {proj.technologies.length > 0 && (
                          <div
                            className={`px-5 pb-4 pt-3 border-t flex flex-wrap gap-1.5 ${
                              isDarkBg ? "border-slate-800" : "border-slate-100"
                            }`}
                          >
                            {proj.technologies.map((tech, idx2) => (
                              <span
                                key={idx2}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                  isDarkBg
                                    ? "border-slate-800 bg-slate-950 text-slate-300"
                                    : "border-slate-200 bg-slate-50 text-slate-700"
                                }`}
                              >
                                <SkillGlyph name={tech} className="h-2.5 w-2.5" style={{ color: accent }} />
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </InteractiveCard>
                    ))}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "education") {
            return (
              <TemplateSectionReveal key={key} id="education">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Education
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Academic background
                    </p>
                  </div>

                  {/* Clean Structured Horizontal Academic Ledger Rows */}
                  <div
                    className={`divide-y rounded-2xl border ${dividerBorder} ${cardSurface}`}
                  >
                    {data.education.map((edu) => (
                      <div
                        key={edu.id}
                        className="p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <span
                              style={{ backgroundColor: `${accent}16`, color: accent }}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                            >
                              <GraduationCap className="h-5 w-5" />
                            </span>
                            <div>
                              <div className={`text-sm sm:text-base font-bold ${headingText}`}>
                                {[edu.degree, edu.field].filter(Boolean).join(" · ")}
                              </div>
                              <div className={`text-xs sm:text-sm ${bodyText}`}>
                                {edu.institution}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 font-mono text-xs">
                            {edu.grade && (
                              <span
                                style={{ color: accent, borderColor: `${accent}44` }}
                                className="rounded-lg border px-2.5 py-1 font-bold"
                              >
                                {edu.grade}
                              </span>
                            )}
                            {(edu.startDate || edu.endDate || edu.current) && (
                              <span className={mutedText}>
                                {[
                                  edu.startDate,
                                  edu.endDate || (edu.current ? "Present" : ""),
                                ]
                                  .filter(Boolean)
                                  .join(" – ")}
                              </span>
                            )}
                          </div>
                        </div>
                        <EducationSubjectsList
                          subjects={edu.subjects}
                          accentColor={accent}
                          isDark={isDarkBg}
                          className="mt-3 pl-[54px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications") {
            return (
              <TemplateSectionReveal key={key} id="certifications">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Certifications
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Verified credentials
                    </p>
                  </div>

                  <div className="tpl-grid-2">
                    {data.certifications.map((cert, i) => (
                      <InteractiveCard
                        key={cert.id}
                        index={i}
                        className={`rounded-2xl border p-4 transition-all duration-200 ${cardSurface}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className={`text-sm font-bold ${headingText}`}>
                              {cert.name}
                            </div>
                            {cert.issuer && (
                              <div className={`mt-0.5 text-xs ${mutedText}`}>
                                {cert.issuer}
                              </div>
                            )}
                          </div>
                          {cert.date && (
                            <span className={`text-xs font-mono ${mutedText}`}>
                              {cert.date}
                            </span>
                          )}
                        </div>
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: accent }}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          >
                            Verify Credential <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </InteractiveCard>
                    ))}
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "achievements") {
            return (
              <TemplateSectionReveal key={key} id="achievements">
                <div className="tpl-split-section items-start">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-mono font-bold"
                    >
                      {sectionNum}
                    </span>
                    <h2
                      className={`mt-1 text-lg font-bold tracking-tight ${headingText}`}
                    >
                      Achievements
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Awards &amp; recognition
                    </p>
                  </div>

                  <div className="space-y-3">
                    {data.achievements.map((ach, i) => (
                      <InteractiveCard
                        key={ach.id}
                        index={i}
                        className={`flex items-start gap-3 rounded-2xl border p-4 transition-all duration-200 ${cardSurface}`}
                      >
                        <Award
                          style={{ color: accent }}
                          className="h-4 w-4 mt-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className={`text-sm font-bold ${headingText}`}>
                              {ach.title}
                            </span>
                            {ach.date && (
                              <span className={`text-xs font-mono ${mutedText}`}>
                                {ach.date}
                              </span>
                            )}
                          </div>
                          {ach.description && (
                            <p className={`mt-1 text-xs leading-relaxed ${bodyText}`}>
                              {ach.description}
                            </p>
                          )}
                        </div>
                      </InteractiveCard>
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
                isDark={isDarkBg}
                layout="split"
                cardClassName={cardSurface}
                headingClassName={headingText}
                bodyClassName={bodyText}
                mutedClassName={mutedText}
                borderClassName={dividerBorder}
              />
              <TemplateSectionReveal id="contact">
                <div
                  className={`rounded-3xl border p-6 sm:p-10 transition-all duration-300 ${
                    isDarkBg
                      ? "border-slate-800 bg-slate-900"
                      : "border-slate-200 bg-slate-50/80"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="max-w-lg">
                      <span
                        style={{ color: accent }}
                        className="text-xs font-mono font-bold uppercase tracking-wider"
                      >
                        {sectionNum} · Contact
                      </span>
                      <h2
                        className={`mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}
                      >
                        {data.contact.headline || "Let's build something meaningful"}
                      </h2>
                      {data.contact.availability && (
                        <p className={`mt-2 text-sm ${bodyText}`}>
                          {data.contact.availability}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-start md:items-end gap-3">
                      {data.personal.email && (
                        <a
                          href={`mailto:${data.personal.email}`}
                          onClick={() => onTrackEvent?.("CONTACT_CLICK", "email_cta")}
                          style={{ backgroundColor: accent }}
                          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                        >
                          Send an Email <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      <ContactBadges
                        data={data}
                        onTrackEvent={onTrackEvent}
                        dark={isDarkBg}
                      />
                    </div>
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
            isDark={isDarkBg}
            layout="split"
            cardClassName={cardSurface}
            headingClassName={headingText}
            bodyClassName={bodyText}
            mutedClassName={mutedText}
            borderClassName={dividerBorder}
          />
        )}
      </main>
    </div>
  );
}
