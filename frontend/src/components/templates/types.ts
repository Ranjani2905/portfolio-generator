"use client";

import { useState } from "react";
import type {
  PortfolioData,
  PortfolioSettings,
  SectionKey,
} from "@/lib/portfolio-schema";

export type TemplateThemeMode = "light" | "dark";

export interface TemplateRenderProps {
  data: PortfolioData;
  settings: PortfolioSettings;
  onTrackEvent?: (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK",
    targetItem?: string
  ) => void;
  showResumeDownload?: boolean;
  themeMode?: TemplateThemeMode;
  onToggleTheme?: () => void;
}

export const DARK_DEFAULT_TEMPLATES = new Set([
  "developer-dark",
  "visual-showcase",
  "glassmorphism",
]);

export function resolveInitialTheme(
  templateId: string,
  settings: PortfolioSettings
): TemplateThemeMode {
  if (settings.backgroundStyle === "dark") return "dark";
  if (
    settings.backgroundStyle === "clean" ||
    settings.backgroundStyle === "subtle"
  ) {
    return "light";
  }
  return DARK_DEFAULT_TEMPLATES.has(templateId) ? "dark" : "light";
}

export function useTemplateTheme(
  defaultDark: boolean,
  settings: PortfolioSettings,
  controlledMode?: TemplateThemeMode,
  controlledToggle?: () => void
): { isDark: boolean; toggleTheme: () => void } {
  const [localDark, setLocalDark] = useState<boolean>(
    settings.backgroundStyle === "dark"
      ? true
      : settings.backgroundStyle === "clean" ||
          settings.backgroundStyle === "subtle"
        ? false
        : defaultDark
  );

  if (controlledMode && controlledToggle) {
    return {
      isDark: controlledMode === "dark",
      toggleTheme: controlledToggle,
    };
  }

  return {
    isDark: localDark,
    toggleTheme: () => setLocalDark((d) => !d),
  };
}

export function getVisibleSections(settings: PortfolioSettings): SectionKey[] {
  const hidden = new Set(settings.hiddenSections || []);
  return (settings.sectionOrder || []).filter((k) => !hidden.has(k));
}

export function getFontClass(fontFamily: PortfolioSettings["fontFamily"]): string {
  if (fontFamily === "serif") return "font-serif";
  if (fontFamily === "mono") return "font-mono";
  return "font-sans";
}

export function groupSkillsByCategory(
  skills: PortfolioData["skills"]
): [string, PortfolioData["skills"]][] {
  const map = new Map<string, PortfolioData["skills"]>();
  for (const skill of skills) {
    const cat = skill.category || "Technical";
    const arr = map.get(cat) || [];
    arr.push(skill);
    map.set(cat, arr);
  }
  return Array.from(map.entries());
}

/** Luminance with 4.5:1 contrast against white and against the dark page backgrounds. */
const MID_LUMINANCE = 0.18;

function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Keeps an accent readable on the page it sits on: lightened when too dark for
 * a dark page ("dark"), deepened when too pale for a white one ("light").
 * Returns hex because templates append an alpha suffix to it.
 */
export function readableAccent(hex: string, page: "dark" | "light"): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return hex;
  let rgb = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16));
  const target = page === "dark" ? 255 : 0;
  const ok = () =>
    page === "dark"
      ? luminance(rgb) >= MID_LUMINANCE
      : luminance(rgb) <= MID_LUMINANCE;
  while (!ok()) {
    rgb = rgb.map((v) => v + (target - v) * 0.04);
  }
  return `#${rgb
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "PA"
  );
}
