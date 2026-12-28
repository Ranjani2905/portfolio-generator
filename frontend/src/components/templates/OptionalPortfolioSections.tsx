"use client";

import React from "react";
import {
  CircleDot,
  Compass,
  Crown,
  HeartHandshake,
  Languages as LanguagesIcon,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio-schema";
import { InteractiveCard, TemplateSectionReveal } from "./motion-helpers";

export type OptionalSectionLayout = "cards" | "split" | "timeline";

export function filterSubjects(subjects?: string[]): string[] {
  return (subjects || []).map((s) => s.trim()).filter(Boolean);
}

export function EducationSubjectsList({
  subjects,
  accentColor,
  isDark,
  className = "mt-3",
}: {
  subjects?: string[];
  accentColor: string;
  isDark: boolean;
  className?: string;
}) {
  const clean = filterSubjects(subjects);
  if (clean.length === 0) return null;

  return (
    <div className={className}>
      <div
        className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
          isDark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        Relevant Subjects
      </div>
      <div className="flex flex-wrap gap-1.5">
        {clean.map((subject, idx) => (
          <span
            key={`${subject}-${idx}`}
            style={{
              borderColor: `${accentColor}40`,
              backgroundColor: isDark ? `${accentColor}18` : `${accentColor}0d`,
            }}
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
              isDark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {subject}
          </span>
        ))}
      </div>
    </div>
  );
}

function formatPeriod(
  startDate?: string,
  endDate?: string,
  current?: boolean
): string {
  return [startDate?.trim(), endDate?.trim() || (current ? "Present" : "")]
    .filter(Boolean)
    .join(" – ");
}

export function getPopulatedOptionalData(data: PortfolioData) {
  const leadership = (data.leadership || []).filter(
    (item) =>
      item.position.trim() ||
      item.organization.trim() ||
      item.description.trim()
  );
  const volunteer = (data.volunteer || []).filter(
    (item) =>
      item.role.trim() ||
      item.organization.trim() ||
      item.description.trim() ||
      item.responsibilities.some((r) => r.trim())
  );
  const languages = (data.languages || []).filter((item) => item.name.trim());
  const interests = (data.interests || []).filter(
    (item) => item.name.trim() || item.description.trim()
  );

  return {
    leadership,
    volunteer,
    languages,
    interests,
    hasAny:
      leadership.length > 0 ||
      volunteer.length > 0 ||
      languages.length > 0 ||
      interests.length > 0,
  };
}

interface OptionalPortfolioSectionsProps {
  data: PortfolioData;
  accentColor: string;
  isDark: boolean;
  layout?: OptionalSectionLayout;
  cardClassName?: string;
  headingClassName?: string;
  bodyClassName?: string;
  mutedClassName?: string;
  borderClassName?: string;
}

export function OptionalPortfolioSections({
  data,
  accentColor,
  isDark,
  layout = "cards",
  cardClassName,
  headingClassName,
  bodyClassName,
  mutedClassName,
  borderClassName,
}: OptionalPortfolioSectionsProps) {
  const { leadership, volunteer, languages, interests, hasAny } =
    getPopulatedOptionalData(data);

  if (!hasAny) return null;

  const cardCls =
    cardClassName ||
    (isDark
      ? "bg-slate-900/80 border-slate-800"
      : "bg-white border-slate-200/90 shadow-xs");
  const headingCls = headingClassName || (isDark ? "text-white" : "text-slate-900");
  const bodyCls = bodyClassName || (isDark ? "text-slate-300" : "text-slate-600");
  const mutedCls = mutedClassName || (isDark ? "text-slate-400" : "text-slate-500");
  const borderCls = borderClassName || (isDark ? "border-slate-800" : "border-slate-200");

  const renderSectionFrame = (
    id: string,
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    children: React.ReactNode
  ) => {
    if (layout === "split") {
      return (
        <TemplateSectionReveal key={id} id={id}>
          <div className="tpl-split-section items-start">
            <div>
              <span
                style={{ color: accentColor }}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider"
              >
                {icon}
                Profile
              </span>
              <h2 className={`mt-1 text-lg font-bold tracking-tight ${headingCls}`}>
                {title}
              </h2>
              <p className={`mt-1 text-xs ${mutedCls}`}>{subtitle}</p>
            </div>
            <div>{children}</div>
          </div>
        </TemplateSectionReveal>
      );
    }

    if (layout === "timeline") {
      return (
        <TemplateSectionReveal key={id} id={id}>
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-slate-400 mb-5">
            {icon}
            {title}
          </h2>
          {children}
        </TemplateSectionReveal>
      );
    }

    return (
      <TemplateSectionReveal key={id} id={id}>
        <h2 className={`flex items-center gap-2 text-lg sm:text-xl font-bold mb-4 ${headingCls}`}>
          {icon}
          {title}
        </h2>
        {children}
      </TemplateSectionReveal>
    );
  };

  const renderChronologicalCards = (
    entries: Array<{
      id: string;
      primary: string;
      secondary: string;
      period: string;
      description: string;
      bullets: string[];
    }>
  ) => {
    if (layout === "timeline") {
      return (
        <div className={`relative border-l-2 pl-7 space-y-5 ml-2 ${borderCls}`}>
          {entries.map((entry, idx) => (
            <InteractiveCard key={entry.id} index={idx} className="relative">
              <CircleDot
                style={{ color: accentColor }}
                className={`absolute -left-[37px] top-4 h-4 w-4 ${
                  isDark ? "bg-slate-950" : "bg-white"
                }`}
              />
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                {entry.period && (
                  <span
                    style={{ color: accentColor }}
                    className="text-xs font-bold uppercase tracking-wider"
                  >
                    {entry.period}
                  </span>
                )}
                <h3 className={`mt-1 text-base sm:text-lg font-bold ${headingCls}`}>
                  {entry.primary}
                  {entry.secondary ? ` · ${entry.secondary}` : ""}
                </h3>
                {entry.description && (
                  <p className={`mt-2 text-sm leading-relaxed ${bodyCls}`}>
                    {entry.description}
                  </p>
                )}
                {entry.bullets.length > 0 && (
                  <ul className={`mt-2 list-disc pl-4 space-y-1 text-sm ${bodyCls}`}>
                    {entry.bullets.map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </InteractiveCard>
          ))}
        </div>
      );
    }

    return (
      <div className="tpl-grid-2">
        {entries.map((entry, idx) => (
          <InteractiveCard
            key={entry.id}
            index={idx}
            className={`tpl-card-gleam rounded-2xl border p-5 transition-all duration-200 ${cardCls}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className={`font-bold text-sm sm:text-base ${headingCls}`}>
                {entry.primary}
              </div>
              {entry.period && (
                <span
                  style={{ backgroundColor: `${accentColor}16`, color: accentColor }}
                  className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                >
                  {entry.period}
                </span>
              )}
            </div>
            {entry.secondary && (
              <div className={`mt-1 text-xs font-semibold ${mutedCls}`}>
                {entry.secondary}
              </div>
            )}
            {entry.description && (
              <p className={`mt-2.5 text-sm leading-relaxed ${bodyCls}`}>
                {entry.description}
              </p>
            )}
            {entry.bullets.length > 0 && (
              <ul className={`mt-2.5 list-disc pl-4 space-y-1 text-xs sm:text-sm ${bodyCls}`}>
                {entry.bullets.map((b, bi) => (
                  <li key={bi}>{b}</li>
                ))}
              </ul>
            )}
          </InteractiveCard>
        ))}
      </div>
    );
  };

  return (
    <>
      {leadership.length > 0 &&
        renderSectionFrame(
          "leadership",
          "Leadership Roles",
          "Club & team leadership",
          <Crown style={{ color: accentColor }} className="h-4 w-4 shrink-0" />,
          renderChronologicalCards(
            leadership.map((item) => ({
              id: item.id,
              primary: item.position || item.organization,
              secondary: item.position ? item.organization : "",
              period: formatPeriod(item.startDate, item.endDate, item.current),
              description: item.description,
              bullets: [],
            }))
          )
        )}

      {volunteer.length > 0 &&
        renderSectionFrame(
          "volunteer",
          "Volunteer Experience",
          "Community & service",
          <HeartHandshake
            style={{ color: accentColor }}
            className="h-4 w-4 shrink-0"
          />,
          renderChronologicalCards(
            volunteer.map((item) => ({
              id: item.id,
              primary: item.role || item.organization,
              secondary: item.role ? item.organization : "",
              period: formatPeriod(item.startDate, item.endDate, item.current),
              description: item.description,
              bullets: item.responsibilities.map((r) => r.trim()).filter(Boolean),
            }))
          )
        )}

      {languages.length > 0 &&
        renderSectionFrame(
          "languages",
          "Languages",
          "Communication fluency",
          <LanguagesIcon
            style={{ color: accentColor }}
            className="h-4 w-4 shrink-0"
          />,
          <div className="flex flex-wrap gap-2.5">
            {languages.map((lang) => (
              <div
                key={lang.id}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm ${cardCls}`}
              >
                <span className={`font-semibold ${headingCls}`}>{lang.name}</span>
                {lang.proficiency && (
                  <span
                    style={{
                      backgroundColor: `${accentColor}16`,
                      color: accentColor,
                    }}
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  >
                    {lang.proficiency}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

      {interests.length > 0 &&
        renderSectionFrame(
          "interests",
          "Interests & Hobbies",
          "Outside of work",
          <Compass style={{ color: accentColor }} className="h-4 w-4 shrink-0" />,
          <div
            className={
              interests.some((i) => i.description.trim())
                ? "tpl-grid-2"
                : "flex flex-wrap gap-2.5"
            }
          >
            {interests.map((interest) =>
              interest.description.trim() ? (
                <div
                  key={interest.id}
                  className={`rounded-2xl border p-4 ${cardCls}`}
                >
                  <div className={`text-sm font-bold ${headingCls}`}>
                    {interest.name}
                  </div>
                  <p className={`mt-1 text-xs leading-relaxed ${bodyCls}`}>
                    {interest.description}
                  </p>
                </div>
              ) : (
                <span
                  key={interest.id}
                  style={{ borderColor: `${accentColor}44` }}
                  className={`inline-flex items-center rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium ${cardCls} ${headingCls}`}
                >
                  {interest.name}
                </span>
              )
            )}
          </div>
        )}
    </>
  );
}
