import React from "react";
import Link from "next/link";
import {
  Upload,
  FormInput,
  MessageSquare,
  ScanText,
  Wand2,
  CheckCircle2,
  Sliders,
  Share2,
  BarChart3,
  Shield,
  Target,
  GitCompare,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function FeaturesPage() {
  const modules = [
    {
      icon: Upload,
      title: "1. Resume Upload & Parsing",
      desc: "Supports digital PDFs, DOCX files, and PNG/JPG scans with magic-byte validation and size limits.",
    },
    {
      icon: ScanText,
      title: "2. OCR + Structured Extraction",
      desc: "Extracts text with Tesseract OCR for scanned images and maps sections into a versioned JSON schema.",
    },
    {
      icon: FormInput,
      title: "3. Guided Forms & Review",
      desc: "Side-by-side verification with original resume text, highlighting uncertain or missing fields.",
    },
    {
      icon: MessageSquare,
      title: "4. AI-Assisted Creation Flow",
      desc: "Conversational Q&A onboarding that asks targeted follow-ups to populate portfolio sections.",
    },
    {
      icon: Wand2,
      title: "5. AI Content Assistant",
      desc: "Improve Writing, Make Concise, Professional Tone, Grammar Fix, Summary Generator, and Skill Categorizer.",
    },
    {
      icon: Sliders,
      title: "6. Live Editor & 10 Templates",
      desc: "Switch templates anytime, customize colors/fonts, reorder or hide sections, and preview Desktop/Tablet/Mobile.",
    },
    {
      icon: Target,
      title: "7. Job Role & ATS Checkers",
      desc: "Check ATS readability, transparent portfolio completeness score, and role-specific section emphasis.",
    },
    {
      icon: GitCompare,
      title: "8. Resume Update Comparison",
      desc: "Upload a revised resume to inspect field-by-field diffs before deciding which updates to apply.",
    },
    {
      icon: Share2,
      title: "9. Publishing, QR & PDF Export",
      desc: "Claim a unique /p/slug URL, configure SEO metadata, export clean PDF, and generate a scannable QR code.",
    },
    {
      icon: BarChart3,
      title: "10. Privacy-Conscious Analytics",
      desc: "Track visitors, page views, project clicks, contact clicks, and referral sources without storing raw IPs.",
    },
    {
      icon: CheckCircle2,
      title: "11. Public Portfolio AI Chatbot",
      desc: "Optional visitor Q&A widget answering strictly from your approved public portfolio sections.",
    },
    {
      icon: Shield,
      title: "12. Security & Consent Controls",
      desc: "Private file storage, prompt-injection defense, and full control over public vs private fields.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Everything You Need to Build and Share Your Portfolio
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Portfolia AI combines document parsing, OCR, ethical AI writing
            assistance, and reusable templates in one streamlined platform.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-4">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="font-bold text-slate-900">{m.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {m.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/create"
            className="inline-flex items-center rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Start Creating Your Portfolio
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
