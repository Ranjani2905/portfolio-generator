import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PageHeader, PageShell } from "@/components/ui/PageShell";
import { BTN_LG, BTN_PRIMARY, CARD } from "@/components/ui/styles";

export default function HowItWorksPage() {
  const pipeline = [
    {
      title: "1. Input Method",
      detail:
        "Choose Resume Upload (PDF, DOCX, PNG/JPG), Guided Manual Forms, or AI-Assisted Q&A.",
    },
    {
      title: "2. Validation & Document Detection",
      detail:
        "Server-side checks verify extension, MIME type, binary magic bytes, and size limits before processing.",
    },
    {
      title: "3. Digital Parsing or OCR",
      detail:
        "Digital PDFs and DOCX documents are parsed directly; scanned image resumes run through Tesseract OCR.",
    },
    {
      title: "4. AI Structuring & Schema Validation",
      detail:
        "Extracted text is treated as untrusted input, parsed into a strict versioned JSON schema, and checked for missing or uncertain fields.",
    },
    {
      title: "5. Human Review & Enhancement",
      detail:
        "Review extracted sections side-by-side with raw text, run ATS/completeness checks, and polish descriptions without inventing facts.",
    },
    {
      title: "6. Template Selection, Customization & Publish",
      detail:
        "Preview across 10 templates, customize branding, approve public fields, and publish to a unique URL.",
    },
  ];

  return (
    <PageShell>
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <PageHeader
          align="center"
          eyebrow="How It Works"
          title="How Portfolia AI"
          accent="Works"
          subtitle="OCR extracts text, AI understands structure without fabricating facts, and reusable templates turn your approved JSON data into a live site."
        />

        <div className="mt-10 space-y-4">
          {pipeline.map((step, i) => (
            <React.Fragment key={step.title}>
              <div className={`${CARD} p-6`}>
                <h2 className="font-bold text-slate-900">{step.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{step.detail}</p>
              </div>
              {i < pipeline.length - 1 && (
                <div className="flex justify-center text-slate-400">
                  <ArrowDown className="h-5 w-5" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/create" className={`${BTN_PRIMARY} ${BTN_LG}`}>
            Try It Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </PageShell>
  );
}
