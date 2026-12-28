"use client";

import React, { useEffect } from "react";
import type { PortfolioData, PortfolioSettings } from "@/lib/portfolio-schema";
import { apiFetch } from "@/lib/api";
import { PortfolioRenderer } from "./templates/PortfolioRenderer";
import { PortfolioChatbot } from "./PortfolioChatbot";

export function PublicPortfolioClient({
  slug,
  templateId,
  data,
  settings,
  showResumeDownload,
  enableChatbot,
}: {
  slug: string;
  templateId: string;
  data: PortfolioData;
  settings: PortfolioSettings;
  showResumeDownload: boolean;
  enableChatbot: boolean;
}) {
  function trackEvent(
    eventType: "PAGE_VIEW" | "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK",
    targetItem?: string
  ) {
    apiFetch(`/api/public/portfolios/${slug}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType,
        targetItem,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      }),
    }).catch(() => {});
  }

  useEffect(() => {
    trackEvent("PAGE_VIEW");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <PortfolioRenderer
          templateId={templateId}
          data={data}
          settings={settings}
          onTrackEvent={trackEvent}
          showResumeDownload={showResumeDownload}
        />
      </div>

      <footer className="border-t border-slate-200/30 py-4 text-center text-xs text-slate-400 bg-white no-print">
        Built with{" "}
        <a href="/" className="font-semibold text-brand-600 hover:underline">
          Portfolia AI
        </a>
      </footer>

      {enableChatbot && (
        <PortfolioChatbot
          slug={slug}
          ownerName={data.personal.name || "this portfolio"}
        />
      )}
    </div>
  );
}
