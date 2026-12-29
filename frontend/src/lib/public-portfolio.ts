import { cache } from "react";
import type { Metadata } from "next";
import { buildApiUrl, resolveAssetUrl } from "@/lib/api";
import {
  PortfolioDataSchema,
  type PortfolioData,
  type SocialLink,
} from "@/lib/portfolio-schema";

export interface PublicPortfolioRecord {
  id: string;
  slug: string;
  title: string;
  templateId: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  showResumeDl: boolean;
  enableChatbot: boolean;
  publishedAt?: string | null;
  content: unknown;
  settings: unknown;
}

interface PublicPortfolioApiResponse {
  portfolio?: PublicPortfolioRecord | null;
}

const RESERVED_TWITTER_SEGMENTS = new Set([
  "home",
  "explore",
  "notifications",
  "messages",
  "search",
  "intent",
  "share",
  "i",
  "hashtag",
  "compose",
  "settings",
]);

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function truncateSeoText(value: string, maxLength = 160): string {
  const clean = normalizeWhitespace(value);
  if (!clean || clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLength * 0.55) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[.,;:\-–—\s]+$/, "")}…`;
}

export function getAppBaseUrl(): string {
  const configuredAppUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.SITE_URL ||
    ""
  ).trim();
  const isLocalConfigured = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
    configuredAppUrl
  );

  const raw =
    (configuredAppUrl && !(process.env.VERCEL && isLocalConfigured)
      ? configuredAppUrl
      : "") ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    (process.env.VERCEL ? "https://frontend-omega-sable-15.vercel.app" : "http://localhost:3000");

  const trimmed = raw.trim().replace(/\/+$/, "");
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `${trimmed.startsWith("localhost") ? "http" : "https"}://${trimmed}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return "http://localhost:3000";
  }
}

export function extractTwitterHandle(socialLinks: SocialLink[]): string | undefined {
  for (const link of socialLinks) {
    const raw = (link.url || "").trim();
    if (!raw) continue;
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      const host = url.hostname.replace(/^www\./i, "").toLowerCase();
      if (host !== "twitter.com" && host !== "x.com") continue;
      const firstSegment = url.pathname.split("/").filter(Boolean)[0];
      if (!firstSegment) continue;
      const clean = firstSegment.replace(/^@/, "");
      if (!clean || RESERVED_TWITTER_SEGMENTS.has(clean.toLowerCase())) continue;
      if (/^[A-Za-z0-9_]{1,15}$/.test(clean)) {
        return `@${clean}`;
      }
    } catch {
      continue;
    }
  }
  return undefined;
}

export const fetchPublicPortfolio = cache(
  async (slug: string): Promise<PublicPortfolioRecord | null> => {
    try {
      const res = await fetch(
        buildApiUrl(`/api/public/portfolios/${encodeURIComponent(slug)}`),
        { cache: "no-store" }
      );
      if (!res.ok) return null;
      const json = (await res.json()) as PublicPortfolioApiResponse;
      return json.portfolio || null;
    } catch {
      return null;
    }
  }
);

function buildSynthesizedDescription(
  portfolio: PublicPortfolioRecord,
  data: PortfolioData | null
): string {
  if (!data) {
    return `${normalizeWhitespace(portfolio.title || "Portfolio")} — Built with Portfolia AI`;
  }

  const name = normalizeWhitespace(data.personal.name);
  const role = normalizeWhitespace(data.personal.title);
  const location = normalizeWhitespace(
    data.personal.location ||
      [data.personal.city, data.personal.state, data.personal.country]
        .filter(Boolean)
        .join(", ")
  );

  const introParts = [name, role].filter(Boolean);
  const intro = introParts.join(" — ");
  const where = location ? ` (${location})` : "";
  const skillNames = data.skills
    .map((s) => normalizeWhitespace(s.name))
    .filter(Boolean)
    .slice(0, 5);

  const segments: string[] = [];
  if (intro) {
    segments.push(`${intro}${where}.`);
  } else if (portfolio.title.trim()) {
    segments.push(`${normalizeWhitespace(portfolio.title)}.`);
  }

  if (skillNames.length > 0) {
    segments.push(`Skills: ${skillNames.join(", ")}.`);
  }

  if (data.projects.length > 0 || data.experience.length > 0) {
    segments.push("Explore experience, projects, and credentials on Portfolia AI.");
  }

  return (
    segments.join(" ") ||
    `${normalizeWhitespace(portfolio.title || "Portfolio")} — Built with Portfolia AI`
  );
}

export function buildPortfolioMetadata(
  portfolio: PublicPortfolioRecord | null
): Metadata {
  const baseUrl = getAppBaseUrl();
  const metadataBase = new URL(baseUrl);

  if (!portfolio) {
    return {
      metadataBase,
      title: "Portfolio Not Found | Portfolia AI",
      description: "This portfolio does not exist or is currently private.",
      robots: { index: false, follow: false },
      openGraph: {
        type: "website",
        title: "Portfolio Not Found | Portfolia AI",
        description: "This portfolio does not exist or is currently private.",
        siteName: "Portfolia AI",
      },
      twitter: {
        card: "summary",
        title: "Portfolio Not Found | Portfolia AI",
        description: "This portfolio does not exist or is currently private.",
      },
    };
  }

  const parsed = PortfolioDataSchema.safeParse(portfolio.content);
  const data = parsed.success ? parsed.data : null;

  const name = normalizeWhitespace(data?.personal.name || "");
  const role = normalizeWhitespace(data?.personal.title || "");
  const customSeoTitle = normalizeWhitespace(portfolio.seoTitle || "");
  const portfolioTitle = normalizeWhitespace(portfolio.title || "");

  const socialTitle =
    customSeoTitle ||
    (name && role ? `${name} — ${role}` : portfolioTitle || name || "Portfolio");

  const pageTitle =
    customSeoTitle ||
    (name && role
      ? `${name} — ${role} | Portfolia AI`
      : portfolioTitle
        ? `${portfolioTitle} | Portfolia AI`
        : name
          ? `${name} — Portfolio | Portfolia AI`
          : "Portfolio | Portfolia AI");

  const customSeoDescription = normalizeWhitespace(portfolio.seoDescription || "");
  const summary = normalizeWhitespace(data?.summary || "");
  const rawDescription =
    customSeoDescription || summary || buildSynthesizedDescription(portfolio, data);
  const description = truncateSeoText(rawDescription, 160);

  const canonicalUrl = `${baseUrl}/p/${encodeURIComponent(portfolio.slug)}`;
  const ogImageUrl = `${canonicalUrl}/opengraph-image`;
  const imageAlt = `${socialTitle} portfolio preview`;

  const resolvedProfileImage = data?.personal.profileImage
    ? resolveAssetUrl(data.personal.profileImage)
    : "";

  const ogImages: Array<{
    url: string;
    width?: number;
    height?: number;
    alt: string;
    type?: string;
  }> = [
    {
      url: ogImageUrl,
      width: 1200,
      height: 630,
      alt: imageAlt,
      type: "image/png",
    },
  ];

  if (resolvedProfileImage && /^https?:\/\//i.test(resolvedProfileImage)) {
    ogImages.push({
      url: resolvedProfileImage,
      alt: `${name || socialTitle} profile photo`,
    });
  }

  const nameTokens = name ? name.split(" ") : [];
  const firstName = nameTokens[0];
  const lastName = nameTokens.length > 1 ? nameTokens.slice(1).join(" ") : undefined;

  const openGraph: Metadata["openGraph"] = name
    ? {
        type: "profile",
        firstName,
        lastName,
        username: portfolio.slug,
        title: socialTitle,
        description,
        url: canonicalUrl,
        siteName: "Portfolia AI",
        locale: "en_US",
        images: ogImages,
      }
    : {
        type: "website",
        title: socialTitle,
        description,
        url: canonicalUrl,
        siteName: "Portfolia AI",
        locale: "en_US",
        images: ogImages,
      };

  const twitterCreator = data ? extractTwitterHandle(data.socialLinks) : undefined;
  const twitter: Metadata["twitter"] = {
    card: "summary_large_image",
    title: socialTitle,
    description,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: imageAlt,
      },
    ],
    ...(twitterCreator ? { creator: twitterCreator } : {}),
  };

  const keywords = Array.from(
    new Set(
      [
        role,
        ...(data?.skills.map((s) => normalizeWhitespace(s.name)) || []).slice(0, 10),
        "portfolio",
        "resume",
        "Portfolia AI",
      ].filter(Boolean)
    )
  );

  return {
    metadataBase,
    title: pageTitle,
    description,
    keywords,
    authors: name ? [{ name, url: canonicalUrl }] : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph,
    twitter,
  };
}

export function buildPortfolioJsonLd(
  portfolio: PublicPortfolioRecord,
  data: PortfolioData
): Record<string, unknown> {
  const baseUrl = getAppBaseUrl();
  const canonicalUrl = `${baseUrl}/p/${encodeURIComponent(portfolio.slug)}`;
  const sameAs = Array.from(
    new Set(
      [
        data.personal.linkedinUrl,
        data.personal.githubUrl,
        data.personal.portfolioUrl,
        ...data.socialLinks.map((l) => l.url),
      ]
        .map((u) => (u || "").trim())
        .filter((u) => /^https?:\/\//i.test(u))
    )
  );

  const locationLabel = normalizeWhitespace(
    data.personal.location ||
      [data.personal.city, data.personal.state, data.personal.country]
        .filter(Boolean)
        .join(", ")
  );

  const person: Record<string, unknown> = {
    "@type": "Person",
    name: data.personal.name || portfolio.title,
    url: canonicalUrl,
  };

  if (data.personal.title) person.jobTitle = data.personal.title;
  if (data.summary) person.description = truncateSeoText(data.summary, 280);
  if (data.personal.profileImage && /^https?:\/\//i.test(data.personal.profileImage)) {
    person.image = data.personal.profileImage;
  }
  if (locationLabel) {
    person.homeLocation = {
      "@type": "Place",
      name: locationLabel,
    };
  }
  if (data.skills.length > 0) {
    person.knowsAbout = data.skills.map((s) => s.name).filter(Boolean).slice(0, 15);
  }
  if (sameAs.length > 0) {
    person.sameAs = sameAs;
  }

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: canonicalUrl,
    name: portfolio.seoTitle || portfolio.title,
    ...(portfolio.publishedAt ? { dateModified: portfolio.publishedAt } : {}),
    mainEntity: person,
  };
}
