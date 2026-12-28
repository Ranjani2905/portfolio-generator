"use client";

import React, { useEffect, useState } from "react";
import type { PortfolioData, PortfolioSettings } from "@/lib/portfolio-schema";
import { resolveInitialTheme, type TemplateThemeMode } from "./types";
import { MinimalProfessionalTemplate } from "./MinimalProfessionalTemplate";
import { DeveloperDarkTemplate } from "./DeveloperDarkTemplate";
import { CreativeDesignerTemplate } from "./CreativeDesignerTemplate";
import { ExecutiveTemplate } from "./ExecutiveTemplate";
import { StudentFresherTemplate } from "./StudentFresherTemplate";
import { ModernGradientTemplate } from "./ModernGradientTemplate";
import { VisualShowcaseTemplate } from "./VisualShowcaseTemplate";
import { TimelineTemplate } from "./TimelineTemplate";
import { GlassmorphismTemplate } from "./GlassmorphismTemplate";
import { EditorialStyleTemplate } from "./EditorialStyleTemplate";

export function PortfolioRenderer({
  templateId,
  data,
  settings,
  onTrackEvent,
  showResumeDownload = false,
}: {
  templateId: string;
  data: PortfolioData;
  settings: PortfolioSettings;
  onTrackEvent?: (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK",
    targetItem?: string
  ) => void;
  showResumeDownload?: boolean;
}) {
  const [themeMode, setThemeMode] = useState<TemplateThemeMode>(() =>
    resolveInitialTheme(templateId, settings)
  );

  useEffect(() => {
    setThemeMode(resolveInitialTheme(templateId, settings));
  }, [templateId, settings.backgroundStyle]);

  const props = {
    data,
    settings,
    onTrackEvent,
    showResumeDownload,
    themeMode,
    onToggleTheme: () =>
      setThemeMode((prev) => (prev === "dark" ? "light" : "dark")),
  };

  switch (templateId) {
    case "developer-dark":
      return <DeveloperDarkTemplate {...props} />;
    case "creative-designer":
      return <CreativeDesignerTemplate {...props} />;
    case "executive":
      return <ExecutiveTemplate {...props} />;
    case "student-fresher":
      return <StudentFresherTemplate {...props} />;
    case "modern-gradient":
      return <ModernGradientTemplate {...props} />;
    case "visual-showcase":
      return <VisualShowcaseTemplate {...props} />;
    case "timeline":
      return <TimelineTemplate {...props} />;
    case "glassmorphism":
      return <GlassmorphismTemplate {...props} />;
    case "editorial-style":
      return <EditorialStyleTemplate {...props} />;
    case "minimal-professional":
    default:
      return <MinimalProfessionalTemplate {...props} />;
  }
}
