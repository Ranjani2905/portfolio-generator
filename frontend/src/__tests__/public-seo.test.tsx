import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";

vi.mock("@/components/PublicPortfolioClient", () => ({
  PublicPortfolioClient: ({ slug }: { slug: string }) => (
    <div data-testid="public-portfolio-client">{slug}</div>
  ),
}));

import PublicPortfolioPage, { generateMetadata } from "@/app/p/[slug]/page";
import {
  buildPortfolioJsonLd,
  extractTwitterHandle,
  truncateSeoText,
} from "@/lib/public-portfolio";
import { createEmptyPortfolioData } from "@/lib/portfolio-schema";

describe("Public Portfolio SEO & OpenGraph Metadata", () => {
  const originalEnv = process.env.NEXT_PUBLIC_APP_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = "https://portfolia.example.com";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = originalEnv;
    vi.restoreAllMocks();
  });

  it("generates rich OpenGraph profile and X summary_large_image metadata from portfolio content", async () => {
    const content = createEmptyPortfolioData("Aarav Mehta", "aarav@example.com");
    content.personal.title = "Senior Full-Stack Engineer";
    content.personal.location = "Bengaluru, India";
    content.personal.profileImage = "/api/assets/avatar-123";
    content.summary =
      "Building resilient AI developer tools, distributed backends, and high-craft Next.js interfaces.";
    content.skills = [
      { id: "s1", name: "TypeScript", category: "Technical Skills" },
      { id: "s2", name: "Next.js", category: "Technical Skills" },
      { id: "s3", name: "NestJS", category: "Technical Skills" },
    ];
    content.socialLinks = [
      { id: "l1", platform: "X", url: "https://x.com/aarav_codes", label: "X" },
      {
        id: "l2",
        platform: "LinkedIn",
        url: "https://linkedin.com/in/aarav-mehta",
        label: "LinkedIn",
      },
    ];

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        portfolio: {
          id: "p-1",
          slug: "aarav-mehta",
          title: "Aarav Mehta Portfolio",
          templateId: "developer-dark",
          seoTitle: null,
          seoDescription: null,
          showResumeDl: true,
          enableChatbot: true,
          content,
          settings: {},
        },
      }),
    } as Response);

    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "aarav-mehta" }),
    });

    expect(metadata.title).toBe(
      "Aarav Mehta — Senior Full-Stack Engineer | Portfolia AI"
    );
    expect(metadata.description).toContain("Building resilient AI developer tools");
    expect(metadata.alternates?.canonical).toBe(
      "https://portfolia.example.com/p/aarav-mehta"
    );
    expect(metadata.robots).toEqual({ index: true, follow: true });

    expect(metadata.openGraph).toMatchObject({
      type: "profile",
      firstName: "Aarav",
      lastName: "Mehta",
      username: "aarav-mehta",
      title: "Aarav Mehta — Senior Full-Stack Engineer",
      url: "https://portfolia.example.com/p/aarav-mehta",
      siteName: "Portfolia AI",
      locale: "en_US",
    });

    const ogImages = metadata.openGraph?.images as Array<{
      url: string;
      width?: number;
      height?: number;
    }>;
    expect(ogImages[0]).toMatchObject({
      url: "https://portfolia.example.com/p/aarav-mehta/opengraph-image",
      width: 1200,
      height: 630,
    });
    expect(ogImages[1]?.url).toContain("/api/assets/avatar-123");

    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Aarav Mehta — Senior Full-Stack Engineer",
      creator: "@aarav_codes",
    });
  });

  it("prefers explicit seoTitle and seoDescription and truncates long descriptions", async () => {
    const content = createEmptyPortfolioData("Hayden Smith", "hayden@example.com");
    const longSeoDescription =
      "Custom summary highlighting over five years of full-stack TypeScript engineering, cloud architecture, and design systems leadership across fast-growing developer platforms and SaaS teams worldwide.";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        portfolio: {
          id: "p-2",
          slug: "hayden-smith",
          title: "Hayden Portfolio",
          templateId: "modern-minimal",
          seoTitle: "Hayden Smith | Staff Frontend Architect",
          seoDescription: longSeoDescription,
          showResumeDl: false,
          enableChatbot: false,
          content,
          settings: {},
        },
      }),
    } as Response);

    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "hayden-smith" }),
    });

    expect(metadata.title).toBe("Hayden Smith | Staff Frontend Architect");
    expect(metadata.openGraph?.title).toBe(
      "Hayden Smith | Staff Frontend Architect"
    );
    expect(metadata.description!.length).toBeLessThanOrEqual(160);
    expect(metadata.description!.endsWith("…")).toBe(true);
  });

  it("returns non-indexed fallback metadata when portfolio is not found", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "missing-slug" }),
    });

    expect(metadata.title).toBe("Portfolio Not Found | Portfolia AI");
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.twitter).toMatchObject({ card: "summary" });
  });

  it("extracts X/Twitter handles safely and renders JSON-LD ProfilePage script", async () => {
    expect(
      extractTwitterHandle([
        { id: "1", platform: "X", url: "https://x.com/intent/tweet", label: "" },
        { id: "2", platform: "Twitter", url: "https://twitter.com/ranjani_dev", label: "" },
      ])
    ).toBe("@ranjani_dev");

    expect(truncateSeoText("Short summary", 160)).toBe("Short summary");

    const content = createEmptyPortfolioData("Ranjani S", "ranjani@example.com");
    content.personal.title = "Product Engineer";
    content.skills = [{ id: "s1", name: "React", category: "Technical Skills" }];

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        portfolio: {
          id: "p-3",
          slug: "ranjani-s",
          title: "Ranjani Portfolio",
          templateId: "modern-minimal",
          seoTitle: null,
          seoDescription: null,
          showResumeDl: true,
          enableChatbot: false,
          publishedAt: "2026-12-28T05:00:00.000Z",
          content,
          settings: {},
        },
      }),
    } as Response);

    const pageElement = await PublicPortfolioPage({
      params: Promise.resolve({ slug: "ranjani-s" }),
    });
    const { container, getByTestId } = render(pageElement);

    expect(getByTestId("public-portfolio-client")).toHaveTextContent("ranjani-s");
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeTruthy();
    const parsedJsonLd = JSON.parse(script!.textContent || "{}");
    expect(parsedJsonLd["@type"]).toBe("ProfilePage");
    expect(parsedJsonLd.mainEntity["@type"]).toBe("Person");
    expect(parsedJsonLd.mainEntity.name).toBe("Ranjani S");

    const built = buildPortfolioJsonLd(
      {
        id: "p-3",
        slug: "ranjani-s",
        title: "Ranjani Portfolio",
        templateId: "modern-minimal",
        showResumeDl: true,
        enableChatbot: false,
        content,
        settings: {},
      },
      content
    );
    expect(built.url).toBe("https://portfolia.example.com/p/ranjani-s");
  });
});
