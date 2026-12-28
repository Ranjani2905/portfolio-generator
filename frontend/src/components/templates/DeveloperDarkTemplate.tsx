"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Terminal,
  GitBranch,
  GitCommitHorizontal,
  ExternalLink,
  FolderGit2,
  Copy,
  Check,
  ArrowRight,
  GraduationCap,
  Award,
  Menu,
  X,
  Braces,
  FileText,
  Sparkles,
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
  SkillTileShowcase,
  ThemeDoodleBackdrop,
  TimelineExperienceCards,
  WorkshopsCertsColumn,
} from "./template-visuals";
import { OptionalPortfolioSections } from "./OptionalPortfolioSections";

const DEV_NAV_LABELS: Record<string, string> = {
  summary: "about.md",
  skills: "stack.ts",
  projects: "projects/",
  experience: "git.log",
  education: "edu.md",
  certifications: "certs/",
  achievements: "honors/",
  contact: "connect.sh",
};

export function DeveloperDarkTemplate({
  data,
  settings,
  onTrackEvent,
  showResumeDownload,
  themeMode,
  onToggleTheme,
}: TemplateRenderProps) {
  const accent = settings.accentColor || "#22d3ee";
  const { isDark, toggleTheme } = useTemplateTheme(
    true,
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

  const [inspectorTab, setInspectorTab] = useState<"json" | "profile">("json");
  const [copiedJson, setCopiedJson] = useState(false);
  const [selectedSkillCat, setSelectedSkillCat] = useState<string>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleSkillGroups =
    selectedSkillCat === "All"
      ? groupedSkills
      : groupedSkills.filter(([cat]) => cat === selectedSkillCat);

  const handleSlug = (data.personal.name || "dev")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const developerConfigJson = useMemo(
    () =>
      JSON.stringify(
        {
          name: data.personal.name || "Developer",
          role: data.personal.title || "Software Engineer",
          location: data.personal.location || "Remote",
          status: data.contact.availability || "open_to_opportunities",
          metrics: {
            experience_roles: data.experience.length,
            shipped_projects: data.projects.length,
            skills_indexed: data.skills.length,
          },
          top_stack: data.skills.slice(0, 6).map((s) => s.name),
        },
        null,
        2
      ),
    [data]
  );

  const leadExcerpt = useMemo(() => {
    if (!data.summary) return "";
    const first = data.summary.split(/(?<=[.!?])\s+/)[0] || data.summary;
    return first.length > 175 ? `${first.slice(0, 172)}...` : first;
  }, [data.summary]);

  const rootBg = isDark
    ? "bg-slate-950 text-slate-100"
    : "bg-slate-50 text-slate-900";
  const cardCls = isDark
    ? "border-slate-800/90 bg-slate-900/75 hover:border-slate-700"
    : "border-slate-200 bg-white hover:border-slate-300 shadow-xs";
  const subPanelCls = isDark
    ? "border-slate-800 bg-slate-950/80"
    : "border-slate-200/80 bg-slate-50/90";
  const headingCls = isDark ? "text-white" : "text-slate-950";
  const bodyCls = isDark ? "text-slate-300" : "text-slate-600";
  const mutedCls = isDark ? "text-slate-400" : "text-slate-500";
  const borderCls = isDark ? "border-slate-800" : "border-slate-200";

  return (
    <div
      className={`tpl-container min-h-full transition-colors duration-300 ${rootBg} ${getFontClass(
        settings.fontFamily
      )}`}
    >
      {/* Sticky IDE Tab Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? "border-slate-800/90 bg-slate-950/85"
            : "border-slate-200/90 bg-white/85"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <a
            href="#top"
            className="flex items-center gap-2 font-mono text-xs sm:text-sm font-bold min-w-0 group"
          >
            <span
              style={{
                borderColor: `${accent}66`,
                color: accent,
                boxShadow: `0 0 14px -4px ${accent}66`,
              }}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold transition-transform duration-300 group-hover:scale-110 ${
                isDark ? "bg-slate-900" : "bg-slate-100"
              }`}
            >
              &gt;_
            </span>
            <span className={`truncate ${headingCls}`}>
              &lt;{data.personal.name?.split(" ")[0] || handleSlug}/&gt;
            </span>
          </a>

          {/* Desktop / Tablet File-Tab Nav */}
          <nav className="tpl-nav-links items-center gap-1 font-mono">
            {sections.slice(0, 6).map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={`rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-900 hover:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {DEV_NAV_LABELS[key] || key}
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
            <a
              href="#contact"
              style={{ backgroundColor: accent }}
              onClick={() => onTrackEvent?.("CONTACT_CLICK", "ide_nav")}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition hover:opacity-90 ${
                isDark ? "text-slate-950" : "text-white"
              }`}
            >
              ssh
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle developer navigation"
              className={`tpl-mobile-toggle items-center justify-center rounded-lg border p-1.5 ${
                isDark
                  ? "border-slate-800 text-slate-200 hover:bg-slate-900"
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

        {/* Mobile Command Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className={`overflow-hidden border-t px-4 py-3 ${borderCls} ${
                isDark ? "bg-slate-950" : "bg-white"
              }`}
            >
              <div className="flex flex-wrap gap-2 font-mono">
                {sections.map((key) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs ${
                      isDark
                        ? "border-slate-800 bg-slate-900 text-slate-200"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {DEV_NAV_LABELS[key] || key}
                  </a>
                ))}
                {showResumeDownload && (
                  <ResumePrintButton
                    accentColor={accent}
                    onTrackEvent={onTrackEvent}
                    dark={isDark}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Developer Terminal Hero Section */}
      <section
        id="top"
        className={`relative overflow-hidden border-b ${borderCls}`}
      >
        <ThemeDoodleBackdrop
          variant="developer"
          accentColor={accent}
          isDark={isDark}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16">
          <div className="tpl-hero-grid">
            {/* Hero Left: Command Prompt Identity */}
            <div>
              <HeroFadeUp delay={0.03}>
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
                    isDark
                      ? "border-slate-800 bg-slate-900/90 text-slate-300"
                      : "border-slate-200 bg-white/90 text-slate-700"
                  }`}
                >
                  <span
                    style={{ backgroundColor: accent }}
                    className="h-2 w-2 rounded-full animate-pulse"
                  />
                  <span>
                    {data.contact.availability || "status: ready_to_build"}
                  </span>
                </div>
              </HeroFadeUp>

              <HeroFadeUp delay={0.09}>
                <div
                  style={{ color: accent }}
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>$ whoami</span>
                </div>
                <h1
                  className={`mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${headingCls}`}
                >
                  {data.personal.name || "Developer Name"}
                </h1>
              </HeroFadeUp>

              {data.personal.title && (
                <HeroFadeUp delay={0.14}>
                  <p
                    className={`mt-3 inline-flex items-center gap-1.5 font-mono text-sm sm:text-lg ${bodyCls}`}
                  >
                    <span style={{ color: accent }}>&gt;</span>
                    <span>{data.personal.title}</span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{
                        duration: 1.05,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{ backgroundColor: accent }}
                      className="inline-block h-4 w-2 rounded-[1px]"
                    />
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
                  {(data.projects.length > 0 || data.experience.length > 0) && (
                    <a
                      href={data.projects.length > 0 ? "#projects" : "#experience"}
                      style={{ backgroundColor: accent }}
                      className={`group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-mono text-xs sm:text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 ${
                        isDark ? "text-slate-950" : "text-white"
                      }`}
                    >
                      <span>
                        {data.projects.length > 0
                          ? "ls ./projects"
                          : "git log --career"}
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={() => onTrackEvent?.("CONTACT_CLICK", "hero_cta")}
                    className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 font-mono text-xs sm:text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                      isDark
                        ? "border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    ping --contact
                  </a>
                  {showResumeDownload && (
                    <ResumePrintButton
                      accentColor={accent}
                      onTrackEvent={onTrackEvent}
                      dark={isDark}
                    />
                  )}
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

            {/* Hero Right: Interactive IDE Config / Profile Window */}
            <HeroFadeUp delay={0.16}>
              <div
                className={`rounded-2xl border overflow-hidden shadow-xl transition-colors ${
                  isDark
                    ? "border-slate-800 bg-slate-900/95"
                    : "border-slate-200 bg-white"
                }`}
              >
                {/* Window Chrome */}
                <div
                  className={`flex items-center justify-between gap-2 border-b px-4 py-2.5 ${borderCls} ${
                    isDark ? "bg-slate-900" : "bg-slate-100/70"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>

                  <div className="no-print flex items-center gap-1 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => setInspectorTab("json")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 transition ${
                        inspectorTab === "json"
                          ? isDark
                            ? "bg-slate-800 text-white"
                            : "bg-white text-slate-900 shadow-xs"
                          : mutedCls
                      }`}
                    >
                      <Braces className="h-3 w-3" />
                      developer.json
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectorTab("profile")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 transition ${
                        inspectorTab === "profile"
                          ? isDark
                            ? "bg-slate-800 text-white"
                            : "bg-white text-slate-900 shadow-xs"
                          : mutedCls
                      }`}
                    >
                      <FileText className="h-3 w-3" />
                      card.md
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(developerConfigJson);
                      setCopiedJson(true);
                      setTimeout(() => setCopiedJson(false), 1800);
                    }}
                    title="Copy JSON profile"
                    className={`no-print rounded p-1 transition ${mutedCls} hover:opacity-80`}
                  >
                    {copiedJson ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Animated Tab Content */}
                <div className="p-4 sm:p-5 min-h-[230px]">
                  <AnimatePresence mode="wait">
                    {inspectorTab === "json" ? (
                      <motion.pre
                        key="json"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className={`overflow-x-auto font-mono text-[11px] sm:text-xs leading-relaxed ${
                          isDark ? "text-slate-300" : "text-slate-700"
                        }`}
                      >
                        <code>{developerConfigJson}</code>
                      </motion.pre>
                    ) : (
                      <motion.div
                        key="profile"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center gap-3.5">
                          {data.personal.profileImage ? (
                            <img
                              src={data.personal.profileImage}
                              alt={data.personal.name}
                              className={`h-16 w-16 rounded-xl object-cover border ${
                                isDark ? "border-slate-700" : "border-slate-200"
                              }`}
                            />
                          ) : (
                            <div
                              style={{ backgroundColor: accent }}
                              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl font-mono text-xl font-bold ${
                                isDark ? "text-slate-950" : "text-white"
                              }`}
                            >
                              {getInitials(data.personal.name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className={`truncate font-bold ${headingCls}`}>
                              {data.personal.name || "Developer"}
                            </div>
                            {data.personal.title && (
                              <div
                                style={{ color: accent }}
                                className="truncate font-mono text-xs"
                              >
                                {data.personal.title}
                              </div>
                            )}
                            {data.personal.location && (
                              <div className={`text-xs mt-0.5 ${mutedCls}`}>
                                {data.personal.location}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 font-mono text-center">
                          <div className={`rounded-xl border p-2.5 ${subPanelCls}`}>
                            <div className={`text-base font-bold ${headingCls}`}>
                              {data.experience.length}
                            </div>
                            <div className={`text-[10px] ${mutedCls}`}>ROLES</div>
                          </div>
                          <div className={`rounded-xl border p-2.5 ${subPanelCls}`}>
                            <div className={`text-base font-bold ${headingCls}`}>
                              {data.projects.length}
                            </div>
                            <div className={`text-[10px] ${mutedCls}`}>REPOS</div>
                          </div>
                          <div className={`rounded-xl border p-2.5 ${subPanelCls}`}>
                            <div className={`text-base font-bold ${headingCls}`}>
                              {data.skills.length}
                            </div>
                            <div className={`text-[10px] ${mutedCls}`}>STACK</div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </HeroFadeUp>
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16 space-y-14">
        {sections.map((key, idx) => {
          const num = String(idx + 1).padStart(2, "0");

          if (key === "summary") {
            return (
              <TemplateSectionReveal key={key} id="summary">
                <h2
                  style={{ color: accent }}
                  className="font-mono text-sm font-semibold mb-3"
                >
                  {num}. // about_me
                </h2>
                <div
                  className={`rounded-2xl border p-6 transition-colors ${cardCls}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`hidden sm:flex flex-col select-none font-mono text-xs leading-relaxed ${mutedCls}`}
                    >
                      <span>01</span>
                      <span>02</span>
                      <span>03</span>
                    </div>
                    <p className={`text-sm sm:text-base leading-relaxed ${bodyCls}`}>
                      {data.summary}
                    </p>
                  </div>
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "skills") {
            return (
              <TemplateSectionReveal key={key} id="skills">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2
                    style={{ color: accent }}
                    className="font-mono text-sm font-semibold"
                  >
                    {num}. // tech_stack
                  </h2>

                  {groupedSkills.length > 1 && (
                    <div className="no-print flex flex-wrap gap-1.5 font-mono">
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
                              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                active
                                  ? isDark
                                    ? "text-slate-950"
                                    : "text-white"
                                  : isDark
                                    ? "bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700"
                                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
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

                <SkillTileShowcase
                  groupedSkills={visibleSkillGroups}
                  accentColor={accent}
                  isDark={isDark}
                  variant="developer"
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "projects") {
            return (
              <TemplateSectionReveal key={key} id="projects">
                <h2
                  style={{ color: accent }}
                  className="font-mono text-sm font-semibold mb-4"
                >
                  {num}. // repositories_and_projects
                </h2>
                <div className="tpl-grid-2">
                  {data.projects.map((proj, i) => (
                    <InteractiveCard
                      key={proj.id}
                      index={i}
                      className={`group tpl-card-gleam flex flex-col justify-between rounded-2xl border p-5 transition-all duration-300 ${cardCls}`}
                    >
                      <div>
                        {proj.imageUrl && (
                          <div
                            className={`mb-4 overflow-hidden rounded-xl border ${borderCls}`}
                          >
                            <img
                              src={proj.imageUrl}
                              alt={proj.name}
                              className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        )}

                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`flex items-center gap-2 font-semibold ${headingCls}`}
                          >
                            <FolderGit2
                              style={{ color: accent }}
                              className="h-4 w-4 shrink-0"
                            />
                            <span>{proj.name}</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs font-mono shrink-0">
                            {proj.repoUrl && (
                              <a
                                href={proj.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onTrackEvent?.("PROJECT_CLICK", proj.name)
                                }
                                className={`inline-flex items-center gap-1 ${mutedCls} hover:opacity-80`}
                              >
                                <GitBranch className="h-3.5 w-3.5" /> repo
                              </a>
                            )}
                            {proj.liveUrl && (
                              <a
                                href={proj.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  onTrackEvent?.("PROJECT_CLICK", proj.name)
                                }
                                style={{ color: accent }}
                                className="inline-flex items-center gap-1 hover:underline"
                              >
                                demo <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        {proj.description && (
                          <p className={`mt-3 text-sm leading-relaxed ${bodyCls}`}>
                            {proj.description}
                          </p>
                        )}

                        {proj.highlights.length > 0 && (
                          <ul
                            className={`mt-2.5 space-y-1 font-mono text-xs ${mutedCls}`}
                          >
                            {proj.highlights.slice(0, 3).map((hl, hi) => (
                              <li key={hi}>+ {hl}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {proj.technologies.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {proj.technologies.map((tech, idx2) => (
                            <span
                              key={idx2}
                              className={`rounded px-2 py-0.5 text-[11px] font-mono ${
                                isDark
                                  ? "bg-slate-800 text-slate-300"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {tech}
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
            const pairCerts = sections.includes("certifications");
            return (
              <TemplateSectionReveal key={key} id="experience">
                <h2
                  style={{ color: accent }}
                  className="font-mono text-sm font-semibold mb-5"
                >
                  {num}. // git_log --experience
                </h2>
                <div className={pairCerts ? "tpl-exp-cert-split" : undefined}>
                  <TimelineExperienceCards
                    experience={data.experience}
                    accentColor={accent}
                    isDark={isDark}
                    variant="developer"
                  />
                  {pairCerts && (
                    <div id="certifications">
                      <WorkshopsCertsColumn
                        certifications={data.certifications}
                        accentColor={accent}
                        isDark={isDark}
                        variant="developer"
                      />
                    </div>
                  )}
                </div>
              </TemplateSectionReveal>
            );
          }

          if (key === "education") {
            return (
              <TemplateSectionReveal key={key} id="education">
                <div className="text-center mb-6">
                  <div
                    style={{ color: accent }}
                    className="font-mono text-xs font-semibold uppercase tracking-widest"
                  >
                    {num}. // academic_record
                  </div>
                  <h2
                    className={`mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight ${headingCls}`}
                  >
                    Education
                  </h2>
                </div>
                <EducationShowcaseGrid
                  education={data.education}
                  accentColor={accent}
                  isDark={isDark}
                  variant="developer"
                />
              </TemplateSectionReveal>
            );
          }

          if (key === "certifications" && sections.includes("experience")) {
            return null;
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
                    sub: [a.issuer, a.date, a.description]
                      .filter(Boolean)
                      .join(" · "),
                  }));

            return (
              <TemplateSectionReveal key={key} id={key}>
                <h2
                  style={{ color: accent }}
                  className="font-mono text-sm font-semibold mb-3"
                >
                  {num}. // {key}
                </h2>
                <div className="space-y-2.5">
                  {items.map((item, i) => (
                    <InteractiveCard
                      key={item.id}
                      index={i}
                      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm transition-all ${cardCls}`}
                    >
                      {key === "achievements" ? (
                        <Sparkles
                          style={{ color: accent }}
                          className="h-4 w-4 mt-0.5 shrink-0"
                        />
                      ) : (
                        <Award
                          style={{ color: accent }}
                          className="h-4 w-4 mt-0.5 shrink-0"
                        />
                      )}
                      <div>
                        <span className={`font-medium ${headingCls}`}>
                          {item.title}
                        </span>
                        {item.sub && (
                          <span className={mutedCls}> — {item.sub}</span>
                        )}
                      </div>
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
                mutedClassName={mutedCls}
              />
              <TemplateSectionReveal id="contact">
                <div
                  className={`rounded-2xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 ${cardCls}`}
                >
                  <div>
                    <div className={`font-mono text-xs ${mutedCls}`}>
                      $ connect --open
                    </div>
                    <h3 className={`text-lg sm:text-xl font-bold mt-1 ${headingCls}`}>
                      {data.contact.headline || "Let's build something reliable."}
                    </h3>
                    {data.contact.availability && (
                      <p className={`mt-1 text-xs font-mono ${mutedCls}`}>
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
            mutedClassName={mutedCls}
          />
        )}
      </main>
    </div>
  );
}
