import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  PortfolioDataSchema,
  PortfolioSettingsSchema,
} from "@/lib/portfolio-schema";
import { resolveAssetUrl } from "@/lib/api";
import {
  buildPortfolioJsonLd,
  buildPortfolioMetadata,
  fetchPublicPortfolio,
} from "@/lib/public-portfolio";
import { PublicPortfolioClient } from "@/components/PublicPortfolioClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolio(slug);
  return buildPortfolioMetadata(portfolio);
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
  const jsonLd = buildPortfolioJsonLd(portfolio, publicData);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PublicPortfolioClient
        slug={portfolio.slug}
        templateId={portfolio.templateId}
        data={publicData}
        settings={settings}
        showResumeDownload={portfolio.showResumeDl}
        enableChatbot={portfolio.enableChatbot}
      />
    </>
  );
}
