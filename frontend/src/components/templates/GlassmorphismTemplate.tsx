"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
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
import { FrostedPaneSkills } from "./skill-sections";
import {
  EducationSubjectsList,
  OptionalPortfolioSections,
} from "./OptionalPortfolioSections";

const GLASS_NAV_LABELS: Record<string, string> = {
  summary: "About",
  skills: "Skills",
  projects: "Works",
  experience: "Experience",
  education: "Education",
  certifications: "Certs",
  achievements: "Honors",
  contact: "Contact",
};

export function GlassmorphismTemplate({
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
  const baseAccent = settings.accentColor || "#a855f7";
  const accent = isDark ? readableAccent(baseAccent, "dark") : baseAccent;
  const sections = getVisibleSections(settings).filter((k) =>
    hasSectionContent(data, k)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 165 ? `${first.slice(0, 162)}...` : first;
  }, [data.summary]);

  const glassCard = isDark
    ? "border-white/20 bg-white/10 text-white"
    : "border-white/90 bg-white/65 text-slate-900 shadow-sm";
  const headingCls = isDark ? "text-white" : "text-slate-950";
  const bodyCls = isDark ? "text-white/85" : "text-slate-700";
  const mutedCls = isDark ? "text-white/60" : "text-slate-500";

  return (
    <div
      style={{
        background: isDark
          ? `radial-gradient(circle at top left, ${accent}55, transparent 45%), radial-gradient(circle at bottom right, #06b6d455, transparent 45%), #0f172a`
          : `radial-gradient(circle at top left, ${accent}25, transparent 48%), radial-gradient(circle at bottom right, #06b6d422, transparent 48%), #f1f5f9`,
      }}
      className={`tpl-container relative overflow-hidden min-h-full transition-colors duration-300 ${
        isDark ? "text-white" : "text-slate-900"
      } ${getFontClass(settings.fontFamily)}`}
    >
      {/* Floating Aurora Orbs */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 18, 0], y: [0, -14, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        style={{ backgroundColor: accent }}
        className="pointer-events-none absolute top-24 -left-16 h-72 w-72 rounded-full opacity-20 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -16, 0], y: [0, 16, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-16 -right-16 h-72 w-72 rounded-full bg-cyan-400 opacity-15 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-8 py-6 sm:py-10 space-y-6">
        {/* Floating Translucent Glass Navbar */}
        <header
          className={`no-print sticky top-3 z-30 rounded-2xl border px-4 h-14 flex items-center justify-between gap-3 backdrop-blur-xl ${glassCard}`}
        >
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span
              style={{ backgroundColor: accent }}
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
                className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                  isDark
                    ? "text-white/75 hover:bg-white/10 hover:text-white"
                    : "text-slate-600 hover:bg-white/80 hover:text-slate-950"
                }`}
              >
                {GLASS_NAV_LABELS[key] || key}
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
              aria-label="Toggle glass menu"
              className={`tpl-mobile-toggle items-center justify-center rounded-xl border p-1.5 ${glassCard}`}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`rounded-2xl border p-3 backdrop-blur-xl ${glassCard}`}
            >
              <div className="flex flex-wrap gap-2">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${glassCard}`}
                  >
                    {GLASS_NAV_LABELS[key] || key}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Frosted Glass Hero */}
        <section
          id="top"
          className={`relative overflow-hidden rounded-3xl border p-7 sm:p-10 backdrop-blur-2xl shadow-2xl ${glassCard}`}
        >
          <ThemeDoodleBackdrop
            variant="glass"
            accentColor={accent}
            isDark={isDark}
          />
          <div className="relative tpl-hero-grid">
            <div>
              <HeroFadeUp delay={0.03}>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    isDark
                      ? "border-white/25 bg-white/10 text-white"
                      : "border-slate-200 bg-white/80 text-slate-800"
                  }`}
                >
                  <Sparkles style={{ color: accent }} className="h-3.5 w-3.5" />
                  {data.contact.availability || "Interactive Glass Portfolio"}
                </span>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <h1
                  className={`mt-4 text-3xl sm:text-5xl font-bold tracking-tight ${headingCls}`}
                >
                  {data.personal.name || "Your Name"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p className={`mt-2 text-lg font-medium ${bodyCls}`}>
                    {data.personal.title}
                  </p>
                </HeroFadeUp>
              )}

              {leadExcerpt && (
                <HeroFadeUp delay={0.19}>
                  <p
                    className={`mt-3 text-sm sm:text-base leading-relaxed ${bodyCls}`}
                  >
                    {leadExcerpt}
                  </p>
                </HeroFadeUp>
              )}

              <HeroFadeUp delay={0.24}>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={
                      data.projects.length > 0 ? "#projects" : "#experience"
                    }
                    style={{ backgroundColor: accent }}
                    className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5"
                  >
                    Explore Highlights
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href="#contact"
                    onClick={() =>
                      onTrackEvent?.("CONTACT_CLICK", "glass_hero")
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs sm:text-sm font-semibold backdrop-blur ${glassCard}`}
                  >
                    Connect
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

            {/* Right: Nested Glass Identity Tile */}
            <HeroFadeUp delay={0.16}>
              <div
                className={`tpl-card-gleam rounded-2xl border p-5 backdrop-blur-xl ${glassCard}`}
              >
                <div className="flex items-center gap-4">
                  {data.personal.profileImage ? (
                    <img
                      src={data.personal.profileImage}
                      alt={data.personal.name}
                      className={`h-20 w-20 rounded-2xl object-cover border ${
                        isDark ? "border-white/30" : "border-slate-200"
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border text-xl font-bold ${
                        isDark
                          ? "border-white/30 bg-white/15 text-white"
                          : "border-slate-200 bg-white/80 text-slate-900"
                      }`}
                    >
                      {getInitials(data.personal.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}
                    >
                      Glass Profile
                    </div>
                    <div className={`truncate font-bold ${headingCls}`}>
                      {data.personal.name || "Your Name"}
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

                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <div className={`rounded-xl border p-2.5 ${glassCard}`}>
                    <div className={`text-base font-bold ${headingCls}`}>
                      {data.projects.length}
                    </div>
                    <div className={`text-[10px] ${mutedCls}`}>Projects</div>
                  </div>
                  <div className={`rounded-xl border p-2.5 ${glassCard}`}>
                    <div className={`text-base font-bold ${headingCls}`}>
                      {data.experience.length}
                    </div>
                    <div className={`text-[10px] ${mutedCls}`}>Roles</div>
                  </div>
                  <div className={`rounded-xl border p-2.5 ${glassCard}`}>
                    <div className={`text-base font-bold ${headingCls}`}>
                      {data.skills.length}
                    </div>
                    <div className={`text-[10px] ${mutedCls}`}>Skills</div>
                  </div>
                </div>
              </div>
            </HeroFadeUp>
          </div>
        </section>

        {sections.map((key) => {
          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                <div
                  className={`rounded-3xl border p-6 backdrop-blur-xl ${glassCard}`}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                  >
                    About
                  </h2>
                  <p className={`mt-2.5 text-base leading-relaxed ${bodyCls}`}>
                    {data.summary}
                  </p>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <h2 className={`mb-4 px-1 text-xl font-bold ${headingCls}`}>
                  Skills
                </h2>
                <FrostedPaneSkills
                  groups={groupSkillsByCategory(data.skills)}
                  accentColor={accent}
                  isDark={isDark}
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <div className="tpl-grid-2">
                  {data.projects.map((p, i) => (
                    <InteractiveCard
                      key={p.id}
                      index={i}
                      className={`tpl-card-gleam rounded-3xl border p-6 backdrop-blur-xl transition-all duration-300 ${glassCard}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`text-lg font-bold ${headingCls}`}>
                          {p.name}
                        </h3>
                        {(p.liveUrl || p.repoUrl) && (
                          <a
                            href={p.liveUrl || p.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              onTrackEvent?.("PROJECT_CLICK", p.name)
                            }
                            className={bodyCls}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                      <p className={`mt-2 text-sm ${bodyCls}`}>
                        {p.description}
                      </p>
                      <HighlightList
                        items={p.highlights}
                        accentColor={accent}
                        className={`${bodyCls}`}
                      />
                      {p.technologies.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {p.technologies.map((t, ti) => (
                            <span
                              key={ti}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] ${
                                isDark
                                  ? "bg-white/15 text-white"
                                  : "bg-slate-900/5 text-slate-700"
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
                <div
                  className={`rounded-3xl border p-6 backdrop-blur-xl space-y-4 ${glassCard}`}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${mutedCls}`}
                  >
                    Experience
                  </h2>
                  {data.experience.map((exp, i) => (
                    <InteractiveCard
                      key={exp.id}
                      index={i}
                      className={`tpl-card-gleam rounded-2xl border p-4 backdrop-blur-lg ${glassCard}`}
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <div className={`font-bold ${headingCls}`}>
                          {exp.role} {exp.company ? `· ${exp.company}` : ""}
                        </div>
                        <span className={`text-xs font-semibold ${bodyCls}`}>
                          {[
                            exp.startDate,
                            exp.endDate || (exp.current ? "Present" : ""),
                          ]
                            .filter(Boolean)
                            .join(" – ")}
                        </span>
                      </div>
                      {exp.description && (
                        <p className={`mt-1.5 text-sm ${bodyCls}`}>
                          {exp.description}
                        </p>
                      )}
                      <HighlightList
                        items={exp.highlights}
                        accentColor={accent}
                        className={`${bodyCls}`}
                      />
                    </InteractiveCard>
                  ))}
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
                  className={`rounded-3xl border p-6 backdrop-blur-xl ${glassCard}`}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest capitalize mb-3 ${mutedCls}`}
                  >
                    {key}
                  </h2>
                  <div className="tpl-grid-2">
                    {key === "education" &&
                      data.education.map((e) => (
                        <div
                          key={e.id}
                          className={`rounded-2xl border p-4 ${glassCard}`}
                        >
                          <div className={`font-bold text-sm ${headingCls}`}>
                            {e.institution}
                          </div>
                          <div className={`text-xs mt-1 ${bodyCls}`}>
                            {[e.degree, e.field, e.grade]
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                          <EducationSubjectsList
                            subjects={e.subjects}
                            accentColor={accent}
                            isDark={isDark}
                          />
                        </div>
                      ))}
                    {key === "certifications" &&
                      data.certifications.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-2xl border p-4 ${glassCard}`}
                        >
                          <div className={`font-bold text-sm ${headingCls}`}>
                            {c.name}
                          </div>
                          {c.issuer && (
                            <div className={`text-xs mt-0.5 ${mutedCls}`}>
                              {c.issuer}
                            </div>
                          )}
                        </div>
                      ))}
                    {key === "achievements" &&
                      data.achievements.map((a) => (
                        <div
                          key={a.id}
                          className={`rounded-2xl border p-4 ${glassCard}`}
                        >
                          <div className={`font-bold text-sm ${headingCls}`}>
                            {a.title}
                          </div>
                          {a.description && (
                            <div className={`text-xs mt-0.5 ${mutedCls}`}>
                              {a.description}
                            </div>
                          )}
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
                cardClassName={`${glassCard} backdrop-blur-xl`}
                headingClassName={headingCls}
                bodyClassName={bodyCls}
                mutedClassName={mutedCls}
              />
              <TemplateSectionReveal id="contact">
                <div
                  className={`rounded-3xl border p-6 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${glassCard}`}
                >
                  <span className="font-semibold">{data.contact.headline}</span>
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
            cardClassName={`${glassCard} backdrop-blur-xl`}
            headingClassName={headingCls}
            bodyClassName={bodyCls}
            mutedClassName={mutedCls}
          />
        )}
      </div>
    </div>
  );
}
