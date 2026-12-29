import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHeader, PageShell } from "@/components/ui/PageShell";
import {
  BTN_LG,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD,
} from "@/components/ui/styles";

export default function PricingPage() {
  const freeFeatures = [
    "Resume upload (PDF, DOCX, PNG/JPG OCR)",
    "Guided portfolio forms & review",
    "All 10 core portfolio templates",
    "Basic AI writing improvements & completeness check",
    "Unique public portfolio URL (/p/your-name)",
  ];

  const proFeatures = [
    "Everything in Free",
    "Unlimited portfolios & version history",
    "Job Role-Based portfolio optimization",
    "AI Portfolio Visitor Chatbot",
    "Full privacy-first visitor & project analytics",
    "Custom domain support (roadmap)",
  ];

  return (
    <PageShell>
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <PageHeader
          align="center"
          eyebrow="Pricing"
          title="Simple,"
          accent="Transparent Plans"
          subtitle="Start building your portfolio free. All core features are unlocked in this MVP edition."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className={`${CARD} p-8 flex flex-col justify-between`}>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Free Plan</h2>
              <p className="mt-1 text-sm text-slate-500">
                Everything needed to launch your first portfolio.
              </p>
              <div className="mt-6 text-4xl font-extrabold text-slate-900">
                $0{" "}
                <span className="text-sm font-normal text-slate-500">
                  / forever
                </span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {freeFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/signup" className={`${BTN_SECONDARY} ${BTN_LG} mt-8`}>
              Get Started Free
            </Link>
          </div>

          <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-xl flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold">
                Pro Preview
              </span>
              <h2 className="mt-3 text-xl font-bold">Pro Plan</h2>
              <p className="mt-1 text-sm text-slate-300">
                For active job seekers, consultants, and multi-role creators.
              </p>
              <div className="mt-6 text-4xl font-extrabold">
                $12{" "}
                <span className="text-sm font-normal text-slate-400">
                  / month (planned)
                </span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {proFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-brand-400 mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/signup" className={`${BTN_PRIMARY} ${BTN_LG} mt-8`}>
              Try All Features Free in MVP
            </Link>
          </div>
        </div>
      </main>
    </PageShell>
  );
}
