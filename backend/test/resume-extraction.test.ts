import { describe, it, expect, vi } from "vitest";
import { Types } from "mongoose";
import { ResumesService } from "@/modules/resumes/resumes.service";
import { PortfolioDataSchema } from "@/common/portfolio-schema";
import {
  cleanInstructionalContent,
  estimateSkewAngleDeg,
  evaluateAtsCompatibility,
  extractResumeText,
  preprocessScannedImagePixels,
  rawPixelImageToBmp,
  reconstructPdfPageLines,
} from "@/common/resume-extractor";
import { parseResumeWithNlp } from "@/common/nlp-resume-parser";
import { extractStructuredPortfolioWithAI } from "@/common/ai-service";

const HAYDEN_SMITH_SAMPLE = `
Hayden Smith
23 Parkview Road, Park Hill VIC 3155
Mob: 0412 345 678
Email: haydensmith@example.com

CAREER OBJECTIVE
(Tip: A career objective isn't essential when you don't have much work experience, so keep it short and focused when applying for advertised roles.)
To obtain a part-time retail or customer service position where I can apply my strong communication, teamwork, and numeracy skills while completing Year 11.

AVAILABILITY
Monday–Friday: 4:30 PM–10:00 PM
Saturday–Sunday: 8:00 AM–11:00 PM
Maximum 20 hours per week

KEY SKILLS
(Tip: Include 5-9 key skills relevant to the role, such as where and how you gained them.)
• Customer Service – assisted parents and players at the club canteen from the age of eight, etc.
• Numeracy – handled cash register and calculated change accurately
• Communication – interacted politely with customers and coaches
• Teamwork – collaborated with volunteers and delivery coordinators
• Organisation – managed paper delivery schedules reliably
• Problem Solving – resolved late newspaper delivery issues calmly
• Responsibility – trusted to open and close the canteen stall

EDUCATION
(Tip: List your most recent education qualifications first.)
Park Hill Secondary College
Year 11 (Currently Studying)
Subjects:
• Maths
• English
• Business Management
• VET Studies in Sport and Recreation

WORK EXPERIENCE
Park Hill Soccer Club Canteen – Customer Service (Volunteer)
December 2016 – March 2017
• Served food and drinks to spectators and managed cash float.
• Maintained a clean, hygienic food preparation counter.

Argo Newsagency – Newspaper Deliverer
June 2016 – February 2017
• Delivered 120+ local newspapers reliably before 7:00 AM.

LEADERSHIP ROLES
• Soccer Umpire for Under 14 Team – Park Hill Soccer Club
• Assistant Coach for Junior Players – Park Hill Soccer Club

INTERESTS
Soccer, Football, Cricket

REFEREES
John Charles
Canteen Coordinator, Park Hill Soccer Club
Phone: 0400 111 222

Wendy Stevens
Manager, Argo Newsagency
Phone: 0400 333 444
`;

describe("Instructional Cleaning & PDF Layout Reconstruction", () => {
  it("strips instructional tips while preserving legitimate parentheticals and raw text", () => {
    const raw = `
(Tip: Include 5-9 key skills relevant to applying for advertised roles.)
Customer Service (Volunteer)
Skills: React, TypeScript (Expert)
(Tip: List your most recent education qualifications first.)
B.S. Computer Science (2020 - 2024)
`;
    const cleaned = cleanInstructionalContent(raw);
    expect(cleaned).not.toContain("Tip:");
    expect(cleaned).not.toContain("Include 5-9");
    expect(cleaned).not.toContain("most recent education");
    expect(cleaned).toContain("Customer Service (Volunteer)");
    expect(cleaned).toContain("React, TypeScript (Expert)");
    expect(cleaned).toContain("B.S. Computer Science (2020 - 2024)");
    // Original string remains unchanged
    expect(raw).toContain("(Tip: Include 5-9");
  });

  it("reconstructs two-column PDF pages in left-then-right reading order", () => {
    // Simulate PDF.js text items with a full-width top header, left column, and right column
    const items = [
      { str: "ALICE CHEN", transform: [1, 0, 0, 1, 50, 740], width: 120, height: 18 },
      // Left column (x ~ 50)
      { str: "EXPERIENCE", transform: [1, 0, 0, 1, 50, 650], width: 90, height: 12 },
      { str: "Senior Engineer at Orbit", transform: [1, 0, 0, 1, 50, 630], width: 160, height: 10 },
      { str: "Jan 2021 - Present", transform: [1, 0, 0, 1, 50, 615], width: 100, height: 10 },
      { str: "• Built API gateway", transform: [1, 0, 0, 1, 50, 600], width: 140, height: 10 },
      { str: "• Improved latency by 35%", transform: [1, 0, 0, 1, 50, 585], width: 160, height: 10 },
      // Right column (x ~ 350)
      { str: "SKILLS", transform: [1, 0, 0, 1, 350, 650], width: 50, height: 12 },
      { str: "TypeScript, React, Node.js", transform: [1, 0, 0, 1, 350, 630], width: 150, height: 10 },
      { str: "EDUCATION", transform: [1, 0, 0, 1, 350, 595], width: 80, height: 12 },
      { str: "B.S. Computer Science", transform: [1, 0, 0, 1, 350, 578], width: 140, height: 10 },
      { str: "University of Waterloo", transform: [1, 0, 0, 1, 350, 562], width: 140, height: 10 },
    ];

    const lines = reconstructPdfPageLines(items, 612, 792);
    const expIdx = lines.findIndex((l) => l === "EXPERIENCE");
    const builtIdx = lines.findIndex((l) => l.includes("Built API gateway"));
    const skillsIdx = lines.findIndex((l) => l === "SKILLS");
    const eduIdx = lines.findIndex((l) => l === "EDUCATION");

    expect(lines[0]).toBe("ALICE CHEN");
    expect(expIdx).toBeLessThan(builtIdx);
    expect(builtIdx).toBeLessThan(skillsIdx);
    expect(skillsIdx).toBeLessThan(eduIdx);
  });

  it("extracts multi-page PDF resumes and deduplicates repeated edge headers", async () => {
    const page1Content =
      "BT /F1 12 Tf 40 760 Td (Morgan Lee - Resume) Tj 0 -30 Td (Experience) Tj 0 -18 Td (Backend Developer at NovaTech) Tj ET";
    const page2Content =
      "BT /F1 12 Tf 40 760 Td (Morgan Lee - Resume) Tj 0 -30 Td (Education) Tj 0 -18 Td (B.Tech in Computer Science) Tj ET";

    const objs = [
      "1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj",
      "2 0 obj<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>endobj",
      "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 5 0 R /Resources << /Font << /F1 7 0 R >> >> >>endobj",
      "4 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 6 0 R /Resources << /Font << /F1 7 0 R >> >> >>endobj",
      `5 0 obj<< /Length ${page1Content.length} >>stream\n${page1Content}\nendstream\nendobj`,
      `6 0 obj<< /Length ${page2Content.length} >>stream\n${page2Content}\nendstream\nendobj`,
      "7 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj",
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (const o of objs) {
      offsets.push(Buffer.byteLength(pdf, "utf8"));
      pdf += o + "\n";
    }
    const xrefStart = Buffer.byteLength(pdf, "utf8");
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    const out = await extractResumeText(Buffer.from(pdf, "utf8"), "PDF");
    expect(out.pageCount).toBe(2);
    expect(out.rawText).toContain("Backend Developer at NovaTech");
    expect(out.rawText).toContain("B.Tech in Computer Science");
    // Repeated header appears once on page 1 and is deduplicated on page 2
    expect(out.rawText.match(/Morgan Lee - Resume/g)?.length).toBe(1);
  });
});

describe("Hayden Smith Sample Resume Regression", () => {
  it("accurately extracts all Hayden Smith fields without instructional noise", () => {
    const parsed = parseResumeWithNlp(HAYDEN_SMITH_SAMPLE);
    const { data } = parsed;

    // Personal info
    expect(data.personal.name).toBe("Hayden Smith");
    expect(data.personal.address).toContain("23 Parkview Road");
    expect(data.personal.city).toBe("Park Hill");
    expect(data.personal.state).toBe("VIC");
    expect(data.personal.phone).toBe("0412 345 678");
    expect(data.personal.email).toBe("haydensmith@example.com");
    // Street address must NOT be placed in professional title
    expect(data.personal.title).toBe("");

    // Summary without tip text
    expect(data.summary).toContain("part-time retail or customer service position");
    expect(data.summary).not.toContain("Tip:");
    expect(data.summary).not.toContain("essential");

    // Availability
    expect(data.availability.slots).toHaveLength(2);
    expect(data.availability.slots[0]).toMatchObject({
      days: "Monday–Friday",
      startTime: "4:30 PM",
      endTime: "10:00 PM",
    });
    expect(data.availability.slots[1]).toMatchObject({
      days: "Saturday–Sunday",
      startTime: "8:00 AM",
      endTime: "11:00 PM",
    });
    expect(data.availability.maxHoursPerWeek).toBe("20 hours per week");

    // Skills (clean list, no prose fragments)
    const skillNames = data.skills.map((s) => s.name);
    expect(skillNames).toEqual(
      expect.arrayContaining([
        "Customer Service",
        "Numeracy",
        "Communication",
        "Teamwork",
        "Organisation",
        "Problem Solving",
        "Responsibility",
      ])
    );
    const lowerJoined = skillNames.join(" | ").toLowerCase();
    expect(lowerJoined).not.toContain("age of eight");
    expect(lowerJoined).not.toContain("where and how");
    expect(lowerJoined).not.toContain("work experience");
    expect(lowerJoined).not.toContain("etc");
    expect(lowerJoined).not.toContain("applying for");

    // Education (single merged record with subjects)
    expect(data.education).toHaveLength(1);
    expect(data.education[0].institution).toBe("Park Hill Secondary College");
    expect(data.education[0].degree).toContain("Year 11");
    expect(data.education[0].current).toBe(true);
    expect(data.education[0].subjects).toEqual([
      "Maths",
      "English",
      "Business Management",
      "VET Studies in Sport and Recreation",
    ]);

    // Work Experience
    expect(data.experience).toHaveLength(2);
    expect(data.experience[0]).toMatchObject({
      company: "Park Hill Soccer Club Canteen",
      role: "Customer Service",
      employmentType: "Volunteer",
      startDate: "Dec 2016",
      endDate: "Mar 2017",
    });
    expect(data.experience[0].highlights.length).toBeGreaterThanOrEqual(2);

    expect(data.experience[1]).toMatchObject({
      company: "Argo Newsagency",
      role: "Newspaper Deliverer",
      startDate: "Jun 2016",
      endDate: "Feb 2017",
    });

    // Leadership
    expect(data.leadership).toHaveLength(2);
    expect(data.leadership[0]).toMatchObject({
      position: "Soccer Umpire for Under 14 Team",
      organization: "Park Hill Soccer Club",
    });
    expect(data.leadership[1]).toMatchObject({
      position: "Assistant Coach for Junior Players",
      organization: "Park Hill Soccer Club",
    });

    // Interests
    expect(data.interests.map((i) => i.name)).toEqual([
      "Soccer",
      "Football",
      "Cricket",
    ]);

    // Referees
    expect(data.referees).toHaveLength(2);
    expect(data.referees[0].fullName).toBe("John Charles");
    expect(data.referees[1].fullName).toBe("Wendy Stevens");

    // Separate extraction validation vs ATS compatibility
    expect(data.extractionConfidence["personal.name"]).toBe("high");
    expect(data.extractionConfidence["personal.email"]).toBe("high");
    expect(data.extractionValidation.score).toBe(100);
    const ocrAts = evaluateAtsCompatibility(HAYDEN_SMITH_SAMPLE, "OCR_TESSERACT");
    // ATS score penalizes scanned OCR text while extraction validation stays independent
    expect(ocrAts.score).toBeLessThan(data.extractionValidation.score);
  });
});

describe("Diverse Resume Format Parsing", () => {
  it("parses an experienced developer resume with multiple companies, projects, and certifications", async () => {
    const devResume = `
PRIYA SHARMA
Senior Software Engineer | Seattle, WA
priya.sharma@devmail.io | +1 206 555 0199
https://github.com/priyasharma | https://linkedin.com/in/priyasharma | https://priyasharma.dev

PROFESSIONAL PROFILE
Full-stack engineer with 7 years of experience building low-latency cloud services, resilient React applications, and event-driven APIs.

TECHNICAL SKILLS
Languages: TypeScript, Python, Go, SQL
Tools & Technologies: Docker, Kubernetes, AWS, GitHub Actions, PostgreSQL

EMPLOYMENT HISTORY
Senior Software Engineer at Horizon Cloud Systems | Seattle, WA | Mar 2021 - Present
• Reduced API p95 latency by 44% across 18 microservices.
• Mentored 4 junior engineers and led architecture reviews.

Software Engineer at BrightPath Labs | Austin, TX | Jun 2018 - Feb 2021
• Developed collaborative React + GraphQL analytics dashboards.

KEY PROJECTS
PulseMetrics (TypeScript, Next.js, Redis)
Real-time telemetry dashboard with sub-second alerting.
https://github.com/priyasharma/pulsemetrics

ACADEMIC BACKGROUND
University of Washington
B.S. in Computer Science | 2014 - 2018
GPA: 3.88

CERTIFICATIONS
AWS Certified Solutions Architect – Amazon Web Services | 2023

LANGUAGES
English (Native), Hindi (Fluent)
`;
    const res = await extractStructuredPortfolioWithAI(devResume);
    const { data } = res;

    expect(data.personal.name).toBe("Priya Sharma");
    expect(data.personal.title).toBe("Senior Software Engineer");
    expect(data.personal.githubUrl).toBe("https://github.com/priyasharma");
    expect(data.personal.linkedinUrl).toBe("https://linkedin.com/in/priyasharma");
    expect(data.personal.portfolioUrl).toBe("https://priyasharma.dev");

    expect(data.experience).toHaveLength(2);
    expect(data.experience[0].company).toBe("Horizon Cloud Systems");
    expect(data.experience[0].current).toBe(true);
    expect(data.experience[0].achievements.length).toBeGreaterThanOrEqual(1);
    expect(data.experience[1].company).toBe("BrightPath Labs");

    expect(data.projects).toHaveLength(1);
    expect(data.projects[0].name).toBe("PulseMetrics");
    expect(data.projects[0].repoUrl).toBe("https://github.com/priyasharma/pulsemetrics");

    expect(data.education[0].institution).toBe("University of Washington");
    expect(data.education[0].grade).toBe("3.88");
    expect(data.certifications).toHaveLength(1);
    expect(data.languages).toHaveLength(2);
  });

  it("parses a fresh graduate resume and a resume without standard headings", () => {
    const gradResume = `
Lucas Rivera
Computer Science Graduate
lucas@uni.edu | +1 415 555 0144 | San Jose, CA

Education
San Jose State University
Bachelor of Science in Software Engineering | Aug 2021 - May 2025
GPA: 3.72
Relevant Coursework: Data Structures, Operating Systems, Databases

Projects
StudyBuddy App
Built an accessible flashcard web app using React and Firebase.

Volunteer Experience
CodeClub Mentor – Bay Area Youth Center | Sep 2023 - Present
• Taught introductory Python workshops to high school students.
`;
    const gradParsed = parseResumeWithNlp(gradResume);
    expect(gradParsed.data.personal.name).toBe("Lucas Rivera");
    expect(gradParsed.data.personal.title).toBe("Computer Science Graduate");
    expect(gradParsed.data.education[0].subjects).toEqual([
      "Data Structures",
      "Operating Systems",
      "Databases",
    ]);
    expect(gradParsed.data.volunteer).toHaveLength(1);
    expect(gradParsed.data.volunteer[0].organization).toBe("Bay Area Youth Center");
    expect(gradParsed.recommendedTemplateId).toBe("student-fresher");

    // Resume without explicit section headings
    const unheaded = `
Elena Vance
elena.vance@example.com
+1 312 555 0182
Chicago, IL
Product Designer
Senior Product Designer at Studio Nine | Jan 2020 - Present
• Redesigned checkout flow improving conversion by 18%.
B.A. in Graphic Design, DePaul University | 2015 - 2019
`;
    const unheadedParsed = parseResumeWithNlp(unheaded);
    expect(unheadedParsed.data.personal.name).toBe("Elena Vance");
    expect(unheadedParsed.data.personal.email).toBe("elena.vance@example.com");
    expect(unheadedParsed.data.experience.length).toBeGreaterThanOrEqual(1);
    expect(unheadedParsed.data.education.length).toBeGreaterThanOrEqual(1);
  });

  it("handles scanned/empty PDFs gracefully with a clear error when OCR yields no text", async () => {
    // Minimal valid PDF with empty page content (no text, no embedded images)
    const emptyPdf = `%PDF-1.4
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] >>endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
trailer<< /Size 4 /Root 1 0 R >>
startxref
190
%%EOF`;

    await expect(
      extractResumeText(Buffer.from(emptyPdf, "utf8"), "PDF")
    ).rejects.toThrow(/scanned|image-only/i);
  });
});

describe("ResumesService Pipeline Integration & Caching", () => {
  it("reuses cached extraction by fileHash, stores cleanedText separately, and validates portfolio JSON", async () => {
    const uid = new Types.ObjectId();
    const resumeId = new Types.ObjectId();
    const priorResumeId = new Types.ObjectId();
    const portfolioId = new Types.ObjectId();

    const resumeDoc = {
      _id: resumeId,
      userId: uid,
      originalName: "hayden-smith.pdf",
      storedName: "missing-on-disk.pdf",
      fileHash: "sha256-same-file",
      status: "UPLOADED",
      errorMessage: null as string | null,
      save: vi.fn(async () => undefined),
      toJSON: () => ({ id: resumeId.toString(), originalName: "hayden-smith.pdf" }),
    };

    const createdExtractions: Record<string, unknown>[] = [];
    const createdPortfolios: Record<string, unknown>[] = [];

    const mockResumeModel = {
      findOne: vi.fn(async () => resumeDoc),
      find: vi.fn(() => ({
        select: () => ({
          limit: async () => [{ _id: priorResumeId }],
        }),
      })),
    };

    const mockExtractionModel = {
      findOne: vi.fn((query: { resumeId?: unknown }) => ({
        sort: async () => {
          // Return cached extraction when querying priorResumeId ($in)
          if (
            query.resumeId &&
            typeof query.resumeId === "object" &&
            "$in" in (query.resumeId as Record<string, unknown>)
          ) {
            return {
              rawText: HAYDEN_SMITH_SAMPLE,
              extractionMethod: "PDF_TEXT",
            };
          }
          return null;
        },
      })),
      create: vi.fn(async (payload: Record<string, unknown>) => {
        createdExtractions.push(payload);
        return {
          ...payload,
          toJSON: () => ({ id: "ext-1", ...payload }),
        };
      }),
    };

    const mockPortfolioModel = {
      create: vi.fn(async (payload: Record<string, unknown>) => {
        createdPortfolios.push(payload);
        return {
          _id: portfolioId,
          ...payload,
          toJSON: () => ({ id: portfolioId.toString(), ...payload }),
        };
      }),
    };

    const mockVersionModel = { create: vi.fn(async () => ({})) };
    const mockAiLogModel = { create: vi.fn(async () => ({})) };
    const mockPortfoliosService = {
      generateUniqueSlug: vi.fn(async () => "hayden-smith"),
    };

    const service = new ResumesService(
      mockResumeModel as never,
      mockExtractionModel as never,
      mockPortfolioModel as never,
      mockVersionModel as never,
      mockAiLogModel as never,
      mockPortfoliosService as never
    );

    const result = await service.process(
      { id: uid.toString(), name: "Hayden Smith" },
      resumeId.toString(),
      { templateId: "auto" }
    );

    expect(result.mode).toBe("CREATE");
    expect(createdExtractions).toHaveLength(1);
    const ext = createdExtractions[0];
    expect(String(ext.rawText)).toContain("(Tip:");
    expect(String(ext.cleanedText)).not.toContain("(Tip:");
    expect(typeof ext.extractionValidationScore).toBe("number");
    expect(createdPortfolios).toHaveLength(1);

    const savedPortfolio = PortfolioDataSchema.parse(
      JSON.parse(String(createdPortfolios[0].contentJson))
    );
    expect(savedPortfolio.personal.name).toBe("Hayden Smith");
    expect(savedPortfolio.referees).toHaveLength(2);
    expect(savedPortfolio.leadership).toHaveLength(2);
  });
});

describe("Scanned PDF Image Preprocessing (Grayscale, Contrast & Deskew)", () => {
  it("converts RGBA to grayscale, upscales low-DPI scans, and stretches contrast", () => {
    const w = 160;
    const h = 100;
    const rgba = new Uint8ClampedArray(w * h * 4);
    // Low-contrast dim background (195) with faint gray text stripes (115)
    for (let y = 0; y < h; y++) {
      const isLine = y % 20 >= 8 && y % 20 <= 11;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const val = isLine && x >= 15 && x <= 145 ? 115 : 195;
        rgba[idx] = val;
        rgba[idx + 1] = val;
        rgba[idx + 2] = val;
        rgba[idx + 3] = 255;
      }
    }

    const out = preprocessScannedImagePixels(rgba, w, h, 4);
    expect(out.channels).toBe(1);
    expect(out.upscaled).toBe(true);
    expect(out.width).toBe(320);
    expect(out.height).toBe(200);
    expect(out.skewAngleDeg).toBe(0);

    // Background normalized near 255 and ink darkened near 0
    expect(out.data[0]).toBeGreaterThanOrEqual(245);
    // Center of upscaled stripe (y=19, x=80)
    expect(out.data[19 * out.width + 80]).toBeLessThanOrEqual(25);

    const bmp = rawPixelImageToBmp(out.data, out.width, out.height, out.channels);
    expect(bmp.subarray(0, 2).toString("ascii")).toBe("BM");
  });

  it("estimates skew angle on tilted text lines and deskews them back to horizontal", () => {
    const w = 240;
    const h = 160;
    const gray = new Uint8ClampedArray(w * h).fill(250);
    const slope = Math.tan((3.5 * Math.PI) / 180);

    // Draw 5 parallel text lines tilted down by +3.5 degrees
    for (const baseRow of [30, 55, 80, 105, 130]) {
      for (let x = 25; x < w - 25; x++) {
        const yCenter = Math.round(baseRow + (x - w / 2) * slope);
        for (let dy = -1; dy <= 1; dy++) {
          const y = yCenter + dy;
          if (y >= 0 && y < h) {
            gray[y * w + x] = 20;
          }
        }
      }
    }

    const out = preprocessScannedImagePixels(gray, w, h, 1);
    expect(out.skewAngleDeg).toBeLessThan(-2);
    expect(out.skewAngleDeg).toBeGreaterThan(-5);

    // After deskewing, residual skew should be near 0 degrees
    const residualSkew = estimateSkewAngleDeg(out.data, out.width, out.height);
    expect(Math.abs(residualSkew)).toBeLessThanOrEqual(1);
  });
});
