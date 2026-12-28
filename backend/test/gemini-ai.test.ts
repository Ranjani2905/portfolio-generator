import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  answerPublicPortfolioQuestion,
  extractStructuredPortfolioWithAI,
  generateSummaryWithAI,
  improveTextWithAI,
  optimizeForTargetRole,
} from "@/common/ai-service";
import { SAMPLE_PORTFOLIO_DATA } from "@/common/templates-catalog";

describe("Google Gemini AI Integration", () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;
  const originalUseAi = process.env.USE_AI_EXTRACTION;

  beforeEach(() => {
    process.env.GEMINI_API_KEY = "AQ.test_gemini_key";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    process.env.USE_AI_EXTRACTION = "true";
  });

  afterEach(() => {
    process.env.GEMINI_API_KEY = originalKey;
    process.env.GEMINI_MODEL = originalModel;
    process.env.USE_AI_EXTRACTION = originalUseAi;
    vi.restoreAllMocks();
  });

  it("calls Gemini generateContent with x-goog-api-key header for improveTextWithAI", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Engineered responsive web applications using React and TypeScript.",
                },
              ],
            },
          },
        ],
      }),
    } as Response);

    const res = await improveTextWithAI({
      text: "worked on react apps",
      mode: "experience",
      targetRole: "Frontend Developer",
    });

    expect(res.provider).toBe("GEMINI");
    expect(res.model).toBe("gemini-3.5-flash-lite");
    expect(res.suggestion).toBe(
      "Engineered responsive web applications using React and TypeScript."
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(String(url)).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
    );
    expect((init?.headers as Record<string, string>)["x-goog-api-key"]).toBe(
      "AQ.test_gemini_key"
    );
  });

  it("generates summary and role optimization using Gemini", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Full-Stack Engineer experienced in TypeScript, React, and PostgreSQL.",
                },
              ],
            },
          },
        ],
      }),
    } as Response);

    const summaryRes = await generateSummaryWithAI(
      SAMPLE_PORTFOLIO_DATA,
      "Full-Stack Developer"
    );
    expect(summaryRes.provider).toBe("GEMINI");
    expect(summaryRes.summary).toContain("TypeScript");

    const optRes = await optimizeForTargetRole(
      SAMPLE_PORTFOLIO_DATA,
      "Full-Stack Developer"
    );
    expect(optRes.provider).toBe("GEMINI");
    expect(optRes.model).toBe("gemini-3.5-flash-lite");
    expect(optRes.suggestedSummary).toContain("TypeScript");
  });

  it("parses structured resume JSON with Gemini when USE_AI_EXTRACTION=true", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    personal: {
                      name: "Jane Doe",
                      title: "Backend Engineer",
                      email: "jane@example.com",
                    },
                    summary: "Backend engineer focused on Node.js APIs.",
                    skills: [{ name: "Node.js", category: "Backend" }],
                    experience: [],
                    education: [],
                    projects: [],
                    certifications: [],
                    achievements: [],
                    socialLinks: [],
                    uncertainFields: [],
                  }),
                },
              ],
            },
          },
        ],
      }),
    } as Response);

    const extracted = await extractStructuredPortfolioWithAI(
      "Jane Doe\nBackend Engineer\njane@example.com\nSkills\nNode.js"
    );

    expect(extracted.provider).toBe("GEMINI");
    expect(extracted.data.personal.name).toBe("Jane Doe");
    const body = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(body.generationConfig.responseMimeType).toBe("application/json");
  });

  it("answers public chatbot questions using Gemini and falls back cleanly on error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Aarav has listed TypeScript, React & Next.js, and Node.js.",
                },
              ],
            },
          },
        ],
      }),
    } as Response);

    const answer = await answerPublicPortfolioQuestion(
      SAMPLE_PORTFOLIO_DATA,
      "What skills are listed?"
    );
    expect(answer).toContain("TypeScript");

    // On Gemini error, gracefully falls back without throwing
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: { message: "Overloaded" } }),
    } as Response);

    const fallbackAnswer = await answerPublicPortfolioQuestion(
      SAMPLE_PORTFOLIO_DATA,
      "What skills are listed?"
    );
    expect(fallbackAnswer).toContain("TypeScript");
  });
});
