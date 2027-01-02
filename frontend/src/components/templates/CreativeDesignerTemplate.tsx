"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Menu,
  Palette,
  Sparkles,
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
import { MarqueeTicker, ThemeDoodleBackdrop } from "./template-visuals";
import { TypeWallSkills } from "./skill-sections";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const CREATIVE_NAV_LABELS: Record<string, string> = {
  summary: "Statement",
  projects: "Works",
  experience: "Collaborations",
  skills: "Craft",
  education: "Education",
  certifications: "Credentials",
  achievements: "Honors",
  contact: "Inquire",
};

export function CreativeDesignerTemplate({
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
  const baseAccent = settings.accentColor || "#e11d48";
  const accent = isDark ? readableAccent(baseAccent, "dark") : baseAccent;
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );
  const groupedSkills = useMemo(
    () => groupSkillsByCategory(data.skills),
    [data.skills]
  );

  const [selectedTechFilter, setSelectedTechFilter] = useState<string>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const projectFilters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const proj of data.projects) {
      for (const tech of proj.technologies) {
        counts.set(tech, (counts.get(tech) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);
  }, [data.projects]);

  const filteredProjects =
    selectedTechFilter === "All"
      ? data.projects
      : data.projects.filter((p) =>
          p.technologies.includes(selectedTechFilter)
        );

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 175 ? `${first.slice(0, 172)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-[#111110] text-stone-100"
    : "bg-[#faf8f5] text-stone-900";
  const cardCls = isDark
    ? "bg-stone-900/90 border-stone-800 hover:border-stone-700"
    : "bg-white border-stone-200/90 hover:border-stone-300 shadow-xs";
  const headingCls = isDark ? "text-stone-50" : "text-stone-950";
  const bodyCls = isDark ? "text-stone-300" : "text-stone-600";
  const mutedCls = isDark ? "text-stone-400" : "text-stone-500";
  const borderCls = isDark ? "border-stone-800" : "border-stone-200/80";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky Studio Navigation Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-stone-800/90 bg-[#111110]/85"
            : "border-stone-200/80 bg-[#faf8f5]/85"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm -rotate-3 transition-transform hover:rotate-0"
            >
              {getInitials(data.personal.name)}
            </span>
            <span
              className={`truncate text-sm font-bold tracking-tight ${headingCls}`}
            >
              {data.personal.name || "Creative Studio"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1 font-sans">
            {sections.slice(0, 6).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-stone-300 hover:bg-stone-800 hover:text-white"
                    : "text-stone-600 hover:bg-stone-200/70 hover:text-stone-950"
                }`}
              >
                {CREATIVE_NAV_LABELS[key] || key}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 font-sans">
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
              onClick={() => onTrackEvent?.("CONTACT_CLICK", "studio_nav")}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Inquire
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle studio menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
                isDark
                  ? "border-stone-800 text-stone-200 hover:bg-stone-900"
                  : "border-stone-200 text-stone-700 hover:bg-stone-100"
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

        {/* Mobile Studio Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className={`overflow-hidden border-t px-4 py-3 font-sans ${borderCls} ${
                isDark ? "bg-[#111110]" : "bg-[#faf8f5]"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                      isDark
                        ? "border-stone-800 bg-stone-900 text-stone-200"
                        : "border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    {CREATIVE_NAV_LABELS[key] || key}
                  </a>
                ))}
                {showResumeDownload && (
                  <ResumePrintButton
                    accentColor={accent}
                    dark={isDark}
                    onTrackEvent={onTrackEvent}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Expressive Studio Hero Section */}
      <section
        id="top"
        className={`relative overflow-hidden border-b ${borderCls}`}
      >
        <ThemeDoodleBackdrop
          variant="creative"
          accentColor={accent}
          isDark={isDark}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16">
          <div className="tpl-hero-grid">
            {/* Hero Left: Expressive Typography */}
            <div>
              <HeroFadeUp delay={0.03}>
                <div className="inline-flex items-center gap-2 font-sans">
                  <span
                    style={{ color: accent }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em]"
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Portfolio / Selected Works
                  </span>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1
                  className={`mt-4 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] ${headingCls}`}
                >
                  {data.personal.name || "Creative Studio"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p
                    style={{ color: accent }}
                    className="mt-3 text-lg sm:text-2xl font-medium italic"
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
                <div className="mt-6 flex flex-wrap items-center gap-3 font-sans">
                  {(data.projects.length > 0 || data.experience.length > 0) && (
                    <a
                      href={
                        data.projects.length > 0 ? "#projects" : "#experience"
                      }
                      style={{ backgroundColor: accent }}
                      className="group inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <span>
                        {data.projects.length > 0
                          ? "Explore Case Studies"
                          : "View Collaborations"}
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={() => onTrackEvent?.("CONTACT_CLICK", "hero_cta")}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                      isDark
                        ? "border-stone-700 bg-stone-900 text-stone-100 hover:bg-stone-800"
                        : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                    }`}
                  >
                    Start a Conversation
                  </a>
                  {showResumeDownload && (
                    <ResumePrintButton
                      accentColor={accent}
                      dark={isDark}
                      onTrackEvent={onTrackEvent}
                    />
                  )}
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.29}>
                <div className="mt-6 font-sans">
                  <ContactBadges
                    data={data}
                    onTrackEvent={onTrackEvent}
                    dark={isDark}
                  />
                </div>
              </HeroFadeUp>
            </div>

            {/* Hero Right: Framed Lookbook Portrait & Studio Snapshot */}
            <HeroFadeUp delay={0.16}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                className={`rounded-3xl border p-6 shadow-lg transition-colors ${cardCls}`}
              >
                <div className="flex items-center justify-between gap-4">
                  {data.personal.profileImage ? (
                    <motion.img
                      whileHover={{ rotate: 0, scale: 1.03 }}
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      className="h-24 w-24 rounded-3xl object-cover shadow-md rotate-2"
                    />
                  ) : (
                    <motion.div
                      whileHover={{ rotate: 0, scale: 1.03 }}
                      style={{ backgroundColor: accent }}
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-bold text-white shadow-md rotate-2"
                    >
                      {getInitials(data.personal.name)}
                    </motion.div>
                  )}

                  <div className="min-w-0 flex-1 font-sans">
                    <div
                      style={{ color: accent }}
                      className="text-[11px] font-bold uppercase tracking-widest"
                    >
                      Studio Dossier
                    </div>
                    <div
                      className={`mt-0.5 truncate text-base font-bold ${headingCls}`}
                    >
                      {data.personal.name || "Creative Studio"}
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
                    {data.contact.availability && (
                      <div
                        className={`mt-2 inline-flex max-w-full items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-medium leading-snug ${
                          isDark
                            ? "bg-stone-800 text-stone-200"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: accent }}
                          className="h-1.5 w-1.5 shrink-0 rounded-full animate-pulse"
                        />
                        <span>{data.contact.availability}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fact-grounded Creative Metrics */}
                <div className="mt-6 grid grid-cols-3 gap-2.5 font-sans text-center">
                  <div
                    className={`rounded-2xl border p-3 ${
                      isDark
                        ? "border-stone-800 bg-stone-950/60"
                        : "border-stone-200/70 bg-[#faf8f5]"
                    }`}
                  >
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.projects.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Works
                    </div>
                  </div>
                  <div
                    className={`rounded-2xl border p-3 ${
                      isDark
                        ? "border-stone-800 bg-stone-950/60"
                        : "border-stone-200/70 bg-[#faf8f5]"
                    }`}
                  >
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.experience.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Roles
                    </div>
                  </div>
                  <div
                    className={`rounded-2xl border p-3 ${
                      isDark
                        ? "border-stone-800 bg-stone-950/60"
                        : "border-stone-200/70 bg-[#faf8f5]"
                    }`}
                  >
                    <div className={`text-lg font-bold ${headingCls}`}>
                      {data.skills.length}
                    </div>
                    <div
                      className={`text-[10px] uppercase tracking-wider ${mutedCls}`}
                    >
                      Craft
                    </div>
                  </div>
                </div>
              </motion.div>
            </HeroFadeUp>
          </div>
        </div>
      </section>

      {/* Ref Image 3: High-contrast Infinite Marquee Ticker */}
      <MarqueeTicker
        items={[
          data.personal.title || "Creative Craft",
          ...groupedSkills.map(([cat]) => cat),
          "Selected Works",
          "Interactive Design",
        ]}
        accentColor={accent}
        isDark={isDark}
      />

      {/* Main Content Sections */}
      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16 space-y-14 sm:space-y-16">
        {sections.map((key) => {
          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                {/* Ref Image 3: High-contrast Inverted Feature Bio Band */}
                <div
                  className={`relative overflow-hidden rounded-3xl p-7 sm:p-10 shadow-xl ${
                    isDark
                      ? "bg-stone-900 border border-stone-800 text-stone-100"
                      : "bg-stone-950 text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: accent }}
                    className="pointer-events-none absolute -top-4 right-8 text-8xl font-serif opacity-20 select-none"
                  >
                    &ldquo;
                  </span>
                  <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-3xl">
                      <span
                        style={{ color: accent }}
                        className="font-sans text-xs font-bold uppercase tracking-[0.2em]"
                      >
                        Who is {data.personal.name || "the Creator"}?
                      </span>
                      <p className="mt-3 text-lg sm:text-2xl leading-relaxed text-stone-100">
                        {data.summary}
                      </p>
                    </div>
                    {data.contact.availability && (
                      <div className="shrink-0 font-sans">
                        <span
                          style={{ backgroundColor: accent }}
                          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-md"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {data.contact.availability}
                        </span>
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
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <span
                      style={{ color: accent }}
                      className="font-sans text-xs font-bold uppercase tracking-[0.2em]"
                    >
                      Curated Showcase
                    </span>
                    <h2
                      className={`mt-1 text-2xl sm:text-3xl font-bold tracking-tight ${headingCls}`}
                    >
                      Featured Case Studies &amp; Projects
                    </h2>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-1.5 font-sans">
                    {projectFilters.length > 1 &&
                      ["All", ...projectFilters].map((filter) => {
                        const active = selectedTechFilter === filter;
                        return (
                          <button
                            key={filter}
                            type="button"
                            onClick={() => setSelectedTechFilter(filter)}
                            style={
                              active ? { backgroundColor: accent } : undefined
                            }
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              active
                                ? "text-white shadow-xs"
                                : isDark
                                  ? "bg-stone-900 border border-stone-800 text-stone-300 hover:border-stone-700"
                                  : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-100"
                            }`}
                          >
                            {filter}
                          </button>
                        );
                      })}
                    <span
                      className={`ml-2 text-xs uppercase tracking-widest ${mutedCls}`}
                    >
                      {filteredProjects.length} works
                    </span>
                  </div>
                </div>

                <div className="tpl-grid-2">
                  {filteredProjects.map((proj, idx) => (
                    <InteractiveCard
                      key={proj.id}
                      index={idx}
                      className={`group tpl-card-gleam rounded-3xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${cardCls}`}
                    >
                      <div>
                        {proj.imageUrl ? (
                          <div className="overflow-hidden">
                            <img
                              src={proj.imageUrl}
                              alt={proj.name}
                              className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        ) : (
                          <div
                            style={{
                              background: `linear-gradient(135deg, ${accent}24, ${accent}08)`,
                            }}
                            className={`h-40 flex items-end justify-between p-6 border-b ${
                              isDark ? "border-stone-800" : "border-stone-100"
                            }`}
                          >
                            <span
                              style={{ color: accent }}
                              className="text-4xl font-bold opacity-45 transition-transform duration-300 group-hover:translate-x-1"
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <Compass
                              style={{ color: accent }}
                              className="h-6 w-6 opacity-35 transition-transform duration-500 group-hover:rotate-45"
                            />
                          </div>
                        )}
                        <div className="p-6">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className={`text-xl font-bold ${headingCls}`}>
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
                                style={{ backgroundColor: accent }}
                                aria-label={`Open ${proj.name}`}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12"
                              >
                                <ArrowUpRight className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                          {proj.description && (
                            <p
                              className={`mt-3 font-sans text-sm leading-relaxed ${bodyCls}`}
                            >
                              {proj.description}
                            </p>
                          )}
                          <HighlightList
                            items={proj.highlights}
                            accentColor={accent}
                            className={`font-sans ${bodyCls}`}
                          />
                        </div>
                      </div>

                      {proj.technologies.length > 0 && (
                        <div className="px-6 pb-6 pt-1 flex flex-wrap gap-1.5 font-sans">
                          {proj.technologies.map((t, i) => (
                            <span
                              key={i}
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                isDark
                                  ? "bg-stone-800 text-stone-200"
                                  : "bg-stone-100 text-stone-700"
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

          if (key === "experience") {
            return (
              <TemplateSectionReveal key={key} id="experience">
                <div className="mb-6">
                  <span
                    style={{ color: accent }}
                    className="font-sans text-xs font-bold uppercase tracking-[0.2em]"
                  >
                    Studio Record
                  </span>
                  <h2
                    className={`mt-1 text-2xl sm:text-3xl font-bold tracking-tight ${headingCls}`}
                  >
                    Experience &amp; Collaborations
                  </h2>
                </div>

                {/* Alternating Numbered Editorial Studio Strips */}
                <div className="space-y-4 font-sans">
                  {data.experience.map((exp, i) => (
                    <InteractiveCard
                      key={exp.id}
                      index={i}
                      className={`tpl-card-gleam rounded-3xl border p-6 transition-all duration-300 ${cardCls}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <span
                            style={{ color: accent }}
                            className="font-serif text-3xl font-black italic opacity-75 leading-none"
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <h3 className={`text-lg font-bold ${headingCls}`}>
                              {exp.role}
                            </h3>
                            <div
                              className={`text-xs font-semibold mt-0.5 ${mutedCls}`}
                            >
                              {[exp.company, exp.location]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            borderColor: `${accent}44`,
                            color: accent,
                          }}
                          className="self-start sm:self-center rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
                        >
                          {[
                            exp.startDate,
                            exp.endDate || (exp.current ? "Present" : ""),
                          ]
                            .filter(Boolean)
                            .join(" – ")}
                        </span>
                      </div>
                      {exp.description && (
                        <p
                          className={`mt-3 text-sm leading-relaxed sm:pl-11 ${bodyCls}`}
                        >
                          {exp.description}
                        </p>
                      )}
                      <HighlightList
                        items={exp.highlights}
                        accentColor={accent}
                        className={`font-sans sm:pl-11 ${bodyCls}`}
                      />
                    </InteractiveCard>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <div className="mb-6">
                  <span
                    style={{ color: accent }}
                    className="font-sans text-xs font-bold uppercase tracking-[0.2em]"
                  >
                    How I Bring Ideas to Life
                  </span>
                  <h2
                    className={`mt-1 text-2xl sm:text-3xl font-bold tracking-tight ${headingCls}`}
                  >
                    Capabilities &amp; Craft
                  </h2>
                </div>

                <TypeWallSkills
                  groups={groupedSkills}
                  accentColor={accent}
                  isDark={isDark}
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "education") {
            return (
              <TemplateSectionReveal key={key} id="education">
                <div className="mb-5">
                  <span
                    style={{ color: accent }}
                    className="font-sans text-xs font-bold uppercase tracking-[0.2em]"
                  >
                    Studio Foundations
                  </span>
                  <h2
                    className={`mt-1 text-2xl sm:text-3xl font-bold tracking-tight ${headingCls}`}
                  >
                    Education
                  </h2>
                </div>
                <div className="tpl-grid-2 font-sans">
                  {data.education.map((edu, i) => (
                    <InteractiveCard
                      key={edu.id}
                      index={i}
                      className={`tpl-card-gleam rounded-2xl border p-5 ${cardCls}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <GraduationCap
                          style={{ color: accent }}
                          className="h-5 w-5"
                        />
                        {edu.grade && (
                          <span
                            style={{ backgroundColor: accent }}
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                          >
                            {edu.grade}
                          </span>
                        )}
                      </div>
                      <div className={`mt-3 text-base font-bold ${headingCls}`}>
                        {[edu.degree, edu.field].filter(Boolean).join(" · ")}
                      </div>
                      <div className={`mt-1 text-xs ${mutedCls}`}>
                        {edu.institution} ·{" "}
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
                      />
                    </InteractiveCard>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications" || key === "achievements") {
            return (
              <TemplateSectionReveal key={key} id={key}>
                <InteractiveCard
                  className={`rounded-2xl p-6 border tpl-card-gleam ${cardCls}`}
                >
                  <div className="flex items-center gap-2 mb-4">
                    {key === "certifications" ? (
                      <Award style={{ color: accent }} className="h-5 w-5" />
                    ) : (
                      <Sparkles style={{ color: accent }} className="h-5 w-5" />
                    )}
                    <h2
                      className={`text-lg font-bold capitalize ${headingCls}`}
                    >
                      {key === "certifications"
                        ? "Workshops & Credentials"
                        : "Honors & Achievements"}
                    </h2>
                  </div>
                  <div className="tpl-grid-2 font-sans">
                    {(key === "certifications"
                      ? data.certifications
                      : data.achievements
                    ).map((item) => {
                      const title = "name" in item ? item.name : item.title;
                      const meta = [item.issuer, item.date]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-4 ${
                            isDark
                              ? "border-stone-800 bg-stone-950/60"
                              : "border-stone-200 bg-[#faf8f5]"
                          }`}
                        >
                          <div className={`text-sm font-bold ${headingCls}`}>
                            {title}
                          </div>
                          {meta && (
                            <div className={`mt-0.5 text-xs ${mutedCls}`}>
                              {meta}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </InteractiveCard>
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
                mutedClassName={mutedCls}
              />
              <TemplateSectionReveal id="contact">
                <div
                  style={{ backgroundColor: accent }}
                  className="relative overflow-hidden rounded-3xl p-8 sm:p-10 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-lg"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-white/15 blur-2xl"
                  />
                  <div className="relative">
                    <h2 className="text-2xl sm:text-3xl font-bold">
                      {data.contact.headline || "Let's create together."}
                    </h2>
                    {data.contact.availability && (
                      <p className="mt-1 font-sans text-sm text-white/85">
                        {data.contact.availability}
                      </p>
                    )}
                  </div>
                  <div className="relative font-sans">
                    <ContactBadges
                      data={data}
                      onTrackEvent={onTrackEvent}
                      dark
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
            mutedClassName={mutedCls}
          />
        )}
      </main>
    </div>
  );
}
