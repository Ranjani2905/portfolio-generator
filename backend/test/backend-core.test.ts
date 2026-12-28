import { describe, it, expect } from "vitest";
import {
  calculateCompleteness,
  createEmptyPortfolioData,
  sanitizeForPublicPortfolio,
} from "@/common/portfolio-schema";
import {
  alignResumeToTemplate,
  classifySectionHeading,
  normalizeResumeDate,
  parseResumeWithNlp,
} from "@/common/nlp-resume-parser";
import {
  extractResumeText,
  normalizeExtractedText,
  rawPixelImageToBmp,
  evaluateAtsCompatibility,
} from "@/common/resume-extractor";
import { detectMagicBytes, validateResumeFile } from "@/common/storage";
import { SAMPLE_PORTFOLIO_DATA } from "@/common/templates-catalog";
import {
  answerPublicPortfolioQuestion,
  compareResumeData,
  extractStructuredPortfolioWithNLP,
} from "@/common/ai-service";

describe("Backend File Security, PDF.js & OCR", () => {
  it("validates magic bytes and rejects spoofed PDF files", () => {
    const fakePdf = Buffer.from("<html>not a pdf</html>");
    expect(detectMagicBytes(fakePdf)).toBe("UNKNOWN");
    expect(
      validateResumeFile("resume.pdf", "application/pdf", fakePdf).valid
    ).toBe(false);
  });

  it("extracts digital PDF text using pdfjs-dist", async () => {
    const pdfContent =
      "BT /F1 12 Tf 20 150 Td (Jane Doe) Tj 0 -16 Td (Frontend Developer at Acme Labs) Tj 0 -16 Td (Skills: React TypeScript SQL) Tj ET";
    const pdfStr = `%PDF-1.4
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj
4 0 obj<< /Length ${pdfContent.length} >>stream
${pdfContent}
endstream
endobj
5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000414 00000 n 
trailer<< /Size 6 /Root 1 0 R >>
startxref
484
%%EOF`;
    const out = await extractResumeText(Buffer.from(pdfStr, "utf8"), "PDF");
    expect(out.method).toBe("PDF_TEXT");
    expect(out.rawText).toContain("Jane Doe");
  });

  it("normalizes OCR artifacts and builds valid 24-bit BMP buffers", () => {
    const normalized = normalizeExtractedText(
      "Proﬁcient in develop-\nment\n▪ Built APIs\nPage 1 of 2"
    );
    expect(normalized).toContain("Proficient in development");
    expect(normalized).toContain("• Built APIs");
    expect(normalized).not.toContain("Page 1 of 2");

    const rgba = new Uint8ClampedArray(2 * 2 * 4).fill(255);
    const bmp = rawPixelImageToBmp(rgba, 2, 2, 4);
    expect(bmp.subarray(0, 2).toString("ascii")).toBe("BM");
  });

  it("computes ATS compatibility score", () => {
    const ats = evaluateAtsCompatibility(
      "John Smith\njohn@example.com\nhttps://linkedin.com/in/john\nExperience\nDeveloper\nSkills\nReact\nEducation\nB.S. " +
        "word ".repeat(90),
      "PDF_TEXT"
    );
    expect(ats.score).toBe(100);
  });
});

describe("Backend NLP Parser, Date Normalization & Portfolio Logic", () => {
  it("normalizes dates with date-fns and fuzzy-classifies headings", () => {
    expect(normalizeResumeDate("January 2022")).toBe("Jan 2022");
    expect(normalizeResumeDate("05/2021")).toBe("May 2021");
    expect(normalizeResumeDate("Ongoing")).toBe("Present");
    expect(classifySectionHeading("Experiance")).toBe("experience");
    expect(classifySectionHeading("Educaton")).toBe("education");
  });

  it("extracts structured JSON via NLP and aligns to template", () => {
    const result = extractStructuredPortfolioWithNLP(`
AARAV MEHTA | Senior Full-Stack Developer | Bengaluru, India
aarav.mehta@example.com
https://github.com/aaravmehta

Skills
React, Next.js, TypeScript, Node.js, Docker, Kubernetes

Experience
Senior Software Engineer
CloudScale Labs, Bengaluru, India | Jan 2022 - Present
• Built microservices in Node.js and Docker.
`);
    expect(result.provider).toBe("NLP_LOCAL");
    expect(result.data.personal.name).toBe("Aarav Mehta");
    expect(result.data.skills.map((s) => s.name)).toContain("Kubernetes");

    const aligned = alignResumeToTemplate(result.data, "auto");
    expect(aligned.templateId).toBe("developer-dark");
    expect(aligned.settings.hiddenSections).toContain("certifications");
  });

  it("handles public sanitization, completeness, diff, and chatbot", async () => {
    const empty = createEmptyPortfolioData();
    expect(calculateCompleteness(empty).score).toBe(0);
    expect(calculateCompleteness(SAMPLE_PORTFOLIO_DATA).score).toBe(100);

    const pub = sanitizeForPublicPortfolio({
      ...SAMPLE_PORTFOLIO_DATA,
      personal: {
        ...SAMPLE_PORTFOLIO_DATA.personal,
        phone: "+1-555-999-0000",
        showEmailPublicly: false,
        showPhonePublicly: false,
      },
      sourceReferences: { summary: "raw" },
    });
    expect(pub.personal.email).toBe("");
    expect(pub.personal.phone).toBe("");
    expect(pub.sourceReferences).toEqual({});

    const diffs = compareResumeData(SAMPLE_PORTFOLIO_DATA, {
      ...SAMPLE_PORTFOLIO_DATA,
      personal: { ...SAMPLE_PORTFOLIO_DATA.personal, title: "Staff Engineer" },
    });
    expect(diffs.find((d) => d.field === "personal.title")?.changed).toBe(true);

    const ans = await answerPublicPortfolioQuestion(
      SAMPLE_PORTFOLIO_DATA,
      "What skills do they have?"
    );
    expect(ans).toContain("TypeScript");
  });
});
