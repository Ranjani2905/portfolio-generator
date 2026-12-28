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
