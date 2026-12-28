"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  ArrowLeft,
  ArrowRight,
  Bot,
  User as UserIcon,
  Loader2,
} from "lucide-react";
import { PageHeader, PageLoader, PageShell } from "@/components/ui/PageShell";
import {
  BACK_PILL,
  BTN_LG,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD,
  INPUT,
} from "@/components/ui/styles";
import { PortfolioDataSchema } from "@/lib/portfolio-schema";
import { apiFetch } from "@/lib/api";

interface PromptStep {
  key: string;
  question: string;
  placeholder: string;
  optional?: boolean;
}

const STEPS: PromptStep[] = [
  {
    key: "name",
    question: "What is your full name and location (optional)?",
    placeholder: "e.g. Priya Sharma, Bengaluru",
  },
  {
    key: "role",
    question: "What role are you currently working in or targeting?",
    placeholder: "e.g. Frontend Developer specializing in React and Next.js",
  },
  {
    key: "skills",
    question: "Which technologies, tools, or core skills do you use?",
    placeholder: "e.g. React, TypeScript, Next.js, Tailwind CSS, Node.js, Git",
  },
  {
    key: "project",
    question: "Can you describe one of your most important projects?",
    placeholder:
      "e.g. Built an Invoice Analytics Dashboard using Next.js and PostgreSQL for 500+ small businesses.",
  },
  {
    key: "experience",
    question:
      "What were your responsibilities in your current or previous role?",
    placeholder:
      "e.g. Frontend Developer at Acme Labs (2022–Present): built responsive UI components and improved page load speed.",
  },
  {
    key: "education",
    question: "What is your highest education or certification?",
    placeholder: "e.g. B.Tech in Computer Science, Anna University (2018–2022)",
    optional: true,
  },
  {
    key: "links",
    question: "Do you have a GitHub, LinkedIn, or personal website URL?",
    placeholder: "e.g. https://github.com/priya, https://linkedin.com/in/priya",
    optional: true,
  },
];

function AiAssistantInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "minimal-professional";

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/auth/me").then((r) => {
      if (!r.ok) router.push("/login");
    });
  }, [router]);

  const currentStep = STEPS[stepIdx];
  const isFinished = stepIdx >= STEPS.length;

  function handleAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!currentStep) return;
    if (!input.trim() && !currentStep.optional) return;

    setAnswers((prev) => ({ ...prev, [currentStep.key]: input.trim() }));
    setInput("");
    setStepIdx((i) => i + 1);
  }

  function skipStep() {
    if (!currentStep) return;
    setAnswers((prev) => ({ ...prev, [currentStep.key]: "" }));
    setInput("");
    setStepIdx((i) => i + 1);
  }

  async function buildPortfolioFromAnswers() {
    setSubmitting(true);
    setError("");
    try {
      const [namePart, locationPart] = (answers.name || "")
        .split(",")
        .map((s) => s.trim());

      const rawSkills = (answers.skills || "")
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const catRes = await apiFetch("/api/ai/categorize-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: rawSkills.map((name) => ({ name })),
        }),
      });
      const catJson = catRes.ok ? await catRes.json() : { skills: [] };

      const urls = (answers.links || "").match(/https?:\/\/[^\s,;]+/gi) || [];
      const socialLinks = urls.map((url) => ({
        id: crypto.randomUUID(),
        platform: url.includes("github")
          ? "GitHub"
          : url.includes("linkedin")
            ? "LinkedIn"
            : "Website",
        url,
        label: url.includes("github")
          ? "GitHub"
          : url.includes("linkedin")
            ? "LinkedIn"
            : "Website",
      }));

      const projectText = answers.project || "";
      const expText = answers.experience || "";
      const eduText = answers.education || "";

      const draftContent = PortfolioDataSchema.parse({
        personal: {
          name: namePart || "My Portfolio",
          title: answers.role || "",
          location: locationPart || "",
        },
        skills: catJson.skills || [],
        projects: projectText
          ? [
              {
                id: crypto.randomUUID(),
                name:
                  projectText.split(/[:.\-–]/)[0]?.slice(0, 60) ||
                  "Featured Project",
                description: projectText,
                technologies: rawSkills.slice(0, 4),
              },
            ]
          : [],
        experience: expText
          ? [
              {
                id: crypto.randomUUID(),
                role:
                  expText
                    .split(/at|[:\-–]/i)[0]
                    ?.trim()
                    .slice(0, 60) ||
                  answers.role ||
                  "Experience",
                company: "",
                description: expText,
              },
            ]
          : [],
        education: eduText
          ? [
              {
                id: crypto.randomUUID(),
                institution: eduText,
                degree: "",
              },
            ]
          : [],
        socialLinks,
      });

      const sumRes = await apiFetch("/api/ai/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portfolioData: draftContent,
          targetRole: answers.role,
        }),
      });
      if (sumRes.ok) {
        const sumData = await sumRes.json();
        draftContent.summary = sumData.summary || "";
      }

      const createRes = await apiFetch("/api/portfolios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          creationMethod: "AI_ASSISTANT",
          targetRole: answers.role,
          content: draftContent,
        }),
      });
      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.error || "Unable to save portfolio.");
      }

      const created = await createRes.json();
      router.push(`/portfolios/${created.portfolio.id}/review`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to build portfolio.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 flex flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/create" className={BACK_PILL}>
          <ArrowLeft className="h-3.5 w-3.5" />
          All Creation Options
        </Link>
        <span className="text-xs font-semibold text-slate-500">
          Step {Math.min(stepIdx + 1, STEPS.length)} of {STEPS.length}
        </span>
      </div>

      <div className="mb-6">
        <PageHeader
          eyebrow="AI-Assisted Portfolio Builder"
          eyebrowIcon={Sparkles}
          title="Conversational"
          accent="Portfolio Setup"
        />
      </div>

      <div
        className={`${CARD} flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[540px]`}
      >
        {STEPS.slice(0, stepIdx + 1).map((step, idx) => (
          <React.Fragment key={step.key}>
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <Bot className="h-4 w-4" />
              </span>
              <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-800">
                {step.question}
              </div>
            </div>

            {idx < stepIdx && (
              <div className="flex items-start justify-end gap-3">
                <div className="rounded-2xl bg-brand-600 px-4 py-3 text-sm text-white max-w-[80%]">
                  {answers[step.key] || "(Skipped)"}
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <UserIcon className="h-4 w-4" />
                </span>
              </div>
            )}
          </React.Fragment>
        ))}

        {isFinished && (
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Bot className="h-4 w-4" />
            </span>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
              Great! I have everything needed to structure your portfolio draft
              and generate a tailored About Me summary. You can review and edit
              every detail on the next screen.
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!isFinished ? (
        <form
          onSubmit={handleAnswer}
          className="mt-4 flex flex-col sm:flex-row gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentStep.placeholder}
            aria-label={currentStep.question}
            className={INPUT}
          />
          <div className="flex gap-2">
            {currentStep.optional && (
              <button
                type="button"
                onClick={skipStep}
                className={`${BTN_SECONDARY} ${BTN_LG}`}
              >
                Skip
              </button>
            )}
            <button type="submit" className={`${BTN_PRIMARY} ${BTN_LG}`}>
              Next <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={buildPortfolioFromAnswers}
            disabled={submitting}
            className={`${BTN_PRIMARY} ${BTN_LG}`}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? "Generating Portfolio..."
              : "Generate Portfolio & Review"}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      )}
    </main>
  );
}

export default function AiAssistantCreatePage() {
  return (
    <PageShell>
      <Suspense fallback={<PageLoader label="Loading assistant..." />}>
        <AiAssistantInner />
      </Suspense>
    </PageShell>
  );
}
