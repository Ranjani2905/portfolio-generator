import React from "react";
import {
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Github,
  Linkedin,
  Globe,
  Download,
  Sun,
  Moon,
} from "lucide-react";
import type { PortfolioData, SectionKey } from "@/lib/portfolio-schema";
import type { TemplateRenderProps } from "./types";

export function ThemeToggleButton({
  isDark,
  onToggle,
  accentColor,
  onHeroBanner = false,
}: {
  isDark: boolean;
  onToggle: () => void;
  accentColor?: string;
  onHeroBanner?: boolean;
}) {
  const useLightText = isDark || onHeroBanner;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
      className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
        useLightText
          ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
      }`}
    >
      {isDark ? (
        <>
          <Sun
            className="h-3.5 w-3.5"
            style={accentColor ? { color: accentColor } : undefined}
          />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}

export function SocialIcon({ platform }: { platform: string }) {
  const lower = platform.toLowerCase();
  if (lower.includes("github")) return <Github className="h-4 w-4" />;
  if (lower.includes("linkedin")) return <Linkedin className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

export function ContactBadges({
  data,
  onTrackEvent,
  dark = false,
}: {
  data: PortfolioData;
  onTrackEvent?: TemplateRenderProps["onTrackEvent"];
  dark?: boolean;
}) {
  const pillClass = dark
    ? "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:bg-white/10 transition"
    : "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 transition";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {data.personal.location && (
        <span className={pillClass}>
          <MapPin className="h-3.5 w-3.5" />
          {data.personal.location}
        </span>
      )}
      {data.personal.email && (
        <a
          href={`mailto:${data.personal.email}`}
          onClick={() => onTrackEvent?.("CONTACT_CLICK", "email")}
          className={pillClass}
        >
          <Mail className="h-3.5 w-3.5" />
          {data.personal.email}
        </a>
      )}
      {data.personal.phone && (
        <a
          href={`tel:${data.personal.phone}`}
          onClick={() => onTrackEvent?.("CONTACT_CLICK", "phone")}
          className={pillClass}
        >
          <Phone className="h-3.5 w-3.5" />
          {data.personal.phone}
        </a>
      )}
      {data.socialLinks
        .filter((l) => l.url)
        .map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackEvent?.("CONTACT_CLICK", link.platform)}
            className={pillClass}
          >
            <SocialIcon platform={link.platform} />
            {link.label || link.platform}
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
        ))}
    </div>
  );
}

export function ResumePrintButton({
  onTrackEvent,
  accentColor,
  dark = false,
}: {
  onTrackEvent?: TemplateRenderProps["onTrackEvent"];
  accentColor: string;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onTrackEvent?.("RESUME_DOWNLOAD", "pdf_export");
        if (typeof window !== "undefined") window.print();
      }}
      style={
        !dark ? { borderColor: accentColor, color: accentColor } : undefined
      }
      className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
        dark
          ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
          : "bg-white hover:bg-slate-50"
      }`}
    >
      <Download className="h-3.5 w-3.5" />
      Save PDF
    </button>
  );
}

/** Achievement bullets for a job or project. Renders nothing when empty. */
export function HighlightList({
  items,
  accentColor,
  className = "",
}: {
  items: string[];
  accentColor: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul className={`mt-3 space-y-1.5 text-sm leading-relaxed ${className}`}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span
            aria-hidden="true"
            style={{ backgroundColor: accentColor }}
            className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function hasSectionContent(
  data: PortfolioData,
  key: SectionKey
): boolean {
  switch (key) {
    case "summary":
      return Boolean(data.summary.trim());
    case "skills":
      return data.skills.length > 0;
    case "experience":
      return data.experience.length > 0;
    case "projects":
      return data.projects.length > 0;
    case "education":
      return data.education.length > 0;
    case "certifications":
      return data.certifications.length > 0;
    case "achievements":
      return data.achievements.length > 0;
    case "contact":
      return true;
  }
}
