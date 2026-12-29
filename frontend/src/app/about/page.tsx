import React from "react";
import { PageHeader, PageShell } from "@/components/ui/PageShell";
import { CARD } from "@/components/ui/styles";

export default function AboutPage() {
  return (
    <PageShell>
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-8">
        <PageHeader
          align="center"
          eyebrow="About Portfolia AI"
          title="Your Resume. Your Story."
          accent="Your Portfolio."
          subtitle="Portfolia AI makes professional online portfolio creation accessible to students, software engineers, designers, analysts, managers, and freelancers — without needing to write HTML/CSS or spend hours on manual entry."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              title: "1. Understand",
              desc: "Extract and structure resume data using digital document parsing, OCR, and schema-validated AI.",
            },
            {
              title: "2. Create",
              desc: "Convert unstructured career history into a clean, reusable portfolio data model.",
            },
            {
              title: "3. Customize",
              desc: "Switch among 10 distinct templates, personalize typography and colors, and toggle section visibility.",
            },
            {
              title: "4. Showcase",
              desc: "Publish to a fast, SEO-friendly URL with QR sharing, PDF export, and privacy-first analytics.",
            },
          ].map((pillar) => (
            <div key={pillar.title} className={`${CARD} p-6`}>
              <h2 className="font-bold text-slate-900">{pillar.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{pillar.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-indigo-200/90 bg-indigo-50/80 p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">
            Our AI Accuracy &amp; Privacy Commitment
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>
              Never fabricates companies, job titles, dates, degrees, or
              achievements.
            </li>
            <li>
              Preserves original uploaded resumes separately from edited
              portfolio content.
            </li>
            <li>
              Requires explicit user consent before AI processing and explicit
              approval before publishing.
            </li>
            <li>
              Never exposes private resume files or hidden contact fields on
              public portfolio routes.
            </li>
          </ul>
        </div>
      </main>
    </PageShell>
  );
}
