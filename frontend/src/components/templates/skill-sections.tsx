"use client";

import React from "react";
import type { SkillItem } from "@/lib/portfolio-schema";
import { InteractiveCard } from "./motion-helpers";
import { SkillGlyph } from "./template-visuals";

/**
 * One skills section per theme. All of them group by category, show every skill
 * without a click, and stay compact with 30 or more. A level is shown only when
 * the person set one; nothing here invents a percentage.
 */
interface SkillSectionProps {
  groups: [string, SkillItem[]][];
  accentColor: string;
  isDark: boolean;
}

function Level({
  skill,
  className = "",
}: {
  skill: SkillItem;
  className?: string;
}) {
  if (!skill.level) return null;
  return (
    <span className={`text-[11px] font-normal opacity-70 ${className}`}>
      {skill.level}
    </span>
  );
}

/**
 * Cards that fill each row edge to edge: wider for categories with more skills,
 * full width when a category is alone on its row.
 */
function SkillFlow({
  groups,
  basis = 250,
  children,
}: {
  groups: [string, SkillItem[]][];
  basis?: number;
  children: (
    category: string,
    items: SkillItem[],
    index: number
  ) => React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-4">
      {groups.map(([category, items], i) => (
        <div
          key={category}
          className="flex min-w-0 max-w-full"
          style={{ flex: `${Math.min(items.length, 8) + 3} 1 ${basis}px` }}
        >
          {children(category, items, i)}
        </div>
      ))}
    </div>
  );
}

/** Minimal Professional: a ruled Swiss table with aligned columns of names. */
export function SwissSkillTable({ groups, isDark }: SkillSectionProps) {
  const rule = isDark ? "border-slate-800" : "border-slate-200";
  return (
    <dl className={`border-t ${rule}`}>
      {groups.map(([category, items]) => (
        <div key={category} className={`tpl-skill-row border-b py-4 ${rule}`}>
          <dt
            className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"}`}
          >
            {category}
          </dt>
          <dd>
            <ul className="tpl-skill-names">
              {items.map((skill) => (
                <li
                  key={skill.id}
                  className={`text-sm leading-snug ${isDark ? "text-slate-300" : "text-slate-600"}`}
                >
                  <span>{skill.name}</span> <Level skill={skill} />
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function toCodeKey(category: string): { text: string; quoted: boolean } {
  const words = category.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const key = words
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()
    )
    .join("");
  return /^[a-z]\w*$/.test(key)
    ? { text: key, quoted: false }
    : { text: category, quoted: true };
}

/** Developer Dark: the stack as a syntax-highlighted source file. */
export function CodeFileSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  const total = groups.reduce((n, [, items]) => n + items.length, 0);
  const c = isDark
    ? {
        frame: "border-slate-800 bg-slate-950",
        bar: "border-slate-800 bg-slate-900/80 text-slate-400",
        tab: "bg-slate-950 text-slate-200",
        gutter: "text-slate-600",
        keyword: "text-fuchsia-400",
        name: "text-sky-300",
        string: "text-emerald-300",
        mark: "text-slate-500",
        row: "hover:bg-white/[0.03]",
      }
    : {
        frame: "border-slate-200 bg-white shadow-sm",
        bar: "border-slate-200 bg-slate-50 text-slate-500",
        tab: "bg-white text-slate-800",
        gutter: "text-slate-400",
        keyword: "text-fuchsia-700",
        name: "text-sky-700",
        string: "text-emerald-700",
        mark: "text-slate-400",
        row: "hover:bg-slate-50",
      };

  const line = (n: number, content: React.ReactNode, key: string) => (
    <div key={key} className={`flex gap-4 px-4 py-1 sm:gap-6 ${c.row}`}>
      <span
        aria-hidden="true"
        className={`w-5 shrink-0 select-none text-right ${c.gutter}`}
      >
        {n}
      </span>
      <div className="min-w-0 flex-1">{content}</div>
    </div>
  );

  return (
    <div
      className={`overflow-hidden rounded-xl border font-mono text-[13px] leading-6 ${c.frame}`}
    >
      <div className={`flex items-center border-b text-xs ${c.bar}`}>
        <span
          style={{ boxShadow: `inset 0 2px 0 ${accentColor}` }}
          className={`px-4 py-2.5 ${c.tab}`}
        >
          stack.ts
        </span>
        <span className="ml-auto px-4">
          {total} {total === 1 ? "skill" : "skills"}
        </span>
      </div>
      <div className="py-3">
        {line(
          1,
          <>
            <span className={c.keyword}>export const</span>{" "}
            <span className={c.name}>stack</span>{" "}
            <span className={c.mark}>= {"{"}</span>
          </>,
          "open"
        )}
        {groups.map(([category, items], i) => {
          const key = toCodeKey(category);
          return line(
            i + 2,
            <div className="flex flex-col pl-4 sm:flex-row sm:gap-2">
              <span className={`shrink-0 ${c.name}`} title={category}>
                {key.quoted ? `"${key.text}"` : key.text}
                <span className={c.mark}>: [</span>
              </span>
              <ul className="flex flex-wrap gap-x-2">
                {items.map((skill, idx) => (
                  <li key={skill.id} className={c.string}>
                    <span aria-hidden="true">&quot;</span>
                    <span>{skill.name}</span>
                    <span aria-hidden="true">&quot;</span>
                    {skill.level && (
                      <span className={c.mark}>{` /* ${skill.level} */`}</span>
                    )}
                    <span aria-hidden="true" className={c.mark}>
                      {idx < items.length - 1 ? "," : "],"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>,
            category
          );
        })}
        {line(
          groups.length + 2,
          <span className={c.mark}>{"};"}</span>,
          "close"
        )}
      </div>
    </div>
  );
}

/** Creative Designer: an oversized type wall. */
export function TypeWallSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  const rule = isDark ? "border-stone-700" : "border-stone-300";
  return (
    <div className={`border-b ${rule}`}>
      {groups.map(([category, items]) => (
        <div
          key={category}
          className={`tpl-skill-row tpl-skill-row-wide border-t py-6 ${rule}`}
        >
          <h3
            style={{ color: accentColor }}
            className="text-2xl italic leading-tight"
          >
            {category}
          </h3>
          <ul
            className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xl font-bold leading-snug tracking-tight sm:text-2xl ${
              isDark ? "text-stone-50" : "text-stone-950"
            }`}
          >
            {items.map((skill, i) => (
              <li key={skill.id} className="flex items-baseline gap-3">
                <span>{skill.name}</span>
                <Level skill={skill} className="font-sans tracking-normal" />
                {i < items.length - 1 && (
                  <span
                    aria-hidden="true"
                    style={{ color: accentColor }}
                    className="font-normal"
                  >
                    /
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Executive: a quiet two-column ledger sized for the dossier's side rail. */
export function LedgerSkills({ groups, isDark }: SkillSectionProps) {
  const rule = isDark ? "border-stone-800" : "border-stone-200";
  return (
    <div>
      {groups.map(([category, items]) => (
        <div
          key={category}
          className={`border-t py-3.5 first:border-t-0 first:pt-0 last:pb-0 ${rule}`}
        >
          <h3
            className={`font-serif text-base font-bold ${isDark ? "text-stone-50" : "text-stone-950"}`}
          >
            {category}
          </h3>
          <ul
            className={`mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px] leading-snug ${
              isDark ? "text-stone-300" : "text-stone-600"
            }`}
          >
            {items.map((skill) => (
              <li key={skill.id}>
                <span>{skill.name}</span> <Level skill={skill} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const FOLDER_TINTS = [
  { light: "bg-teal-100 text-teal-900", dark: "bg-teal-500/20 text-teal-100" },
  {
    light: "bg-amber-100 text-amber-900",
    dark: "bg-amber-500/20 text-amber-100",
  },
  { light: "bg-sky-100 text-sky-900", dark: "bg-sky-500/20 text-sky-100" },
  { light: "bg-rose-100 text-rose-900", dark: "bg-rose-500/20 text-rose-100" },
  {
    light: "bg-violet-100 text-violet-900",
    dark: "bg-violet-500/20 text-violet-100",
  },
  { light: "bg-lime-100 text-lime-900", dark: "bg-lime-500/20 text-lime-100" },
];

/** Student / Fresher: color-coded subject folders. */
export function FolderSkills({ groups, isDark }: SkillSectionProps) {
  return (
    <SkillFlow groups={groups}>
      {(category, items, i) => {
        const tint =
          FOLDER_TINTS[i % FOLDER_TINTS.length][isDark ? "dark" : "light"];
        return (
          <InteractiveCard
            index={i}
            hoverY={-3}
            className="flex w-full flex-col"
          >
            <h3
              className={`w-fit max-w-full rounded-t-xl px-4 pb-1 pt-2 text-sm font-bold ${tint}`}
            >
              {category}
            </h3>
            <ul
              className={`flex flex-1 flex-wrap content-start gap-2 rounded-b-2xl rounded-tr-2xl p-4 ${tint}`}
            >
              {items.map((skill) => (
                <li
                  key={skill.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    isDark
                      ? "bg-slate-950/60 text-slate-100"
                      : "bg-white text-slate-800"
                  }`}
                >
                  <SkillGlyph
                    name={skill.name}
                    className="h-3.5 w-3.5 shrink-0 opacity-70"
                  />
                  <span>{skill.name}</span>
                  <Level skill={skill} />
                </li>
              ))}
            </ul>
          </InteractiveCard>
        );
      }}
    </SkillFlow>
  );
}

/** Modern Gradient: a bento whose largest category carries the gradient. */
export function GradientBentoSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  const largest = groups.reduce(
    (best, [, items], i) => (items.length > groups[best][1].length ? i : best),
    0
  );
  return (
    <SkillFlow groups={groups}>
      {(category, items, i) => {
        const featured = i === largest;
        return (
          <InteractiveCard
            index={i}
            className={`relative w-full rounded-3xl p-5 ${
              featured
                ? "text-white shadow-lg"
                : isDark
                  ? "border border-slate-800 bg-slate-900/80"
                  : "border border-white bg-white/90 shadow-sm"
            }`}
          >
            {featured && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}, #7c3aed 55%, #db2777)`,
                }}
              />
            )}
            <div className="relative">
              <h3
                className={`text-base font-bold ${
                  featured || isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {category}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <li
                    key={skill.id}
                    style={
                      featured || isDark
                        ? undefined
                        : {
                            background: `linear-gradient(120deg, ${accentColor}1f, rgba(219,39,119,0.10))`,
                          }
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      featured
                        ? "bg-white/20 text-white"
                        : isDark
                          ? "bg-slate-800 text-slate-100"
                          : "text-slate-800"
                    }`}
                  >
                    <span>{skill.name}</span>
                    <Level skill={skill} />
                  </li>
                ))}
              </ul>
            </div>
          </InteractiveCard>
        );
      }}
    </SkillFlow>
  );
}

/** Abstract artwork for plates and for projects without an image. */
export function PlateArt({
  index,
  accentColor,
  className = "h-20",
}: {
  index: number;
  accentColor: string;
  className?: string;
}) {
  const art = [
    <React.Fragment key="a">
      <circle cx="250" cy="20" r="70" fill="#fff" fillOpacity="0.22" />
      <circle cx="190" cy="70" r="46" fill="#000" fillOpacity="0.3" />
    </React.Fragment>,
    <React.Fragment key="b">
      <path d="M0 96 L90 10 L180 96 Z" fill="#000" fillOpacity="0.28" />
      <path d="M130 96 L220 24 L310 96 Z" fill="#fff" fillOpacity="0.2" />
    </React.Fragment>,
    <React.Fragment key="c">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={20 + i * 50}
          y={70 - i * 11}
          width="30"
          height="96"
          fill={i % 2 ? "#fff" : "#000"}
          fillOpacity={i % 2 ? 0.22 : 0.26}
        />
      ))}
    </React.Fragment>,
    <React.Fragment key="d">
      {[20, 42, 64, 86].map((r) => (
        <circle
          key={r}
          cx="70"
          cy="96"
          r={r}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.35"
          strokeWidth="7"
        />
      ))}
      <circle cx="260" cy="40" r="26" fill="#000" fillOpacity="0.3" />
    </React.Fragment>,
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 96"
      preserveAspectRatio="xMidYMid slice"
      className={`block w-full ${className}`}
      style={{
        background: `linear-gradient(${110 + index * 35}deg, ${accentColor}, #7c2d12)`,
      }}
    >
      {art[index % art.length]}
    </svg>
  );
}

/** Visual Showcase: each discipline is a plate on the gallery wall. */
export function GalleryPlateSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  return (
    <SkillFlow groups={groups} basis={270}>
      {(category, items, i) => (
        <InteractiveCard
          index={i}
          className={`w-full overflow-hidden rounded-2xl border ${
            isDark
              ? "border-neutral-800 bg-neutral-900"
              : "border-neutral-200 bg-white"
          }`}
        >
          <PlateArt index={i} accentColor={accentColor} />
          <div className="p-5">
            <h3
              className={`text-lg font-bold ${isDark ? "text-white" : "text-neutral-950"}`}
            >
              {category}
            </h3>
            <ul
              className={`mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm ${
                isDark ? "text-neutral-300" : "text-neutral-600"
              }`}
            >
              {items.map((skill) => (
                <li key={skill.id}>
                  <span>{skill.name}</span> <Level skill={skill} />
                </li>
              ))}
            </ul>
          </div>
        </InteractiveCard>
      )}
    </SkillFlow>
  );
}

/** Timeline: categories are stops on the same line as the career entries. */
export function TrackSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  return (
    <ol className="relative space-y-6">
      <span
        aria-hidden="true"
        className={`absolute bottom-2 left-[7px] top-2 w-0.5 ${isDark ? "bg-slate-800" : "bg-slate-200"}`}
      />
      {groups.map(([category, items]) => (
        <li key={category} className="tpl-skill-row relative pl-9">
          <span
            aria-hidden="true"
            style={{ borderColor: accentColor }}
            className={`absolute left-0 top-1 h-4 w-4 rounded-full border-[3px] ${
              isDark ? "bg-slate-950" : "bg-white"
            }`}
          />
          <h3
            className={`text-sm font-bold leading-6 ${isDark ? "text-white" : "text-slate-950"}`}
          >
            {category}
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {items.map((skill) => (
              <li
                key={skill.id}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                  isDark
                    ? "bg-slate-800/80 text-slate-200"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <span>{skill.name}</span>
                <Level skill={skill} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

const GLASS_GLOWS = ["#a855f7", "#38bdf8", "#f472b6", "#34d399", "#fbbf24"];

/** Glassmorphism: frosted panes, each lit from behind by its own light. */
export function FrostedPaneSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  return (
    <SkillFlow groups={groups}>
      {(category, items, i) => (
        <InteractiveCard
          index={i}
          className={`relative w-full overflow-hidden rounded-3xl border p-5 ${
            isDark
              ? "border-white/20 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
              : "border-white bg-white/55 shadow-[inset_0_1px_0_#fff,0_8px_24px_-12px_rgba(15,23,42,0.2)]"
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-14 h-40 w-40 rounded-full blur-2xl"
            style={{
              backgroundColor:
                i === 0 ? accentColor : GLASS_GLOWS[i % GLASS_GLOWS.length],
              opacity: isDark ? 0.4 : 0.3,
            }}
          />
          <h3
            className={`relative text-base font-bold ${isDark ? "text-white" : "text-slate-950"}`}
          >
            {category}
          </h3>
          <ul className="relative mt-3 flex flex-wrap gap-2">
            {items.map((skill) => (
              <li
                key={skill.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  isDark
                    ? "border-white/20 bg-white/10 text-white"
                    : "border-white bg-white/75 text-slate-800"
                }`}
              >
                <SkillGlyph
                  name={skill.name}
                  className="h-3.5 w-3.5 shrink-0 opacity-75"
                />
                <span>{skill.name}</span>
                <Level skill={skill} />
              </li>
            ))}
          </ul>
        </InteractiveCard>
      )}
    </SkillFlow>
  );
}

/** Editorial: set like the index at the back of a book. */
export function BookIndexSkills({
  groups,
  accentColor,
  isDark,
}: SkillSectionProps) {
  return (
    <div className="tpl-skill-index">
      {groups.map(([category, items]) => (
        <div
          key={category}
          className={`mb-6 ${groups.length > 1 ? "break-inside-avoid-column" : ""}`}
        >
          <h3
            style={{ color: accentColor }}
            className="font-serif text-xl font-bold italic leading-tight"
          >
            {category}
          </h3>
          <ul
            className={`mt-1.5 font-sans text-sm leading-relaxed ${
              isDark ? "text-neutral-200" : "text-neutral-800"
            }`}
          >
            {items.map((skill) => (
              <li key={skill.id}>
                <span>{skill.name}</span> <Level skill={skill} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
