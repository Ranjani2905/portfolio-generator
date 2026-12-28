import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  PortfolioDataSchema,
  PortfolioSettingsSchema,
} from "@/lib/portfolio-schema";
import { buildApiUrl, resolveAssetUrl } from "@/lib/api";
import { PublicPortfolioClient } from "@/components/PublicPortfolioClient";

interface PublicPortfolioApiResponse {
  portfolio: {
    id: string;
    slug: string;
    title: string;
    templateId: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    showResumeDl: boolean;
    enableChatbot: boolean;
    content: unknown;
    settings: unknown;
  };
}

async function fetchPublicPortfolio(
  slug: string
): Promise<PublicPortfolioApiResponse["portfolio"] | null> {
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolio(slug);

  if (!portfolio) {
    return { title: "Portfolio Not Found | Portfolia AI" };
  }

  return {
    title: portfolio.seoTitle || portfolio.title,
    description:
      portfolio.seoDescription ||
      `${portfolio.title} — Built with Portfolia AI`,
  };
}

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolio(slug);

  if (!portfolio) {
    notFound();
  }

  const publicData = PortfolioDataSchema.parse(portfolio.content);
  if (publicData.personal.profileImage) {
    publicData.personal.profileImage = resolveAssetUrl(
      publicData.personal.profileImage
    );
  }
  publicData.projects = publicData.projects.map((p) => ({
    ...p,
    imageUrl: p.imageUrl ? resolveAssetUrl(p.imageUrl) : p.imageUrl,
  }));

  const settings = PortfolioSettingsSchema.parse(portfolio.settings);

  return (
    <PublicPortfolioClient
      slug={portfolio.slug}
      templateId={portfolio.templateId}
      data={publicData}
      settings={settings}
      showResumeDownload={portfolio.showResumeDl}
      enableChatbot={portfolio.enableChatbot}
    />
  );
}
