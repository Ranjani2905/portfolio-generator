"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
import { GalleryPlateSkills, PlateArt } from "./skill-sections";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const GALLERY_NAV_LABELS: Record<string, string> = {
  projects: "Exhibition",
  summary: "Statement",
  achievements: "Honors",
  experience: "Credits",
  skills: "Mediums",
  education: "Training",
  certifications: "Awards",
  contact: "Commissions",
};

export function VisualShowcaseTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const { isDark, toggleTheme } = useTemplateTheme(
    true,
    settings,
    themeMode,
    onToggleTheme
  );
  const baseAccent = settings.accentColor || "#ea580c";
  const accent = isDark ? readableAccent(baseAccent, "dark") : baseAccent;
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSpotlight =
    data.projects.length > 0
      ? data.projects[spotlightIdx % data.projects.length]
      : null;

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 165 ? `${first.slice(0, 162)}...` : first;
  }, [data.summary]);

  const rootCls = isDark
    ? "bg-neutral-950 text-neutral-100"
    : "bg-neutral-50 text-neutral-900";
  const cardCls = isDark
    ? "bg-neutral-900 border-neutral-800 hover:border-neutral-700"
    : "bg-white border-neutral-200 hover:border-neutral-300 shadow-sm";
  const headingCls = isDark ? "text-white" : "text-neutral-950";
  const bodyCls = isDark ? "text-neutral-300" : "text-neutral-600";
  const mutedCls = isDark ? "text-neutral-400" : "text-neutral-500";
  const borderCls = isDark ? "border-neutral-800" : "border-neutral-200";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootCls} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky Gallery Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-neutral-800 bg-neutral-950/85"
            : "border-neutral-200 bg-neutral-50/85"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
            >
              {getInitials(data.personal.name)}
            </span>
            <span className={`truncate text-sm font-bold ${headingCls}`}>
              {data.personal.name || "Visual Creator"}
            </span>
          </a>

          <nav className="tpl-nav-links items-center gap-1">
            {sections.slice(0, 5).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                    : "text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-950"
                }`}
              >
                {GALLERY_NAV_LABELS[key] || key}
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
              aria-label="Toggle gallery menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
                isDark
                  ? "border-neutral-800 text-neutral-200"
                  : "border-neutral-300 text-neutral-700"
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
                isDark ? "bg-neutral-950" : "bg-neutral-50"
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
                    {GALLERY_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Cinematic Exhibition Hero */}
      <section
        id="top"
        className={`relative overflow-hidden border-b px-4 sm:px-8 py-12 sm:py-16 ${borderCls}`}
      >
        <ThemeDoodleBackdrop
          variant="showcase"
          accentColor={accent}
          isDark={isDark}
        />

        <div className="relative mx-auto max-w-6xl">
          <div className="tpl-hero-grid">
            <div>
              <HeroFadeUp delay={0.03}>
                <div className="flex items-center gap-3">
                  {data.personal.profileImage && (
                    <img
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      className={`h-16 w-16 rounded-xl object-cover border ${
                        isDark ? "border-neutral-700" : "border-neutral-200"
                      }`}
                    />
                  )}
                  <div>
                    <span
                      style={{ color: accent }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Exhibition &amp; Portfolio
                    </span>
                    {data.personal.location && (
                      <div
                        className={`mt-1 inline-flex items-center gap-1 text-xs ml-3 ${mutedCls}`}
                      >
                        <MapPin className="h-3 w-3" />
                        {data.personal.location}
                      </div>
                    )}
                  </div>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1
                  className={`mt-4 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight ${headingCls}`}
                >
                  {data.personal.name || "Visual Creator"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p
                    style={{ color: accent }}
                    className="mt-2 text-lg sm:text-xl font-medium"
                  >
                    {data.personal.title}
                  </p>
                </HeroFadeUp>
              )}

              {leadExcerpt && (
                <HeroFadeUp delay={0.19}>
                  <p
                    className={`mt-4 max-w-2xl text-sm sm:text-base leading-relaxed ${bodyCls}`}
                  >
                    {leadExcerpt}
                  </p>
                </HeroFadeUp>
              )}

              <HeroFadeUp delay={0.24}>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {data.projects.length > 0 && (
                    <a
                      href="#projects"
                      style={{ backgroundColor: accent }}
                      className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
                    >
                      Enter Gallery
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={() =>
                      onTrackEvent?.("CONTACT_CLICK", "gallery_hero")
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                      isDark
                        ? "border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-800"
                        : "border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
                    }`}
                  >
                    Book Commission
                  </a>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.29}>
                <div className="mt-6">
                  <ContactBadges
                    data={data}
                    onTrackEvent={onTrackEvent}
                    dark={isDark}
                  />
                </div>
              </HeroFadeUp>
            </div>

            {/* Right: Interactive Spotlight Reel */}
            <HeroFadeUp delay={0.16}>
              <div
                className={`tpl-card-gleam rounded-2xl border overflow-hidden shadow-2xl ${cardCls}`}
              >
                <div
                  className={`flex items-center justify-between px-4 py-2.5 border-b ${borderCls}`}
                >
                  <span
                    className={`text-[11px] font-bold uppercase tracking-widest ${mutedCls}`}
                  >
                    Spotlight Frame{" "}
                    {data.projects.length > 0
                      ? `${(spotlightIdx % data.projects.length) + 1}/${
                          data.projects.length
                        }`
                      : ""}
                  </span>
                  {data.projects.length > 1 && (
                    <div className="no-print flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous featured work"
                        onClick={() =>
                          setSpotlightIdx(
                            (i) =>
                              (i - 1 + data.projects.length) %
                              data.projects.length
                          )
                        }
                        className={`rounded-lg border p-1 transition ${
                          isDark
                            ? "border-neutral-700 hover:bg-neutral-800"
                            : "border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next featured work"
                        onClick={() =>
                          setSpotlightIdx((i) => (i + 1) % data.projects.length)
                        }
                        className={`rounded-lg border p-1 transition ${
                          isDark
                            ? "border-neutral-700 hover:bg-neutral-800"
                            : "border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {activeSpotlight ? (
                    <motion.div
                      key={activeSpotlight.id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.22 }}
                    >
                      {activeSpotlight.imageUrl ? (
                        <img
                          src={activeSpotlight.imageUrl}
                          alt={activeSpotlight.name}
                          className="h-44 w-full object-cover"
                        />
                      ) : (
                        <PlateArt
                          index={spotlightIdx}
                          accentColor={accent}
                          className="h-40"
                        />
                      )}
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className={`font-bold text-sm ${headingCls}`}>
                            {activeSpotlight.name}
                          </div>
                          {(activeSpotlight.liveUrl ||
                            activeSpotlight.repoUrl) && (
                            <a
                              href={
                                activeSpotlight.liveUrl ||
                                activeSpotlight.repoUrl
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: accent }}
                              className="text-xs font-semibold inline-flex items-center gap-1"
                            >
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        {activeSpotlight.description && (
                          <p
                            className={`mt-1 text-xs line-clamp-2 ${mutedCls}`}
                          >
                            {activeSpotlight.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-8 text-center text-xs text-neutral-400">
                      Visual Showcase Gallery
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </HeroFadeUp>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-12 space-y-14">
        {sections.map((key) => {
          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <h2
                  className={`text-xs font-bold uppercase tracking-[0.25em] mb-6 ${mutedCls}`}
                >
                  Visual Gallery &amp; Showcase
                </h2>
                <div className="tpl-grid-3">
                  {data.projects.map((proj, i) => (
                    <InteractiveCard
                      key={proj.id}
                      index={i}
                      className={`group tpl-card-gleam rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${cardCls}`}
                    >
                      {proj.imageUrl ? (
                        <div className="overflow-hidden">
                          <img
                            src={proj.imageUrl}
                            alt={proj.name}
                            className="h-52 w-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        </div>
                      ) : (
                        <PlateArt
                          index={i}
                          accentColor={accent}
                          className="h-44"
                        />
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className={`font-bold ${headingCls}`}>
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
                                className="shrink-0"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                          {proj.description && (
                            <p
                              className={`mt-2 text-xs leading-relaxed ${mutedCls}`}
                            >
                              {proj.description}
                            </p>
                          )}
                          <HighlightList
                            items={proj.highlights}
                            accentColor={accent}
                            className={`${bodyCls}`}
                          />
                        </div>
                        {proj.technologies.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {proj.technologies.map((t, idx) => (
                              <span
                                key={idx}
                                className={`rounded px-2 py-0.5 text-[10px] ${
                                  isDark
                                    ? "bg-neutral-800 text-neutral-300"
                                    : "bg-neutral-100 text-neutral-700"
                                }`}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </InteractiveCard>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                {/* Ref Image 1: Dramatic 2x2 Mosaic + Key-Value "Who Am I" Split */}
                <div className="tpl-grid-2 items-center gap-8">
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      style={{
                        background: `linear-gradient(135deg, ${accent}38, ${accent}10)`,
                      }}
                      className={`tpl-card-gleam rounded-2xl border p-5 flex flex-col justify-between min-h-[120px] ${borderCls}`}
                    >
                      <span
                        className={`text-[11px] font-bold uppercase tracking-widest ${mutedCls}`}
                      >
                        Selected
                      </span>
                      <div className={`text-2xl font-black ${headingCls}`}>
                        {String(data.projects.length).padStart(2, "0")} Works
                      </div>
                    </div>
                    <div
                      className={`tpl-card-gleam rounded-2xl border p-5 flex flex-col justify-center ${cardCls}`}
                    >
                      <div
                        style={{ color: accent }}
                        className="text-3xl font-black"
                      >
                        {data.skills.length}
                      </div>
                      <div className={`text-xs font-medium mt-1 ${mutedCls}`}>
                        Creative Mediums
                      </div>
                    </div>
                    <div
                      className={`tpl-card-gleam rounded-2xl border p-5 flex flex-col justify-center ${cardCls}`}
                    >
                      <div
                        style={{ color: accent }}
                        className="text-3xl font-black"
                      >
                        {data.experience.length}
                      </div>
                      <div className={`text-xs font-medium mt-1 ${mutedCls}`}>
                        Production Credits
                      </div>
                    </div>
                    <div
                      style={{
                        background: `radial-gradient(circle at 70% 30%, ${accent}45, transparent 70%)`,
                      }}
                      className={`tpl-card-gleam rounded-2xl border p-5 flex flex-col justify-between min-h-[120px] ${cardCls}`}
                    >
                      <span
                        className={`text-[11px] font-bold uppercase tracking-widest ${mutedCls}`}
                      >
                        Base
                      </span>
                      <div
                        className={`text-sm font-bold truncate ${headingCls}`}
                      >
                        {data.personal.location || "Global Studio"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span
                      style={{ color: accent }}
                      className="text-xs font-bold uppercase tracking-[0.25em]"
                    >
                      Creator Dossier
                    </span>
                    <h2
                      className={`mt-1 text-2xl sm:text-3xl font-extrabold ${headingCls}`}
                    >
                      WHO AM I ?
                    </h2>
                    <p
                      className={`mt-3 text-sm sm:text-base leading-relaxed ${bodyCls}`}
                    >
                      {data.summary}
                    </p>
                    <dl
                      className={`mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t pt-4 text-xs ${borderCls}`}
                    >
                      {data.personal.title && (
                        <div>
                          <dt className={mutedCls}>Discipline</dt>
                          <dd className={`font-semibold ${headingCls}`}>
                            {data.personal.title}
                          </dd>
                        </div>
                      )}
                      {data.personal.location && (
                        <div>
                          <dt className={mutedCls}>Location</dt>
                          <dd className={`font-semibold ${headingCls}`}>
                            {data.personal.location}
                          </dd>
                        </div>
                      )}
                      {data.contact.availability && (
                        <div>
                          <dt className={mutedCls}>Availability</dt>
                          <dd className={`font-semibold ${headingCls}`}>
                            {data.contact.availability}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "experience") {
            return (
              <TemplateSectionReveal key={key} id="experience">
                <h2
                  className={`text-xs font-bold uppercase tracking-[0.25em] mb-4 ${mutedCls}`}
                >
                  Production Credits &amp; Experience
                </h2>
                {/* Minimalist Exhibition Credit-Roll Ledger */}
                <div className={`divide-y border-y ${borderCls}`}>
                  {data.experience.map((exp, i) => (
                    <div
                      key={exp.id}
                      className="group py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
                    >
                      <div className="flex items-baseline gap-3">
                        <span
                          style={{ color: accent }}
                          className="font-mono text-xs font-bold"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <span className={`font-bold text-base ${headingCls}`}>
                            {exp.role}
                          </span>
                          {exp.company && (
                            <span className={`ml-2 text-sm ${mutedCls}`}>
                              — {exp.company}
                            </span>
                          )}
                          {exp.description && (
                            <p className={`mt-1 text-xs max-w-2xl ${bodyCls}`}>
                              {exp.description}
                            </p>
                          )}
                          <HighlightList
                            items={exp.highlights}
                            accentColor={accent}
                            className={`max-w-2xl ${bodyCls}`}
                          />
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs shrink-0 ${mutedCls}`}
                      >
                        {[
                          exp.startDate,
                          exp.endDate || (exp.current ? "Present" : ""),
                        ]
                          .filter(Boolean)
                          .join(" – ")}
                      </span>
                    </div>
                  ))}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <div className="mb-6 text-center">
                  <span
                    style={{ color: accent }}
                    className="text-xs font-bold uppercase tracking-[0.25em]"
                  >
                    Capabilities
                  </span>
                  <h2
                    className={`mt-1 text-2xl sm:text-3xl font-extrabold ${headingCls}`}
                  >
                    Disciplines &amp; Tools
                  </h2>
                </div>
                <GalleryPlateSkills
                  groups={groupSkillsByCategory(data.skills)}
                  accentColor={accent}
                  isDark={isDark}
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "education") {
            return (
              <TemplateSectionReveal key={key} id="education">
                <h2
                  className={`text-xs font-bold uppercase tracking-[0.25em] mb-4 ${mutedCls}`}
                >
                  Education &amp; Training
                </h2>
                <div className={`divide-y border-y ${borderCls}`}>
                  {data.education.map((edu) => (
                    <div key={edu.id} className="py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className={`font-bold text-sm ${headingCls}`}>
                            {edu.institution}
                          </span>
                          <span className={`ml-2 text-xs ${bodyCls}`}>
                            {[edu.degree, edu.field, edu.grade]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </div>
                        <span className={`font-mono text-xs ${mutedCls}`}>
                          {[
                            edu.startDate,
                            edu.endDate || (edu.current ? "Present" : ""),
                          ]
                            .filter(Boolean)
                            .join(" – ")}
                        </span>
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
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications" || key === "achievements") {
            return (
              <TemplateSectionReveal key={key} id={key}>
                <h2
                  className={`text-xs font-bold uppercase tracking-[0.25em] mb-4 ${mutedCls}`}
                >
                  {key}
                </h2>
                <div className="tpl-grid-2">
                  {(key === "certifications"
                    ? data.certifications
                    : data.achievements
                  ).map((item, i) => {
                    const title = "name" in item ? item.name : item.title;
                    const sub =
                      "description" in item
                        ? item.description
                        : [item.issuer, item.date].filter(Boolean).join(" · ");
                    return (
                      <InteractiveCard
                        key={item.id}
                        index={i}
                        className={`tpl-card-gleam rounded-xl border p-4 ${cardCls}`}
                      >
                        <div className={`text-sm font-bold ${headingCls}`}>
                          {title}
                        </div>
                        {sub && (
                          <p className={`mt-1 text-xs ${mutedCls}`}>{sub}</p>
                        )}
                      </InteractiveCard>
                    );
                  })}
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
                borderClassName={borderCls}
              />
              <TemplateSectionReveal id="contact">
                <div
                  className={`border-t pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${borderCls}`}
                >
                  <p className={`text-base font-medium ${headingCls}`}>
                    {data.contact.headline ||
                      "Available for commissions & creative roles."}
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
            layout="cards"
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
