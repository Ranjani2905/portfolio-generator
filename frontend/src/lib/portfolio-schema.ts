import { z } from "zod";

export const PORTFOLIO_SCHEMA_VERSION = "1.1";

export const ConfidenceLevelSchema = z.enum(["high", "medium", "low"]);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const SkillItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().min(1),
  category: z.string().default("Technical Skills"),
  level: z.enum(["Beginner", "Intermediate", "Advanced", "Expert"]).optional(),
});

export const ExperienceItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  company: z.string().default(""),
  role: z.string().default(""),
  employmentType: z.string().default(""),
  location: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  description: z.string().default(""),
  responsibilities: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
});

export const EducationItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  institution: z.string().default(""),
  degree: z.string().default(""),
  field: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  grade: z.string().default(""),
  subjects: z.array(z.string()).default([]),
  description: z.string().default(""),
});

export const ProjectItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().default(""),
  description: z.string().default(""),
  technologies: z.array(z.string()).default([]),
  liveUrl: z.string().default(""),
  repoUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  highlights: z.array(z.string()).default([]),
});

export const CertificationItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().default(""),
  issuer: z.string().default(""),
  date: z.string().default(""),
  credentialUrl: z.string().default(""),
});

export const AchievementItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  title: z.string().default(""),
  issuer: z.string().default(""),
  date: z.string().default(""),
  description: z.string().default(""),
});

export const SocialLinkSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  platform: z.string().default("Website"),
  url: z.string().default(""),
  label: z.string().default(""),
});

export const AvailabilitySlotSchema = z.object({
  days: z.string().default(""),
  startTime: z.string().default(""),
  endTime: z.string().default(""),
});

export const AvailabilitySchema = z.object({
  days: z.string().default(""),
  startTime: z.string().default(""),
  endTime: z.string().default(""),
  maxHoursPerWeek: z.string().default(""),
  slots: z.array(AvailabilitySlotSchema).default([]),
  notes: z.string().default(""),
});

export const LeadershipItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  organization: z.string().default(""),
  position: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  description: z.string().default(""),
});

export const VolunteerItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  organization: z.string().default(""),
  role: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  responsibilities: z.array(z.string()).default([]),
  description: z.string().default(""),
});

export const InterestItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().default(""),
  description: z.string().default(""),
});

export const LanguageItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().default(""),
  proficiency: z.string().default(""),
});

export const RefereeItemSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  fullName: z.string().default(""),
  designation: z.string().default(""),
  organization: z.string().default(""),
  phone: z.string().default(""),
  email: z.string().default(""),
  availability: z.string().default(""),
});

export const ExtractionValidationSchema = z.object({
  score: z.number().min(0).max(100).default(100),
  warnings: z.array(z.string()).default([]),
  invalidFields: z.array(z.string()).default([]),
});

export const PersonalInfoSchema = z.object({
  name: z.string().default(""),
  title: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  address: z.string().default(""),
  city: z.string().default(""),
  state: z.string().default(""),
  country: z.string().default(""),
  linkedinUrl: z.string().default(""),
  githubUrl: z.string().default(""),
  portfolioUrl: z.string().default(""),
  profileImage: z.string().default(""),
  showEmailPublicly: z.boolean().default(false),
  showPhonePublicly: z.boolean().default(false),
});

export const PortfolioDataSchema = z.object({
  schemaVersion: z.string().default(PORTFOLIO_SCHEMA_VERSION),
  personal: PersonalInfoSchema.default({}),
  summary: z.string().default(""),
  availability: AvailabilitySchema.default({}),
  skills: z.array(SkillItemSchema).default([]),
  experience: z.array(ExperienceItemSchema).default([]),
  education: z.array(EducationItemSchema).default([]),
  projects: z.array(ProjectItemSchema).default([]),
  certifications: z.array(CertificationItemSchema).default([]),
  achievements: z.array(AchievementItemSchema).default([]),
  leadership: z.array(LeadershipItemSchema).default([]),
  volunteer: z.array(VolunteerItemSchema).default([]),
  interests: z.array(InterestItemSchema).default([]),
  languages: z.array(LanguageItemSchema).default([]),
  referees: z.array(RefereeItemSchema).default([]),
  socialLinks: z.array(SocialLinkSchema).default([]),
  contact: z
    .object({
      headline: z.string().default("Let's connect"),
      availability: z.string().default(""),
      preferredMethod: z.string().default("email"),
    })
    .default({}),
  uncertainFields: z.array(z.string()).default([]),
  sourceReferences: z.record(z.string()).default({}),
  extractionConfidence: z.record(ConfidenceLevelSchema).default({}),
  extractionValidation: ExtractionValidationSchema.default({}),
});

export type PortfolioData = z.infer<typeof PortfolioDataSchema>;
export type SkillItem = z.infer<typeof SkillItemSchema>;
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;
export type EducationItem = z.infer<typeof EducationItemSchema>;
export type ProjectItem = z.infer<typeof ProjectItemSchema>;
export type CertificationItem = z.infer<typeof CertificationItemSchema>;
export type AchievementItem = z.infer<typeof AchievementItemSchema>;
export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type AvailabilityInfo = z.infer<typeof AvailabilitySchema>;
export type LeadershipItem = z.infer<typeof LeadershipItemSchema>;
export type VolunteerItem = z.infer<typeof VolunteerItemSchema>;
export type InterestItem = z.infer<typeof InterestItemSchema>;
export type LanguageItem = z.infer<typeof LanguageItemSchema>;
export type RefereeItem = z.infer<typeof RefereeItemSchema>;
export type ExtractionValidation = z.infer<typeof ExtractionValidationSchema>;

export const SECTION_KEYS = [
  "summary",
  "skills",
  "experience",
  "projects",
  "education",
  "certifications",
  "achievements",
  "contact",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: "About Me",
  skills: "Skills",
  experience: "Work Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Certifications",
  achievements: "Achievements",
  contact: "Contact & Links",
};

export const PortfolioSettingsSchema = z.object({
  accentColor: z.string().default("#4f46e5"),
  fontFamily: z.enum(["sans", "serif", "mono"]).default("sans"),
  backgroundStyle: z.enum(["clean", "subtle", "gradient", "dark"]).default("clean"),
  sectionOrder: z.array(z.enum(SECTION_KEYS)).default([...SECTION_KEYS]),
  hiddenSections: z.array(z.enum(SECTION_KEYS)).default([]),
});

export type PortfolioSettings = z.infer<typeof PortfolioSettingsSchema>;

export function createEmptyPortfolioData(name = "", email = ""): PortfolioData {
  return PortfolioDataSchema.parse({
    personal: { name, email },
  });
}

export interface CompletenessReport {
  score: number;
  completed: string[];
  suggestions: string[];
  breakdown: { label: string; done: boolean; points: number }[];
}

export function calculateCompleteness(data: PortfolioData): CompletenessReport {
  const checks = [
    {
      label: "Personal name and professional headline",
      done: Boolean(data.personal.name.trim() && data.personal.title.trim()),
      points: 15,
      suggestion: "Add your full name and a clear professional headline.",
    },
    {
      label: "About Me / professional summary",
      done: data.summary.trim().length >= 30,
      points: 15,
      suggestion: "Write or generate a concise About Me summary (at least 30 characters).",
    },
    {
      label: "Skills listed (3 or more)",
      done: data.skills.length >= 3,
      points: 15,
      suggestion: "Add at least 3 technical or soft skills.",
    },
    {
      label: "Work experience or internships",
      done: data.experience.length >= 1,
      points: 15,
      suggestion: "Add your work experience or internship history.",
    },
    {
      label: "Projects with descriptions",
      done: data.projects.some((p) => p.name.trim() && p.description.trim()),
      points: 15,
      suggestion: "Add at least one project with a clear description and technologies.",
    },
    {
      label: "Education background",
      done: data.education.length >= 1,
      points: 10,
      suggestion: "Include your education or degree details.",
    },
    {
      label: "Social or portfolio links (GitHub, LinkedIn, Website)",
      done: data.socialLinks.some((l) => l.url.trim().length > 0),
      points: 10,
      suggestion: "Include GitHub, LinkedIn, or personal website links.",
    },
    {
      label: "Certifications or achievements",
      done: data.certifications.length > 0 || data.achievements.length > 0,
      points: 5,
      suggestion: "Add relevant certifications or notable achievements if available.",
    },
  ];

  const score = checks.reduce((sum, c) => sum + (c.done ? c.points : 0), 0);
  return {
    score,
    completed: checks.filter((c) => c.done).map((c) => c.label),
    suggestions: checks.filter((c) => !c.done).map((c) => c.suggestion),
    breakdown: checks.map(({ label, done, points }) => ({ label, done, points })),
  };
}

/**
 * Strips private fields (such as raw phone/email unless explicitly approved,
 * uncertain field markers, referees' private contact info, and source resume snippets)
 * before public rendering.
 */
export function sanitizeForPublicPortfolio(data: PortfolioData): PortfolioData {
  return {
    ...data,
    personal: {
      ...data.personal,
      email: data.personal.showEmailPublicly ? data.personal.email : "",
      phone: data.personal.showPhonePublicly ? data.personal.phone : "",
      address: "",
    },
    referees: [],
    uncertainFields: [],
    sourceReferences: {},
    extractionConfidence: {},
  };
}
