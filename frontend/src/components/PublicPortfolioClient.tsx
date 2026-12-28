"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail, Send, X } from "lucide-react";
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
  const [contactOpen, setContactOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sendSuccess, setSendSuccess] = useState("");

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

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSendError("");
    setSendSuccess("");
    setSending(true);
    try {
      const res = await apiFetch(`/api/public/portfolios/${slug}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderEmail,
          subject,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSendError(json.error || "Unable to deliver message.");
        return;
      }
      setSendSuccess(json.message || "Message sent successfully.");
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setSendError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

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
        <Link href="/" className="font-semibold text-brand-600 hover:underline">
          Portfolia AI
        </Link>
      </footer>

      {/* Visitor Contact Inquiry Trigger */}
      <div className="fixed bottom-5 left-5 z-40 no-print">
        <button
          type="button"
          onClick={() => {
            setSendError("");
            setSendSuccess("");
            setContactOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 backdrop-blur px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-lg hover:bg-slate-50 transition"
        >
          <Mail className="h-3.5 w-3.5 text-brand-600" />
          Contact {data.personal.name?.split(" ")[0] || "Owner"}
        </button>
      </div>

      {contactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-contact-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 no-print"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="public-contact-title"
                className="text-base font-bold text-slate-900 flex items-center gap-2"
              >
                <Mail className="h-4 w-4 text-brand-600" />
                Send a message to {data.personal.name || "Portfolio Owner"}
              </h2>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Close contact form"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sendError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {sendError}
              </div>
            )}

            {sendSuccess ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{sendSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject (e.g. Role inquiry / Collaboration)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                />
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {enableChatbot && (
        <PortfolioChatbot
          slug={slug}
          ownerName={data.personal.name || "this portfolio"}
        />
      )}
    </div>
  );
}
