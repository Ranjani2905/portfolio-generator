import nlp from "compromise";
import winkNLP from "wink-nlp";
import model from "wink-eng-lite-web-model";
import { format as formatDate, isValid as isValidDate, parse as parseDate } from "date-fns";
import {
  ConfidenceLevel,
  EducationItem,
  ExperienceItem,
  ExtractionValidation,
  InterestItem,
  LanguageItem,
  LeadershipItem,
  PortfolioData,
  PortfolioDataSchema,
  PortfolioSettings,
  PortfolioSettingsSchema,
  RefereeItem,
  SectionKey,
  SkillItem,
  VolunteerItem,
} from "./portfolio-schema";
import { TEMPLATES_CATALOG } from "./templates-catalog";
import { cleanInstructionalContent } from "./resume-extractor";

let winkEngine: ReturnType<typeof winkNLP> | null = null;
function getWinkEngine() {
  if (!winkEngine) {
    winkEngine = winkNLP(model);
  }
  return winkEngine;
}

/**
 * Normalizes extracted resume dates using date-fns + regex.
 * Standardizes month-year strings (e.g. "January 2022" -> "Jan 2022",
 * "05/2021" -> "May 2021") and normalizes active end dates to "Present".
 */
export function normalizeResumeDate(rawDate: string): string {
  const cleaned = rawDate.replace(/\./g, "").trim();
  if (!cleaned) return "";
  if (/^(present|current|ongoing|now|till\s*date|to\s*date)$/i.test(cleaned)) {
    return "Present";
  }
  if (/^\d{4}$/.test(cleaned)) return cleaned;

  const formats = [
    "MMMM yyyy",
    "MMM yyyy",
    "MM/yyyy",
    "M/yyyy",
    "yyyy-MM",
    "yyyy/MM",
    "dd/MM/yyyy",
    "MM/dd/yyyy",
  ];
  const refDate = new Date(2000, 0, 1);
  for (const fmt of formats) {
    const parsed = parseDate(cleaned, fmt, refDate);
    if (isValidDate(parsed)) {
      return formatDate(parsed, "MMM yyyy");
    }
  }
  return cleaned;
}

export const ALLOWED_SKILL_CATEGORIES = [
  "Technical Skills",
  "Soft Skills",
  "Tools & Technologies",
  "Domain Skills",
  "Languages",
] as const;

export interface SkillLexiconEntry {
  canonical: string;
  category: (typeof ALLOWED_SKILL_CATEGORIES)[number];
  scanInProse?: boolean;
}

const SKILL_LEXICON: Record<string, SkillLexiconEntry> = {
  // Technical Skills - Frontend / Backend / Languages / DB / AI
  react: { canonical: "React", category: "Technical Skills", scanInProse: true },
  reactjs: { canonical: "React", category: "Technical Skills", scanInProse: true },
  "react.js": { canonical: "React", category: "Technical Skills", scanInProse: true },
  "next.js": { canonical: "Next.js", category: "Technical Skills", scanInProse: true },
  nextjs: { canonical: "Next.js", category: "Technical Skills", scanInProse: true },
  vue: { canonical: "Vue.js", category: "Technical Skills", scanInProse: true },
  "vue.js": { canonical: "Vue.js", category: "Technical Skills", scanInProse: true },
  angular: { canonical: "Angular", category: "Technical Skills", scanInProse: true },
  svelte: { canonical: "Svelte", category: "Technical Skills", scanInProse: true },
  html: { canonical: "HTML", category: "Technical Skills", scanInProse: true },
  html5: { canonical: "HTML5", category: "Technical Skills", scanInProse: true },
  css: { canonical: "CSS", category: "Technical Skills", scanInProse: true },
  css3: { canonical: "CSS3", category: "Technical Skills", scanInProse: true },
  tailwind: { canonical: "Tailwind CSS", category: "Technical Skills", scanInProse: true },
  tailwindcss: { canonical: "Tailwind CSS", category: "Technical Skills", scanInProse: true },
  "tailwind css": { canonical: "Tailwind CSS", category: "Technical Skills", scanInProse: true },
  sass: { canonical: "Sass", category: "Technical Skills", scanInProse: true },
  scss: { canonical: "SCSS", category: "Technical Skills", scanInProse: true },
  redux: { canonical: "Redux", category: "Technical Skills", scanInProse: true },
  typescript: { canonical: "TypeScript", category: "Technical Skills", scanInProse: true },
  javascript: { canonical: "JavaScript", category: "Technical Skills", scanInProse: true },
  python: { canonical: "Python", category: "Technical Skills", scanInProse: true },
  java: { canonical: "Java", category: "Technical Skills", scanInProse: true },
  "c++": { canonical: "C++", category: "Technical Skills", scanInProse: true },
  "c#": { canonical: "C#", category: "Technical Skills", scanInProse: true },
  golang: { canonical: "Go", category: "Technical Skills", scanInProse: true },
  go: { canonical: "Go", category: "Technical Skills", scanInProse: false },
  rust: { canonical: "Rust", category: "Technical Skills", scanInProse: true },
  ruby: { canonical: "Ruby", category: "Technical Skills", scanInProse: true },
  php: { canonical: "PHP", category: "Technical Skills", scanInProse: true },
  kotlin: { canonical: "Kotlin", category: "Technical Skills", scanInProse: true },
  swift: { canonical: "Swift", category: "Technical Skills", scanInProse: true },
  c: { canonical: "C", category: "Technical Skills", scanInProse: false },
  r: { canonical: "R", category: "Technical Skills", scanInProse: false },
  "node.js": { canonical: "Node.js", category: "Technical Skills", scanInProse: true },
  nodejs: { canonical: "Node.js", category: "Technical Skills", scanInProse: true },
  express: { canonical: "Express.js", category: "Technical Skills", scanInProse: true },
  "express.js": { canonical: "Express.js", category: "Technical Skills", scanInProse: true },
  nestjs: { canonical: "NestJS", category: "Technical Skills", scanInProse: true },
  django: { canonical: "Django", category: "Technical Skills", scanInProse: true },
  flask: { canonical: "Flask", category: "Technical Skills", scanInProse: true },
  fastapi: { canonical: "FastAPI", category: "Technical Skills", scanInProse: true },
  "spring boot": { canonical: "Spring Boot", category: "Technical Skills", scanInProse: true },
  graphql: { canonical: "GraphQL", category: "Technical Skills", scanInProse: true },
  "rest api": { canonical: "REST APIs", category: "Technical Skills", scanInProse: true },
  "rest apis": { canonical: "REST APIs", category: "Technical Skills", scanInProse: true },
  microservices: { canonical: "Microservices", category: "Technical Skills", scanInProse: true },
  sql: { canonical: "SQL", category: "Technical Skills", scanInProse: true },
  postgresql: { canonical: "PostgreSQL", category: "Technical Skills", scanInProse: true },
  postgres: { canonical: "PostgreSQL", category: "Technical Skills", scanInProse: true },
  mysql: { canonical: "MySQL", category: "Technical Skills", scanInProse: true },
  mongodb: { canonical: "MongoDB", category: "Technical Skills", scanInProse: true },
  redis: { canonical: "Redis", category: "Technical Skills", scanInProse: true },
  sqlite: { canonical: "SQLite", category: "Technical Skills", scanInProse: true },
  prisma: { canonical: "Prisma", category: "Technical Skills", scanInProse: true },
  dynamodb: { canonical: "DynamoDB", category: "Technical Skills", scanInProse: true },
  firebase: { canonical: "Firebase", category: "Technical Skills", scanInProse: true },
  supabase: { canonical: "Supabase", category: "Technical Skills", scanInProse: true },
  "machine learning": { canonical: "Machine Learning", category: "Technical Skills", scanInProse: true },
  "deep learning": { canonical: "Deep Learning", category: "Technical Skills", scanInProse: true },
  nlp: { canonical: "NLP", category: "Technical Skills", scanInProse: true },
  tensorflow: { canonical: "TensorFlow", category: "Technical Skills", scanInProse: true },
  pytorch: { canonical: "PyTorch", category: "Technical Skills", scanInProse: true },
  "scikit-learn": { canonical: "Scikit-learn", category: "Technical Skills", scanInProse: true },
  pandas: { canonical: "Pandas", category: "Technical Skills", scanInProse: true },
  numpy: { canonical: "NumPy", category: "Technical Skills", scanInProse: true },
  "react native": { canonical: "React Native", category: "Technical Skills", scanInProse: true },
  flutter: { canonical: "Flutter", category: "Technical Skills", scanInProse: true },

  // Tools & Technologies
  aws: { canonical: "AWS", category: "Tools & Technologies", scanInProse: true },
  gcp: { canonical: "GCP", category: "Tools & Technologies", scanInProse: true },
  azure: { canonical: "Azure", category: "Tools & Technologies", scanInProse: true },
  docker: { canonical: "Docker", category: "Tools & Technologies", scanInProse: true },
  kubernetes: { canonical: "Kubernetes", category: "Tools & Technologies", scanInProse: true },
  k8s: { canonical: "Kubernetes", category: "Tools & Technologies", scanInProse: true },
  terraform: { canonical: "Terraform", category: "Tools & Technologies", scanInProse: true },
  "ci/cd": { canonical: "CI/CD", category: "Tools & Technologies", scanInProse: true },
  "github actions": { canonical: "GitHub Actions", category: "Tools & Technologies", scanInProse: true },
  linux: { canonical: "Linux", category: "Tools & Technologies", scanInProse: true },
  nginx: { canonical: "Nginx", category: "Tools & Technologies", scanInProse: true },
  webpack: { canonical: "Webpack", category: "Tools & Technologies", scanInProse: true },
  vite: { canonical: "Vite", category: "Tools & Technologies", scanInProse: true },
  tableau: { canonical: "Tableau", category: "Tools & Technologies", scanInProse: true },
  "power bi": { canonical: "Power BI", category: "Tools & Technologies", scanInProse: true },
  excel: { canonical: "Excel", category: "Tools & Technologies", scanInProse: false },
  figma: { canonical: "Figma", category: "Tools & Technologies", scanInProse: true },
  sketch: { canonical: "Sketch", category: "Tools & Technologies", scanInProse: false },
  photoshop: { canonical: "Adobe Photoshop", category: "Tools & Technologies", scanInProse: true },
  illustrator: { canonical: "Adobe Illustrator", category: "Tools & Technologies", scanInProse: true },
  "adobe xd": { canonical: "Adobe XD", category: "Tools & Technologies", scanInProse: true },
  jest: { canonical: "Jest", category: "Tools & Technologies", scanInProse: true },
  vitest: { canonical: "Vitest", category: "Tools & Technologies", scanInProse: true },
  cypress: { canonical: "Cypress", category: "Tools & Technologies", scanInProse: true },
  playwright: { canonical: "Playwright", category: "Tools & Technologies", scanInProse: true },
  git: { canonical: "Git", category: "Tools & Technologies", scanInProse: true },
  github: { canonical: "GitHub", category: "Tools & Technologies", scanInProse: false },
  jira: { canonical: "Jira", category: "Tools & Technologies", scanInProse: true },
  postman: { canonical: "Postman", category: "Tools & Technologies", scanInProse: true },
  "microsoft office": { canonical: "Microsoft Office", category: "Tools & Technologies", scanInProse: false },
  "pos systems": { canonical: "POS Systems", category: "Tools & Technologies", scanInProse: false },

  // Domain Skills
  "ui/ux": { canonical: "UI/UX Design", category: "Domain Skills", scanInProse: true },
  "ux research": { canonical: "UX Research", category: "Domain Skills", scanInProse: true },
  wireframing: { canonical: "Wireframing", category: "Domain Skills", scanInProse: true },
  prototyping: { canonical: "Prototyping", category: "Domain Skills", scanInProse: true },
  agile: { canonical: "Agile", category: "Domain Skills", scanInProse: true },
  scrum: { canonical: "Scrum", category: "Domain Skills", scanInProse: true },
  numeracy: { canonical: "Numeracy", category: "Domain Skills", scanInProse: false },
  "cash handling": { canonical: "Cash Handling", category: "Domain Skills", scanInProse: false },
  "food handling": { canonical: "Food Handling", category: "Domain Skills", scanInProse: false },
  "stock management": { canonical: "Stock Management", category: "Domain Skills", scanInProse: false },
  "inventory management": { canonical: "Inventory Management", category: "Domain Skills", scanInProse: false },
  "project management": { canonical: "Project Management", category: "Domain Skills", scanInProse: false },
  "data analysis": { canonical: "Data Analysis", category: "Domain Skills", scanInProse: false },
  "business management": { canonical: "Business Management", category: "Domain Skills", scanInProse: false },
  "first aid": { canonical: "First Aid", category: "Domain Skills", scanInProse: false },

  // Soft Skills
  "customer service": { canonical: "Customer Service", category: "Soft Skills", scanInProse: false },
  communication: { canonical: "Communication", category: "Soft Skills", scanInProse: false },
  "communication skills": { canonical: "Communication", category: "Soft Skills", scanInProse: false },
  teamwork: { canonical: "Teamwork", category: "Soft Skills", scanInProse: false },
  "team work": { canonical: "Teamwork", category: "Soft Skills", scanInProse: false },
  organisation: { canonical: "Organisation", category: "Soft Skills", scanInProse: false },
  organization: { canonical: "Organization", category: "Soft Skills", scanInProse: false },
  "problem solving": { canonical: "Problem Solving", category: "Soft Skills", scanInProse: false },
  "problem-solving": { canonical: "Problem Solving", category: "Soft Skills", scanInProse: false },
  responsibility: { canonical: "Responsibility", category: "Soft Skills", scanInProse: false },
  leadership: { canonical: "Leadership", category: "Soft Skills", scanInProse: false },
  mentorship: { canonical: "Mentorship", category: "Soft Skills", scanInProse: false },
  "time management": { canonical: "Time Management", category: "Soft Skills", scanInProse: false },
  adaptability: { canonical: "Adaptability", category: "Soft Skills", scanInProse: false },
  reliability: { canonical: "Reliability", category: "Soft Skills", scanInProse: false },
  "attention to detail": { canonical: "Attention to Detail", category: "Soft Skills", scanInProse: false },
  "critical thinking": { canonical: "Critical Thinking", category: "Soft Skills", scanInProse: false },
  "conflict resolution": { canonical: "Conflict Resolution", category: "Soft Skills", scanInProse: false },
  initiative: { canonical: "Initiative", category: "Soft Skills", scanInProse: false },
  "interpersonal skills": { canonical: "Interpersonal Skills", category: "Soft Skills", scanInProse: false },
};

export function categorizeSkillName(skillName: string): string {
  const lower = skillName.trim().toLowerCase();
  if (SKILL_LEXICON[lower]) return SKILL_LEXICON[lower].category;
  for (const [key, entry] of Object.entries(SKILL_LEXICON)) {
    if (key.length >= 3 && lower.includes(key)) return entry.category;
  }
  if (
    /\b(communication|teamwork|organis|organiz|problem[\s-]solving|responsib|leadership|interpersonal|time management|customer service|adaptab|reliab|patience|empathy|collaboration|attention to detail)\b/i.test(
      lower
    )
  ) {
    return "Soft Skills";
  }
  if (
    /\b(git|docker|jira|figma|excel|word|powerpoint|office|pos|photoshop|illustrator|linux|aws|azure|gcp|kubernetes|postman|cypress|vitest|jest)\b/i.test(
      lower
    )
  ) {
    return "Tools & Technologies";
  }
  if (
    /\b(numeracy|cash|retail|sales|marketing|accounting|finance|agile|scrum|research|analysis|management|first aid)\b/i.test(
      lower
    )
  ) {
    return "Domain Skills";
  }
  return "Technical Skills";
}

function mapCategoryHint(hint?: string): string | undefined {
  if (!hint) return undefined;
  const h = hint.toLowerCase();
  if (/soft|interpersonal|personal|people/.test(h)) return "Soft Skills";
  if (/tool|cloud|devops|software|platform/.test(h)) return "Tools & Technologies";
  if (/domain|business|industry|management/.test(h)) return "Domain Skills";
  if (/spoken|foreign/.test(h)) return "Languages";
  if (/tech|front|back|database|language|framework|programming|web|mobile|ai|data/.test(h)) {
    return "Technical Skills";
  }
  return undefined;
}

function canonicalizeSkillToken(raw: string): { name: string; category: string } {
  const cleaned = raw.replace(/^[-*•]+\s*/, "").replace(/[.;]+$/, "").trim();
  const lower = cleaned.toLowerCase();
  const hit = SKILL_LEXICON[lower];
  if (hit) {
    return { name: hit.canonical, category: hit.category };
  }
  return { name: cleaned, category: categorizeSkillName(cleaned) };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Bounded Levenshtein distance for OCR-tolerant heading classification.
 */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 4;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export type BucketKey =
  | "header"
  | "summary"
  | "availability"
  | "skills"
  | "experience"
  | "education"
  | "projects"
  | "certifications"
  | "achievements"
  | "leadership"
  | "volunteer"
  | "interests"
  | "languages"
  | "referees"
  | "links";

const HEADING_SYNONYMS: Record<Exclude<BucketKey, "header">, string[]> = {
  summary: [
    "summary",
    "professional summary",
    "executive summary",
    "about",
    "about me",
    "profile",
    "professional profile",
    "career objective",
    "objective",
    "personal statement",
    "career profile",
    "bio",
  ],
  availability: [
    "availability",
    "work availability",
    "hours available",
    "availability and hours",
    "availability & hours",
    "working hours",
  ],
  skills: [
    "skills",
    "technical skills",
    "core skills",
    "key skills",
    "core competencies",
    "competencies",
    "technologies",
    "tech stack",
    "technical proficiencies",
    "tools and technologies",
    "tools & technologies",
    "skills & tools",
    "skills & abilities",
    "skills and abilities",
    "areas of expertise",
  ],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment",
    "employment history",
    "work history",
    "career history",
    "internships",
    "internship experience",
    "relevant experience",
    "paid employment",
  ],
  education: [
    "education",
    "academic background",
    "academic qualifications",
    "qualifications",
    "academics",
    "education & training",
    "education and training",
    "education and qualifications",
    "schooling",
  ],
  projects: [
    "projects",
    "key projects",
    "personal projects",
    "academic projects",
    "featured projects",
    "selected projects",
    "portfolio projects",
  ],
  certifications: [
    "certifications",
    "certificates",
    "licenses & certifications",
    "licenses and certifications",
    "courses & certifications",
    "training & certifications",
  ],
  achievements: [
    "achievements",
    "awards",
    "honors",
    "honours",
    "honors & awards",
    "honours & awards",
    "accomplishments",
    "recognition",
    "awards & achievements",
  ],
  leadership: [
    "leadership",
    "leadership roles",
    "leadership experience",
    "positions of responsibility",
    "leadership & mentoring",
  ],
  volunteer: [
    "volunteer",
    "volunteer experience",
    "volunteering",
    "volunteer work",
    "community involvement",
    "community service",
  ],
  interests: [
    "interests",
    "hobbies",
    "interests & hobbies",
    "interests and hobbies",
    "hobbies & interests",
    "personal interests",
    "extracurricular activities",
    "activities",
  ],
  languages: ["languages", "language proficiency", "spoken languages", "languages spoken"],
  referees: ["referees", "references", "character references", "professional referees"],
  links: ["links", "social links", "profiles", "online profiles", "portfolio links"],
};

export function classifySectionHeading(line: string): Exclude<BucketKey, "header"> | null {
  const stripped = line
    .replace(/^[\d.\s•\-=*#]+/, "")
    .replace(/[\s:=*\-–—]+$/, "")
    .trim()
    .toLowerCase();

  if (!stripped || stripped.length > 48) return null;
  const wordCount = stripped.split(/\s+/).length;
  if (wordCount > 5) return null;

  for (const [bucket, synonyms] of Object.entries(HEADING_SYNONYMS) as [
    Exclude<BucketKey, "header">,
    string[],
  ][]) {
    if (synonyms.includes(stripped)) return bucket;
  }

  // Fuzzy OCR-tolerant match for short headings (e.g. "Experiance", "Educaton")
  if (wordCount <= 2 && stripped.length >= 5) {
    let bestBucket: Exclude<BucketKey, "header"> | null = null;
    let bestDist = 3;
    for (const [bucket, synonyms] of Object.entries(HEADING_SYNONYMS) as [
      Exclude<BucketKey, "header">,
      string[],
    ][]) {
      for (const syn of synonyms) {
        const maxAllowed = syn.length >= 9 ? 2 : 1;
        const d = levenshtein(stripped, syn);
        if (d <= maxAllowed && d < bestDist) {
          bestDist = d;
          bestBucket = bucket;
        }
      }
    }
    if (bestBucket) return bestBucket;
  }

  return null;
}

/**
 * Splits an inline heading line like "Skills: React, TypeScript" or
 * "Career Objective: Seeking a retail role..." into its bucket and inline remainder.
 */
function matchInlineHeading(
  line: string,
  currentBucket: BucketKey
): {
  bucket: Exclude<BucketKey, "header">;
  remainder: string;
} | null {
  const colonIdx = line.indexOf(":");
  if (colonIdx <= 1 || colonIdx > 38) return null;
  const prefix = line.slice(0, colonIdx).trim();
  const remainder = line.slice(colonIdx + 1).trim();
  if (!remainder || /^https?/i.test(prefix)) return null;
  const bucket = classifySectionHeading(prefix);
  if (!bucket) return null;

  // Inside a Skills section, "Languages: TypeScript, Python, Go, SQL" is a skill category sub-line,
  // not a spoken-languages section break.
  if (currentBucket === "skills" && bucket === "languages") {
    const tokens = remainder
      .split(/[,|•·/]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const hasTechSkill = tokens.some((tok) => Boolean(SKILL_LEXICON[tok]));
    if (hasTechSkill) return null;
  }

  return { bucket, remainder };
}

const DATE_TOKEN_RE =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\s*\\.?\\s*\\d{4}|\\d{1,2}\\/\\d{4}|\\d{4}";

const DATE_RANGE_RE = new RegExp(
  `(${DATE_TOKEN_RE})\\s*(?:-|–|—|to)\\s*(${DATE_TOKEN_RE}|Present|Current|Ongoing|Now|Till\\s*Date|To\\s*Date)`,
  "i"
);

const SINGLE_DATE_RE = new RegExp(`\\b(${DATE_TOKEN_RE})\\b`, "i");

const ROLE_LEXICON_RE =
  /\b(engineer|developer|designer|architect|analyst|manager|scientist|consultant|intern|student|fresher|graduate|lead|director|specialist|researcher|administrator|coordinator|strategist|programmer|technician|officer|associate|founder|customer service|cashier|deliverer|newspaper deliverer|attendant|crew member|team member|sales assistant|retail assistant|barista|waiter|waitress|server|clerk|receptionist|assistant|umpire|coach|tutor|representative|helper|driver|cleaner|packer|volunteer|worker)\b/i;

const COMPANY_INDICATOR_RE =
  /\b(club|canteen|newsagency|pty|ltd|llc|inc|corp|company|store|shop|cafe|restaurant|supermarket|pharmacy|bakery|hospital|clinic|council|foundation|charity|agency|studio|labs|technologies|systems|solutions|group|partners|enterprises|industries|associates|school|college|university)\b/i;

const EMPLOYMENT_TYPE_RE =
  /\b(volunteer|part[- ]?time|full[- ]?time|casual|contract|internship|intern|freelance|temporary|seasonal)\b/i;

const INSTITUTION_RE =
  /\b(university|institute|college|school|secondary college|high school|academy|polytechnic|tafe|iit|nit|iiit|mit|bits|vit)\b/i;

const DEGREE_RE =
  /\b(b\.?\s*tech|b\.?\s*e\.?|b\.?\s*s\.?|b\.?\s*sc\.?|b\.?\s*a\.?|m\.?\s*tech|m\.?\s*s\.?|m\.?\s*sc\.?|m\.?\s*a\.?|m\.?\s*b\.?\s*a\.?|ph\.?\s*d\.?|bachelor(?:'s)?|master(?:'s)?|associate(?:'s)?|diploma|year\s+(?:9|10|11|12)|vce|hsc|vcal|gcse|a-?levels?|ib\s+diploma|high\s+school\s+diploma|certificate\s+(?:i|ii|iii|iv|\d))\b/i;

const STREET_ADDRESS_RE =
  /\b(\d{1,5}[a-z]?\s+[A-Za-z0-9. '-]{2,35}\b(?:road|rd|street|st|avenue|ave|drive|dr|lane|ln|court|ct|crescent|cres|way|place|pl|boulevard|blvd|parade|pde|terrace|tce|close|cl|circuit|cct)\b(?:,\s*[A-Za-z0-9. '-]{2,40})?)/i;

const SUBURB_STATE_POSTCODE_RE =
  /\b([A-Z][a-zA-Z. ]{1,25}),?\s+(VIC|NSW|QLD|WA|SA|TAS|ACT|NT|CA|NY|TX|FL|IL|MA|ON|BC|QC|UK)\s+(\d{4,5}|[A-Z]\d[A-Z]\s*\d[A-Z]\d)\b/;

const LOCATION_RE =
  /\b([A-Z][a-zA-Z. ]{1,25},\s*(?:[A-Z]{2,3}|India|USA|UK|Canada|Germany|Australia|Singapore|New Zealand|Remote))\b|\b(Remote)\b/;

function toSmartTitleCase(text: string): string {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (!letters) return text;
  const isAllUpper = letters === letters.toUpperCase();
  if (!isAllUpper) return text;
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function mergeWrappedLines(rawLines: string[]): string[] {
  const merged: string[] = [];
  for (const line of rawLines) {
    const isBullet = /^[•\-*]/.test(line);
    if (isBullet || merged.length === 0) {
      merged.push(line);
      continue;
    }
    const prev = merged[merged.length - 1];
    const prevIsBullet = /^[•\-*]/.test(prev);
    const looksLikeContinuation =
      prevIsBullet &&
      !/[.!?]$/.test(prev) &&
      /^[a-z(]/.test(line) &&
      !DATE_RANGE_RE.test(line);
    if (looksLikeContinuation) {
      merged[merged.length - 1] = `${prev} ${line}`;
    } else {
      merged.push(line);
    }
  }
  return merged;
}

function extractSocialLinksFromText(rawText: string): {
  socialLinks: PortfolioData["socialLinks"];
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
} {
  const urlMatches = rawText.match(/https?:\/\/[^\s,;|)>]+/gi) || [];
  const bareLinks =
    rawText.match(
      /(?:linkedin\.com\/in\/|github\.com\/|dribbble\.com\/|behance\.net\/|kaggle\.com\/)[A-Za-z0-9._\-/]+/gi
    ) || [];

  const allUrls = Array.from(
    new Set([
      ...urlMatches.map((u) => u.replace(/[.,;]+$/, "")),
      ...bareLinks.map((u) =>
        u.startsWith("http") ? u : `https://${u.replace(/[.,;]+$/, "")}`
      ),
    ])
  );

  const seenNormalized = new Set<string>();
  const links: PortfolioData["socialLinks"] = [];
  let linkedinUrl = "";
  let githubUrl = "";
  let portfolioUrl = "";

  for (const url of allUrls) {
    const norm = url.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
    if (seenNormalized.has(norm)) continue;
    seenNormalized.add(norm);

    let platform = "Website";
    if (norm.includes("linkedin.com")) {
      platform = "LinkedIn";
      if (!linkedinUrl) linkedinUrl = url;
    } else if (norm.includes("github.com")) {
      platform = "GitHub";
      if (!githubUrl) githubUrl = url;
    } else if (norm.includes("dribbble.com")) platform = "Dribbble";
    else if (norm.includes("behance.net")) platform = "Behance";
    else if (norm.includes("twitter.com") || norm.includes("x.com")) platform = "Twitter / X";
    else if (norm.includes("kaggle.com")) platform = "Kaggle";
    else if (norm.includes("medium.com")) platform = "Medium";
    else if (norm.includes("leetcode.com")) platform = "LeetCode";
    else if (!portfolioUrl) {
      portfolioUrl = url;
    }

    links.push({
      id: crypto.randomUUID(),
      platform,
      url,
      label: platform,
    });
  }

  return {
    socialLinks: links.slice(0, 8),
    linkedinUrl,
    githubUrl,
    portfolioUrl,
  };
}

const NOISE_SKILL_PHRASE_RE =
  /^(?:etc\.?|and more|and others|more|various|other|none|n\/a|na|work experience|key skills|skills)$/i;

const PROSE_CLAUSE_RE =
  /\b(where and how|age of|years of|applying for|advertised roles?|such as|including|able to|demonstrated|proven ability|working with|responsible for|duties include|please note|for example|this includes)\b/i;

function isValidSkillCandidate(rawName: string): boolean {
  const name = rawName.trim();
  if (!name || name.length < 2 || name.length > 45) return false;
  if (/^\d+$/.test(name)) return false;
  if (NOISE_SKILL_PHRASE_RE.test(name)) return false;
  if (PROSE_CLAUSE_RE.test(name)) return false;
  if (/\b(?:https?:\/\/|@)\b/i.test(name)) return false;
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length > 4 && !SKILL_LEXICON[name.toLowerCase()]) return false;
  // Reject leading/trailing sentence glue words
  if (/^(?:and|or|the|a|an|in|on|at|to|for|with|from|where|when|how|which|that)\b/i.test(name)) {
    return false;
  }
  return true;
}

function extractSkillsWithNlp(
  skillLines: string[],
  fullCleanedText: string
): SkillItem[] {
  const skillMap = new Map<string, SkillItem>();

  const addSkill = (rawName: string, forcedCategory?: string) => {
    const { name, category } = canonicalizeSkillToken(rawName);
    if (!isValidSkillCandidate(name)) return;
    const key = name.toLowerCase();
    if (!skillMap.has(key)) {
      skillMap.set(key, {
        id: crypto.randomUUID(),
        name,
        category: forcedCategory || category,
      });
    }
  };

  for (const line of skillLines) {
    let content = line.replace(/^[•\-*]\s*/, "").trim();
    if (!content) continue;
    let categoryHint: string | undefined;

    // Case 1: "Category: skill1, skill2, skill3" vs "Skill Name: explanation sentence"
    const colonIdx = content.indexOf(":");
    const dashMatch = content.match(/^([^–—\-]{2,36}?)\s*[–—\-]\s+(.+)$/);

    if (colonIdx > 0 && colonIdx < 32) {
      const prefix = content.slice(0, colonIdx).trim();
      const rest = content.slice(colonIdx + 1).trim();
      const restTokens = rest.split(/[,|•·/]+/).filter((t) => t.trim().length > 0);
      if (rest && !prefix.includes("http")) {
        const mappedPrefix = mapCategoryHint(prefix);
        if (mappedPrefix || restTokens.length >= 2) {
          categoryHint = mappedPrefix;
          content = rest;
        } else {
          // Treat left side as the skill name and ignore prose explanation after ":"
          addSkill(prefix);
          continue;
        }
      }
    } else if (dashMatch) {
      const left = dashMatch[1].trim();
      const right = dashMatch[2].trim();
      // If left side is short (1-3 words) and right side is explanatory prose (>= 3 words)
      if (left.split(/\s+/).length <= 3 && right.split(/\s+/).length >= 3) {
        addSkill(left);
        continue;
      }
    }

    const tokens = content.split(/[,|•·/]+/);
    for (const tok of tokens) {
      const cleaned = tok.trim();
      if (!cleaned) continue;
      const mapped = SKILL_LEXICON[cleaned.toLowerCase()];
      addSkill(cleaned, mapped ? mapped.category : categoryHint);
    }
  }

  // NLP prose scan: find verified tech/domain keywords anywhere in cleaned resume
  for (const [key, entry] of Object.entries(SKILL_LEXICON)) {
    if (!entry.scanInProse) continue;
    const re = new RegExp(
      `(?<![a-z0-9+#.])${escapeRegExp(key)}(?![a-z0-9+#]|\\.[a-z])`,
      "i"
    );
    if (re.test(fullCleanedText)) {
      const canonicalKey = entry.canonical.toLowerCase();
      if (!skillMap.has(canonicalKey)) {
        skillMap.set(canonicalKey, {
          id: crypto.randomUUID(),
          name: entry.canonical,
          category: entry.category,
        });
      }
    }
  }

  return Array.from(skillMap.values()).slice(0, 40);
}

function extractEmploymentType(text: string): {
  cleaned: string;
  employmentType: string;
} {
  let employmentType = "";
  let cleaned = text;
  const parenMatch = cleaned.match(/\(([^)]+)\)/);
  if (parenMatch && EMPLOYMENT_TYPE_RE.test(parenMatch[1])) {
    employmentType = parenMatch[1].trim();
    cleaned = cleaned.replace(parenMatch[0], "").replace(/\s{2,}/g, " ").trim();
  } else {
    const inlineMatch = cleaned.match(EMPLOYMENT_TYPE_RE);
    if (inlineMatch && !/\b(volunteer)\b/i.test(cleaned.split(/\s+/)[0] || "")) {
      // Only extract standalone keyword if separated by comma/pipe/dash
      const sepMatch = cleaned.match(
        new RegExp(`[,|\\-–—]\\s*(${EMPLOYMENT_TYPE_RE.source})\\s*$`, "i")
      );
      if (sepMatch) {
        employmentType = sepMatch[1].trim();
        cleaned = cleaned.replace(sepMatch[0], "").trim();
      }
    }
  }
  return { cleaned, employmentType };
}

function disambiguateRoleAndCompany(
  partA: string,
  partB: string,
  fullHeaderText: string
): { role: string; company: string } {
  let role = partA;
  let company = partB;
  if (!partB) return { role, company };

  const aIsRole = ROLE_LEXICON_RE.test(partA);
  const bIsRole = ROLE_LEXICON_RE.test(partB);
  const aIsCompany = COMPANY_INDICATOR_RE.test(partA);
  const bIsCompany = COMPANY_INDICATOR_RE.test(partB);

  // Explicit company-first signals: e.g. "Park Hill Soccer Club Canteen - Customer Service"
  // or "Argo Newsagency - Newspaper Deliverer"
  if ((aIsCompany && !bIsCompany) || (bIsRole && !aIsRole)) {
    role = partB;
    company = partA;
    return { role, company };
  }

  if ((bIsCompany && !aIsCompany) || (aIsRole && !bIsRole)) {
    role = partA;
    company = partB;
    return { role, company };
  }

  // Fallback to compromise NER organization detection
  const compDoc = nlp(fullHeaderText);
  const detectedOrgs = (compDoc.organizations().out("array") as string[]).map((o) =>
    o.toLowerCase()
  );
  if (
    detectedOrgs.some((o) => partA.toLowerCase().includes(o)) &&
    !detectedOrgs.some((o) => partB.toLowerCase().includes(o))
  ) {
    role = partB;
    company = partA;
  }

  return { role, company };
}

function isAchievementBullet(text: string): boolean {
  return /\b(won|awarded|achieved|increased|reduced|improved|saved|grew|exceeded|delivered|ranked|recognized|recognised|first place|top\s+\d+)\b|\d+%|\$[\d,]+/i.test(
    text
  );
}

function parseExperienceSection(rawLines: string[]): ExperienceItem[] {
  const lines = mergeWrappedLines(rawLines);
  const experience: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const pushCurrent = () => {
    if (!current) return;
    if (!current.role && !current.company && !current.description && current.highlights.length === 0) {
      current = null;
      return;
    }
    // Deduplicate identical entries
    const duplicate = experience.some(
      (e) =>
        e.company.toLowerCase() === current!.company.toLowerCase() &&
        e.role.toLowerCase() === current!.role.toLowerCase() &&
        e.startDate === current!.startDate &&
        e.endDate === current!.endDate
    );
    if (!duplicate) {
      experience.push(current);
    }
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isBullet = /^[•\-*]/.test(line);
    const dateMatch = line.match(DATE_RANGE_RE);
    const singleDateMatch = !dateMatch ? line.match(SINGLE_DATE_RE) : null;
    const locMatch = line.match(LOCATION_RE);

    const hasHeaderSeparator =
      !isBullet &&
      (Boolean(dateMatch) ||
        line.includes(" at ") ||
        line.includes(" @ ") ||
        line.includes(" | ") ||
        /\s+[–—]\s+/.test(line));

    // Check 3-line or 2-line header: Line i = Company/Role, Line i+1 = Role/Company or Date, optional Line i+2 = Date
    const nextLine = i + 1 < lines.length ? lines[i + 1] : "";
    const thirdLine = i + 2 < lines.length ? lines[i + 2] : "";
    const nextHasDate = Boolean(nextLine && !/^[•\-*]/.test(nextLine) && DATE_RANGE_RE.test(nextLine));
    const thirdHasDate = Boolean(
      thirdLine &&
        !/^[•\-*]/.test(thirdLine) &&
        DATE_RANGE_RE.test(thirdLine) &&
        nextLine &&
        !/^[•\-*]/.test(nextLine) &&
        nextLine.length <= 85
    );

    const lineWithoutDateLoc = line
      .replace(DATE_RANGE_RE, "")
      .replace(SINGLE_DATE_RE, "")
      .replace(LOCATION_RE, "")
      .replace(/[,|•\-–—\s]+/g, "")
      .trim();

    if (
      !isBullet &&
      (dateMatch || singleDateMatch) &&
      !lineWithoutDateLoc &&
      current &&
      !current.startDate &&
      !current.endDate &&
      !current.description &&
      current.highlights.length === 0
    ) {
      const startRaw = dateMatch?.[1] || singleDateMatch?.[1] || "";
      const endRaw = dateMatch?.[2] || "";
      current.startDate = normalizeResumeDate(startRaw);
      current.endDate = normalizeResumeDate(endRaw);
      current.current = /present|current|ongoing|now/i.test(endRaw);
      if (locMatch && !current.location) {
        current.location = (locMatch[1] || locMatch[2] || "").trim();
      }
      continue;
    }

    if (hasHeaderSeparator) {
      pushCurrent();

      let cleaned = line.replace(DATE_RANGE_RE, "").trim();
      if (!dateMatch && singleDateMatch) {
        cleaned = cleaned.replace(SINGLE_DATE_RE, "").trim();
      }
      const location = locMatch ? (locMatch[1] || locMatch[2] || "").trim() : "";
      if (location) {
        cleaned = cleaned.replace(location, "").replace(/[,|•\-–—]+\s*$/, "").trim();
      }

      const empExtracted = extractEmploymentType(cleaned);
      cleaned = empExtracted.cleaned;

      // Split into candidate parts (role / company)
      const parts = cleaned
        .split(/\s+(?:at|@|\||–|—|-)\s+|,\s+(?=[A-Z])/)
        .map((p) => p.replace(/^[,|•\-–—\s]+|[,|•\-–—\s]+$/g, "").trim())
        .filter(Boolean);

      let role = parts[0] || "";
      let company = parts[1] || "";

      if (parts.length >= 2) {
        const resolved = disambiguateRoleAndCompany(parts[0], parts[1], cleaned);
        role = resolved.role;
        company = resolved.company;
      } else if (parts.length === 1) {
        if (COMPANY_INDICATOR_RE.test(parts[0]) && !ROLE_LEXICON_RE.test(parts[0])) {
          company = parts[0];
          role = "";
        }
      }

      const startRaw = dateMatch?.[1] || singleDateMatch?.[1] || "";
      const endRaw = dateMatch?.[2] || "";

      current = {
        id: crypto.randomUUID(),
        role: role.slice(0, 120),
        company: company.slice(0, 120),
        employmentType: empExtracted.employmentType,
        location,
        startDate: normalizeResumeDate(startRaw),
        endDate: normalizeResumeDate(endRaw),
        current: /present|current|ongoing|now/i.test(endRaw),
        description: "",
        responsibilities: [],
        achievements: [],
        highlights: [],
      };
    } else if (!isBullet && line.length <= 90 && (nextHasDate || thirdHasDate)) {
      pushCurrent();

      if (nextHasDate) {
        // 2-line header: Line i = Role or Company, Line i+1 = Company/Role | Location | Date
        const nextDate = nextLine.match(DATE_RANGE_RE)!;
        const nextLoc = nextLine.match(LOCATION_RE);
        let secondPart = nextLine.replace(DATE_RANGE_RE, "").trim();
        const location = nextLoc ? (nextLoc[1] || nextLoc[2] || "").trim() : "";
        if (location) {
          secondPart = secondPart
            .replace(location, "")
            .replace(/[,|•\-–—]+\s*$/, "")
            .trim();
        }
        secondPart = secondPart.replace(/^[,|•\-–—\s]+|[,|•\-–—\s]+$/g, "").trim();

        const emp1 = extractEmploymentType(line);
        const emp2 = extractEmploymentType(secondPart);
        const employmentType = emp1.employmentType || emp2.employmentType;

        const resolved = secondPart
          ? disambiguateRoleAndCompany(
              emp1.cleaned,
              emp2.cleaned,
              `${emp1.cleaned} ${emp2.cleaned}`
            )
          : { role: emp1.cleaned, company: "" };

        current = {
          id: crypto.randomUUID(),
          role: resolved.role.slice(0, 120),
          company: resolved.company.slice(0, 120),
          employmentType,
          location,
          startDate: normalizeResumeDate(nextDate[1] || ""),
          endDate: normalizeResumeDate(nextDate[2] || ""),
          current: /present|current|ongoing|now/i.test(nextDate[2] || ""),
          description: "",
          responsibilities: [],
          achievements: [],
          highlights: [],
        };
        i += 1;
      } else {
        // 3-line header: Line i = Company/Role, Line i+1 = Role/Company, Line i+2 = Date/Location
        const thirdDate = thirdLine.match(DATE_RANGE_RE)!;
        const thirdLoc = thirdLine.match(LOCATION_RE);
        const location = thirdLoc ? (thirdLoc[1] || thirdLoc[2] || "").trim() : "";

        const emp1 = extractEmploymentType(line);
        const emp2 = extractEmploymentType(nextLine);
        const employmentType = emp1.employmentType || emp2.employmentType;

        const resolved = disambiguateRoleAndCompany(
          emp1.cleaned,
          emp2.cleaned,
          `${emp1.cleaned} ${emp2.cleaned}`
        );

        current = {
          id: crypto.randomUUID(),
          role: resolved.role.slice(0, 120),
          company: resolved.company.slice(0, 120),
          employmentType,
          location,
          startDate: normalizeResumeDate(thirdDate[1] || ""),
          endDate: normalizeResumeDate(thirdDate[2] || ""),
          current: /present|current|ongoing|now/i.test(thirdDate[2] || ""),
          description: "",
          responsibilities: [],
          achievements: [],
          highlights: [],
        };
        i += 2;
      }
    } else if (current) {
      const cleanLine = line.replace(/^[•\-*]\s*/, "").trim();
      if (!cleanLine) continue;
      if (isBullet) {
        current.highlights.push(cleanLine);
        if (isAchievementBullet(cleanLine)) {
          current.achievements.push(cleanLine);
        } else {
          current.responsibilities.push(cleanLine);
        }
      } else if (!current.description) {
        current.description = cleanLine;
      } else {
        current.description = `${current.description} ${cleanLine}`.trim();
      }
    } else if (!isBullet && line.length <= 90 && (ROLE_LEXICON_RE.test(line) || COMPANY_INDICATOR_RE.test(line))) {
      // Only start an undated entry when the line clearly looks like a role or employer,
      // never on stray prose or headings.
      const emp = extractEmploymentType(line);
      const isComp = COMPANY_INDICATOR_RE.test(emp.cleaned) && !ROLE_LEXICON_RE.test(emp.cleaned);
      current = {
        id: crypto.randomUUID(),
        role: isComp ? "" : emp.cleaned.slice(0, 120),
        company: isComp ? emp.cleaned.slice(0, 120) : "",
        employmentType: emp.employmentType,
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        responsibilities: [],
        achievements: [],
        highlights: [],
      };
    }
  }

  pushCurrent();
  return experience;
}

function parseEducationSection(rawLines: string[]): EducationItem[] {
  const education: EducationItem[] = [];
  if (rawLines.length === 0) return education;

  const gradeRe =
    /(?:CGPA|GPA|Grade|Percentage|Score)\s*[:\-]?\s*([\d.]+(?:\s*\/\s*[\d.]+)?%?)|(\b\d{2}(?:\.\d+)?%\b)/i;
  const subjectsHeaderRe =
    /^(?:relevant\s+)?(?:subjects|coursework|courses|modules)\s*[:\-]?\s*(.*)$/i;
  const currentStudyRe =
    /\b(?:currently\s+studying|in\s+progress|current|present|expected\s+\d{4})\b/i;

  let block: string[] = [];

  const flushBlock = (lines: string[]) => {
    if (lines.length === 0) return;

    let institution = "";
    let degree = "";
    let field = "";
    let startDate = "";
    let endDate = "";
    let current = false;
    let grade = "";
    const subjects: string[] = [];
    const extraDesc: string[] = [];
    let inSubjectsList = false;

    for (const rawLine of lines) {
      const isBullet = /^[•\-*]/.test(rawLine);
      const line = rawLine.replace(/^[•\-*]\s*/, "").trim();
      if (!line) continue;

      if (currentStudyRe.test(line)) {
        current = true;
      }

      const subjMatch = line.match(subjectsHeaderRe);
      if (subjMatch) {
        inSubjectsList = true;
        if (subjMatch[1]?.trim()) {
          for (const s of subjMatch[1].split(/[,|•;]+/)) {
            const cleanSubj = s.trim();
            if (cleanSubj) subjects.push(cleanSubj);
          }
        }
        continue;
      }

      if (inSubjectsList && (isBullet || (!INSTITUTION_RE.test(line) && !DEGREE_RE.test(line) && !DATE_RANGE_RE.test(line)))) {
        for (const s of line.split(/[,|•;]+/)) {
          const cleanSubj = s.trim();
          if (cleanSubj) subjects.push(cleanSubj);
        }
        continue;
      }

      inSubjectsList = false;

      const dm = line.match(DATE_RANGE_RE);
      if (dm) {
        if (!startDate) startDate = normalizeResumeDate(dm[1] || "");
        if (!endDate) endDate = normalizeResumeDate(dm[2] || "");
        if (/present|current|ongoing|now/i.test(dm[2] || "")) current = true;
      }

      const gm = line.match(gradeRe);
      if (gm && !grade) {
        grade = (gm[1] || gm[2] || "").trim();
      }

      const cleaned = line
        .replace(DATE_RANGE_RE, "")
        .replace(gradeRe, "")
        .replace(/\(\s*(?:currently\s+studying|in\s+progress)\s*\)/i, "")
        .replace(/[|•\-–—,\s]+$/, "")
        .trim();

      if (!cleaned) continue;
      if (/^(?:currently\s+studying|status\s*:\s*currently\s+studying)$/i.test(cleaned)) {
        current = true;
        continue;
      }

      if (INSTITUTION_RE.test(cleaned) && !DEGREE_RE.test(cleaned) && !institution) {
        institution = cleaned;
      } else if (DEGREE_RE.test(cleaned)) {
        // Line may contain both degree and institution separated by | or - or ,
        if (INSTITUTION_RE.test(cleaned)) {
          const parts = cleaned.split(/\s*[|—–,-]\s*/);
          const instPart = parts.find((p) => INSTITUTION_RE.test(p));
          const degPart = parts.find((p) => DEGREE_RE.test(p));
          if (instPart && !institution) institution = instPart.trim();
          if (degPart && !degree) {
            const [d, f] = degPart.split(/\s+in\s+/i);
            degree = d.trim();
            if (f && !field) field = f.trim();
          }
        } else if (!degree) {
          const [d, f] = cleaned.split(/\s+in\s+/i);
          degree = d.trim();
          if (f && !field) field = f.replace(/[|•,]+$/, "").trim();
        } else {
          extraDesc.push(cleaned);
        }
      } else if (!institution) {
        institution = cleaned;
      } else if (!degree) {
        degree = cleaned;
      } else {
        extraDesc.push(cleaned);
      }
    }

    if (!institution && !degree) return;
    education.push({
      id: crypto.randomUUID(),
      institution: institution.slice(0, 140),
      degree: degree.slice(0, 140),
      field: field.slice(0, 120),
      startDate,
      endDate: current && !endDate ? "Present" : endDate,
      current,
      grade,
      subjects: Array.from(new Set(subjects)),
      description: extraDesc.join(" ").trim(),
    });
  };

  for (const line of rawLines) {
    const clean = line.replace(/^[•\-*]\s*/, "").trim();
    const blockHasInst = block.some((l) => INSTITUTION_RE.test(l));
    const blockHasDeg = block.some((l) => DEGREE_RE.test(l));
    const blockHasDates = block.some((l) => DATE_RANGE_RE.test(l));

    const startsNew =
      block.length > 0 &&
      !subjectsHeaderRe.test(clean) &&
      !/^[•\-*]/.test(line) &&
      ((INSTITUTION_RE.test(clean) && blockHasInst) ||
        (DEGREE_RE.test(clean) && blockHasDeg && !INSTITUTION_RE.test(clean)) ||
        (DATE_RANGE_RE.test(clean) && blockHasDates && (blockHasInst || blockHasDeg)));

    if (startsNew) {
      flushBlock(block);
      block = [line];
    } else {
      block.push(line);
    }
  }
  flushBlock(block);
  return education;
}

function parseProjectsSection(rawLines: string[]): PortfolioData["projects"] {
  const lines = mergeWrappedLines(rawLines);
  const projects: PortfolioData["projects"] = [];
  let current: PortfolioData["projects"][number] | null = null;

  const extractInlineTech = (text: string): string[] => {
    const techMatch = text.match(
      /(?:tech(?:\s*stack)?|technologies|built\s+with|stack)\s*[:\-]\s*(.+)$/i
    );
    if (techMatch) {
      return techMatch[1]
        .split(/[,|•/]+/)
        .map((t) => canonicalizeSkillToken(t).name)
        .filter((t) => t.length >= 2 && t.length <= 35);
    }
    const found: string[] = [];
    for (const [key, entry] of Object.entries(SKILL_LEXICON)) {
      if (!entry.scanInProse) continue;
      const re = new RegExp(
        `(?<![a-z0-9+#.])${escapeRegExp(key)}(?![a-z0-9+#]|\\.[a-z])`,
        "i"
      );
      if (re.test(text) && !found.includes(entry.canonical)) {
        found.push(entry.canonical);
      }
    }
    return found.slice(0, 8);
  };

  const assignUrls = (proj: PortfolioData["projects"][number], text: string) => {
    const urls = text.match(/https?:\/\/[^\s,;|)>]+/gi) || [];
    for (const u of urls) {
      const clean = u.replace(/[.,;]+$/, "");
      if (/(github\.com|gitlab\.com|bitbucket\.org)/i.test(clean) && !proj.repoUrl) {
        proj.repoUrl = clean;
      } else if (!proj.liveUrl) {
        proj.liveUrl = clean;
      }
    }
  };

  for (const line of lines) {
    const isBullet = /^[•\-*]/.test(line);
    const isTechLine = /^(?:tech(?:\s*stack)?|technologies|built\s+with|stack)\s*[:\-]/i.test(
      line
    );
    const isPureUrlLine = /^https?:\/\/\S+$/i.test(line);

    const looksLikeProjectHeader =
      !isBullet &&
      !isTechLine &&
      !isPureUrlLine &&
      !/[.!?]$/.test(line) &&
      line.length <= 75 &&
      (!current || Boolean(current.description) || current.highlights.length > 0);

    if (looksLikeProjectHeader) {
      if (current) projects.push(current);
      const [rawTitle, rawParenTech] = line.split(/\s*\(([^)]+)\)\s*$/);
      const titleParts = rawTitle.split(/\s*[|—–]\s*/);
      const name = titleParts[0].replace(/[:\-]+$/, "").trim();
      const technologies = rawParenTech
        ? rawParenTech
            .split(/[,/|]+/)
            .map((t) => canonicalizeSkillToken(t).name)
            .filter(Boolean)
        : titleParts[1]
          ? titleParts[1]
              .split(/[,/|]+/)
              .map((t) => canonicalizeSkillToken(t).name)
              .filter(Boolean)
          : [];

      current = {
        id: crypto.randomUUID(),
        name,
        description: "",
        technologies,
        liveUrl: "",
        repoUrl: "",
        imageUrl: "",
        highlights: [],
      };
      assignUrls(current, line);
    } else if (current) {
      const clean = line.replace(/^[•\-*]\s*/, "").trim();
      assignUrls(current, clean);
      if (isPureUrlLine) continue;
      const techs = extractInlineTech(clean);
      for (const t of techs) {
        if (!current.technologies.includes(t)) current.technologies.push(t);
      }
      if (isTechLine) continue;
      if (!isBullet && !current.description) {
        current.description = clean;
      } else if (!current.description) {
        current.description = clean;
      } else {
        current.highlights.push(clean);
      }
    }
  }

  if (current) projects.push(current);
  return projects;
}

function parseCertifications(lines: string[]): PortfolioData["certifications"] {
  return lines
    .map((raw) => raw.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 15)
    .map((clean) => {
      const urlMatch = clean.match(/https?:\/\/[^\s,;|)>]+/i);
      const yearMatch = clean.match(
        /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\s*\d{4})\b/i
      );
      const withoutUrl = clean.replace(/https?:\/\/[^\s,;|)>]+/gi, "").trim();
      const parts = withoutUrl
        .split(/\s*(?:\||—|–|-|by)\s*/i)
        .map((p) => p.trim())
        .filter(Boolean);

      return {
        id: crypto.randomUUID(),
        name: (parts[0] || withoutUrl).slice(0, 140),
        issuer: (parts[1] && !/^\d{4}$/.test(parts[1]) ? parts[1] : "").slice(0, 100),
        date: yearMatch?.[1]?.trim() || "",
        credentialUrl: urlMatch?.[0] || "",
      };
    });
}

function parseAchievements(lines: string[]): PortfolioData["achievements"] {
  return lines
    .map((raw) => raw.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 15)
    .map((clean) => {
      const yearMatch = clean.match(
        /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)?\s*\d{4})\b/i
      );
      const parts = clean
        .split(/\s*(?:\||—|–)\s*/)
        .map((p) => p.trim())
        .filter(Boolean);

      return {
        id: crypto.randomUUID(),
        title: (parts[0] || clean).slice(0, 140),
        issuer: (parts[1] && !/^\d{4}$/.test(parts[1]) ? parts[1] : "").slice(0, 100),
        date: yearMatch?.[1]?.trim() || "",
        description: parts[2] || "",
      };
    });
}

function parseAvailabilitySection(rawLines: string[]): PortfolioData["availability"] {
  const slots: { days: string; startTime: string; endTime: string }[] = [];
  let maxHoursPerWeek = "";
  const notes: string[] = [];

  const timeRangeRe =
    /(\d{1,2}(?::\d{2})?\s*(?:am|pm))\s*(?:-|–|—|to)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm))/i;
  const hoursRe =
    /(?:max(?:imum)?\s+)?(\d{1,2})\s*(?:hours?|hrs?)\s*(?:per|a|\/)\s*week/i;

  for (const raw of rawLines) {
    const clean = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) continue;

    const hm = clean.match(hoursRe);
    if (hm) {
      maxHoursPerWeek = `${hm[1]} hours per week`;
      // If the line ONLY states max hours, continue; otherwise also check for time slots
      if (!timeRangeRe.test(clean)) continue;
    }

    const tm = clean.match(timeRangeRe);
    if (tm) {
      const daysPart = clean
        .slice(0, tm.index)
        .replace(/[:\-–—,\s]+$/, "")
        .trim();
      slots.push({
        days: daysPart || "Available",
        startTime: tm[1].toUpperCase().replace(/\s+/g, " ").trim(),
        endTime: tm[2].toUpperCase().replace(/\s+/g, " ").trim(),
      });
    } else {
      notes.push(clean);
    }
  }

  return {
    days: slots.map((s) => s.days).filter(Boolean).join("; "),
    startTime: slots[0]?.startTime || "",
    endTime: slots[0]?.endTime || "",
    maxHoursPerWeek,
    slots,
    notes: notes.join(" ").trim(),
  };
}

function parseLeadershipSection(rawLines: string[]): LeadershipItem[] {
  const items: LeadershipItem[] = [];
  let current: LeadershipItem | null = null;

  for (const raw of rawLines) {
    const isBullet = /^[•\-*]/.test(raw);
    const clean = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) continue;

    const dm = clean.match(DATE_RANGE_RE);
    const strippedDate = clean.replace(DATE_RANGE_RE, "").replace(/[,|•\-–—]+\s*$/, "").trim();
    const parts = strippedDate
      .split(/\s*(?:\||—|–| - )\s*/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2 || !current || isBullet) {
      if (current && !isBullet && parts.length === 1 && clean.length > 60) {
        current.description = current.description
          ? `${current.description} ${clean}`
          : clean;
        continue;
      }

      if (current) items.push(current);

      let position = parts[0] || strippedDate;
      let organization = parts[1] || "";

      if (organization && COMPANY_INDICATOR_RE.test(position) && !COMPANY_INDICATOR_RE.test(organization)) {
        [position, organization] = [organization, position];
      }

      current = {
        id: crypto.randomUUID(),
        position: position.slice(0, 140),
        organization: organization.slice(0, 140),
        startDate: normalizeResumeDate(dm?.[1] || ""),
        endDate: normalizeResumeDate(dm?.[2] || ""),
        current: /present|current|ongoing|now/i.test(dm?.[2] || ""),
        description: "",
      };
    } else if (current) {
      current.description = current.description
        ? `${current.description} ${clean}`
        : clean;
    }
  }

  if (current) items.push(current);
  return items;
}

function parseVolunteerSection(rawLines: string[]): VolunteerItem[] {
  // Reuse experience header/bullet logic cleanly and map to VolunteerItem
  const expItems = parseExperienceSection(rawLines);
  return expItems.map((e) => ({
    id: e.id,
    organization: e.company,
    role: e.role,
    startDate: e.startDate,
    endDate: e.endDate,
    current: e.current,
    responsibilities: e.highlights.length > 0 ? e.highlights : e.responsibilities,
    description: e.description,
  }));
}

function parseInterestsSection(rawLines: string[]): InterestItem[] {
  const items: InterestItem[] = [];
  const seen = new Set<string>();

  for (const raw of rawLines) {
    const clean = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) continue;

    // Handle "Soccer – play on weekends" vs comma list "Soccer, Football, Cricket"
    const dashParts = clean.match(/^([^–—\-:]{2,40}?)\s*[–—\-:]\s+(.+)$/);
    if (dashParts && !clean.includes(",")) {
      const name = dashParts[1].trim();
      const description = dashParts[2].trim();
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ id: crypto.randomUUID(), name, description });
      }
      continue;
    }

    const tokens = clean.split(/[,|•·]+/);
    for (const tok of tokens) {
      const name = tok.replace(/[.;]+$/, "").trim();
      if (!name || name.length < 2 || name.length > 60) continue;
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ id: crypto.randomUUID(), name, description: "" });
      }
    }
  }

  return items.slice(0, 20);
}

function parseLanguagesSection(rawLines: string[]): LanguageItem[] {
  const items: LanguageItem[] = [];
  const seen = new Set<string>();

  for (const raw of rawLines) {
    const clean = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) continue;
    for (const tok of clean.split(/[,|•]+/)) {
      const t = tok.trim();
      if (!t) continue;
      const m = t.match(/^([A-Za-z\s]{2,30}?)\s*(?:\(([^)]+)\)|[–—\-:]\s*(.+))$/);
      const name = (m ? m[1] : t).trim();
      const proficiency = (m ? m[2] || m[3] || "" : "").trim();
      if (!name || name.length > 35) continue;
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ id: crypto.randomUUID(), name, proficiency });
      }
    }
  }
  return items.slice(0, 12);
}

function parseRefereesSection(rawLines: string[]): RefereeItem[] {
  const referees: RefereeItem[] = [];
  if (rawLines.length === 0) return referees;

  let block: string[] = [];

  const flushReferee = (lines: string[]) => {
    if (lines.length === 0) return;
    const cleanedLines = lines.map((l) => l.replace(/^[•\-*]\s*/, "").trim()).filter(Boolean);
    if (cleanedLines.length === 0) return;

    if (
      cleanedLines.length === 1 &&
      /^(?:available\s+(?:on|upon)\s+request|references\s+available)/i.test(cleanedLines[0])
    ) {
      return;
    }

    let fullName = "";
    let designation = "";
    let organization = "";
    let phone = "";
    let email = "";
    let availability = "";

    for (const line of cleanedLines) {
      const em = line.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (em) {
        email = em[0];
        const rem = line.replace(em[0], "").replace(/^(?:email|e-mail)\s*[:\-]?\s*/i, "").trim();
        if (!rem) continue;
      }

      const pm = line.match(/(?:ph(?:one)?|mob(?:ile)?|tel)?\s*[:\-]?\s*(\+?\d[\d\s\-()]{7,}\d)/i);
      if (pm && pm[1].replace(/\D/g, "").length >= 8) {
        phone = pm[1].trim();
        const rem = line
          .replace(pm[0], "")
          .replace(/[,|•\-–—]+\s*$/, "")
          .trim();
        if (!rem) continue;
      }

      if (/available|contact|after\s+\d|pm|am/i.test(line) && !fullName.includes(line)) {
        if (/available|after\s+\d|weekdays|weekends/i.test(line)) {
          availability = availability ? `${availability} ${line}` : line;
          continue;
        }
      }

      if (!fullName) {
        const parts = line.split(/\s*(?:\||—|–| - |,)\s*/).map((p) => p.trim()).filter(Boolean);
        fullName = parts[0] || line;
        if (parts[1] && !designation) designation = parts[1];
        if (parts[2] && !organization) organization = parts[2];
      } else if (!designation && !COMPANY_INDICATOR_RE.test(line)) {
        const parts = line.split(/\s*(?:\||—|–| - |,)\s*/).map((p) => p.trim()).filter(Boolean);
        designation = parts[0] || line;
        if (parts[1] && !organization) organization = parts[1];
      } else if (!organization) {
        organization = line;
      } else if (!availability) {
        availability = line;
      }
    }

    if (fullName) {
      referees.push({
        id: crypto.randomUUID(),
        fullName: fullName.slice(0, 100),
        designation: designation.slice(0, 120),
        organization: organization.slice(0, 120),
        phone,
        email,
        availability,
      });
    }
  };

  for (const raw of rawLines) {
    const clean = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) {
      flushReferee(block);
      block = [];
      continue;
    }

    const isEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(clean);
    const isPhone = /(?:ph(?:one)?|mob(?:ile)?|tel)?\s*[:\-]?\s*(\+?\d[\d\s\-()]{7,}\d)/i.test(clean);
    const looksLikeNewPersonName =
      block.length > 0 &&
      !isEmail &&
      !isPhone &&
      /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}(?:\s*[|\-–—,].*)?$/.test(clean) &&
      !COMPANY_INDICATOR_RE.test(clean) &&
      !/\b(coach|manager|supervisor|teacher|director|available|after)\b/i.test(
        clean.split(/\s*[|\-–—,]\s*/)[0] || ""
      );

    if (looksLikeNewPersonName) {
      flushReferee(block);
      block = [raw];
    } else {
      block.push(raw);
    }
  }
  flushReferee(block);
  return referees;
}

function parseAddressFields(text: string): {
  address: string;
  city: string;
  state: string;
  country: string;
  location: string;
} {
  let address = "";
  let city = "";
  let state = "";
  let country = "";
  let location = "";

  const addrLabelMatch = text.match(/^(?:address|location)\s*[:\-]\s*(.+)$/im);
  if (addrLabelMatch) {
    address = addrLabelMatch[1].trim();
  } else {
    const streetMatch = text.match(STREET_ADDRESS_RE);
    if (streetMatch) {
      address = streetMatch[1].trim();
    }
  }

  const auUsMatch = text.match(SUBURB_STATE_POSTCODE_RE);
  if (auUsMatch) {
    city = auUsMatch[1].replace(/^.*,\s*/, "").trim();
    state = auUsMatch[2].trim();
    if (/^(VIC|NSW|QLD|WA|SA|TAS|ACT|NT)$/i.test(state)) {
      country = "Australia";
    }
    location = [city, state].filter(Boolean).join(", ");
  } else {
    const locMatch = text.match(LOCATION_RE);
    if (locMatch) {
      location = (locMatch[1] || locMatch[2] || "").trim();
      const parts = location.split(",").map((p) => p.trim());
      if (parts.length >= 2) {
        city = parts[0];
        if (/^(India|USA|UK|Canada|Germany|Australia|Singapore|New Zealand)$/i.test(parts[1])) {
          country = parts[1];
        } else {
          state = parts[1];
        }
      }
    }
  }

  return { address, city, state, country, location };
}

function extractPhoneClean(rawText: string): string {
  const lines = rawText.split(/\r?\n/);
  for (const line of lines.slice(0, 18)) {
    const m = line.match(
      /(?:(?:mob(?:ile)?|ph(?:one)?|tel(?:ephone)?)\s*[:\-]?\s*)?(\+?\d[\d\s\-()]{7,}\d)/i
    );
    if (m && m[1]) {
      const candidate = m[1].trim();
      // Reject year ranges like "2016 - 2017" or "2020-2023"
      if (/^\d{4}\s*[-–—]\s*\d{4}$/.test(candidate)) continue;
      const digits = candidate.replace(/\D/g, "");
      if (digits.length >= 8 && digits.length <= 15) {
        return candidate;
      }
    }
  }
  return "";
}

function synthesizeFactualSummary(data: {
  title: string;
  location: string;
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
}): string {
  const parts: string[] = [];
  if (data.title) {
    parts.push(`${data.title}${data.location ? ` based in ${data.location}` : ""}.`);
  }
  if (data.experience.length > 0) {
    const recent = data.experience[0];
    const roleDesc = [recent.role, recent.company].filter(Boolean).join(" at ");
    if (roleDesc) {
      parts.push(`Experienced as ${roleDesc}.`);
    }
  } else if (data.education.length > 0) {
    const edu = data.education[0];
    const eduDesc = [edu.degree, edu.institution].filter(Boolean).join(" from ");
    if (eduDesc) parts.push(`Background in ${eduDesc}.`);
  }
  if (data.skills.length > 0) {
    parts.push(
      `Core skills include ${data.skills
        .slice(0, 6)
        .map((s) => s.name)
        .join(", ")}.`
    );
  }
  return parts.join(" ").trim();
}

export function recommendTemplateForPortfolio(data: PortfolioData): string {
  const titleLower = data.personal.title.toLowerCase();
  const skillCats = data.skills.map((s) => s.category);
  const techCount = skillCats.filter((c) =>
    [
      "Technical Skills",
      "Tools & Technologies",
      "Frontend",
      "Backend",
      "Languages",
      "Database",
      "Cloud & DevOps",
      "AI & Data",
    ].includes(c)
  ).length;
  const designCount =
    skillCats.filter((c) => c === "Design").length +
    data.skills.filter((s) => /figma|photoshop|illustrator|ui\/ux|wirefram/i.test(s.name)).length;

  if (designCount >= 2 || /(designer|ui\/ux|creative|illustrator|photographer)/i.test(titleLower)) {
    return "creative-designer";
  }
  if (
    (data.experience.length === 0 &&
      (data.education.length > 0 || /(student|fresher|graduate|intern|year\s+\d+)/i.test(titleLower))) ||
    data.education.some((e) => e.current)
  ) {
    return "student-fresher";
  }
  if (/(director|vp|chief|head of|executive|principal|manager)/i.test(titleLower)) {
    return "executive";
  }
  if (
    techCount >= 3 ||
    /(developer|engineer|programmer|devops|software|full-stack|frontend|backend|data)/i.test(
      titleLower
    )
  ) {
    return "developer-dark";
  }
  return "minimal-professional";
}

export function alignResumeToTemplate(
  data: PortfolioData,
  requestedTemplateId?: string
): {
  templateId: string;
  recommendedTemplateId: string;
  settings: PortfolioSettings;
} {
  const recommendedTemplateId = recommendTemplateForPortfolio(data);
  const effectiveId =
    requestedTemplateId && requestedTemplateId !== "auto"
      ? requestedTemplateId
      : recommendedTemplateId;

  const tpl =
    TEMPLATES_CATALOG.find((t) => t.id === effectiveId) || TEMPLATES_CATALOG[0];

  const hasContent: Record<SectionKey, boolean> = {
    summary: Boolean(data.summary.trim()),
    skills: data.skills.length > 0,
    experience: data.experience.length > 0,
    projects: data.projects.length > 0,
    education: data.education.length > 0,
    certifications: data.certifications.length > 0,
    achievements: data.achievements.length > 0,
    contact: true,
  };

  const hiddenSections = tpl.defaultConfig.sectionOrder.filter(
    (sec) => !hasContent[sec]
  );

  const settings = PortfolioSettingsSchema.parse({
    ...tpl.defaultConfig,
    hiddenSections,
  });

  return {
    templateId: tpl.id,
    recommendedTemplateId,
    settings,
  };
}

/**
 * Computes separate extraction confidence ratings and validation checks
 * (distinct from ATS readability score).
 */
export function validateAndScoreExtraction(
  data: PortfolioData,
  options?: { hadRawSummary?: boolean }
): {
  confidence: Record<string, ConfidenceLevel>;
  validation: ExtractionValidation;
  uncertainFields: string[];
} {
  const confidence: Record<string, ConfidenceLevel> = {};
  const warnings: string[] = [];
  const invalidFields: string[] = [];
  const uncertainSet = new Set<string>(data.uncertainFields || []);

  // Name validation
  if (data.personal.name && /^[A-Za-z.'\-\s]{3,60}$/.test(data.personal.name) && data.personal.name.trim().split(/\s+/).length >= 2) {
    confidence["personal.name"] = "high";
  } else if (data.personal.name) {
    confidence["personal.name"] = "medium";
    uncertainSet.add("personal.name");
    warnings.push("Candidate full name may be incomplete or unusual.");
  } else {
    confidence["personal.name"] = "low";
    uncertainSet.add("personal.name");
    invalidFields.push("personal.name");
    warnings.push("Candidate name could not be detected.");
  }

  // Title validation
  if (data.personal.title && ROLE_LEXICON_RE.test(data.personal.title)) {
    confidence["personal.title"] = "high";
  } else if (data.personal.title) {
    confidence["personal.title"] = "medium";
  } else {
    confidence["personal.title"] = "low";
    uncertainSet.add("personal.title");
  }

  // Email validation
  const emailValid =
    Boolean(data.personal.email) &&
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(data.personal.email);
  if (emailValid) {
    confidence["personal.email"] = "high";
  } else if (data.personal.email) {
    confidence["personal.email"] = "low";
    invalidFields.push("personal.email");
    uncertainSet.add("personal.email");
    warnings.push("Extracted email format appears invalid.");
  } else {
    confidence["personal.email"] = "low";
    uncertainSet.add("personal.email");
  }

  // Phone validation
  const phoneDigits = data.personal.phone.replace(/\D/g, "");
  if (phoneDigits.length >= 8 && phoneDigits.length <= 15) {
    confidence["personal.phone"] = "high";
  } else if (data.personal.phone) {
    confidence["personal.phone"] = "medium";
    invalidFields.push("personal.phone");
    warnings.push("Phone number length looks unusual.");
  } else {
    confidence["personal.phone"] = "low";
  }

  // Summary
  if (options?.hadRawSummary && data.summary.length >= 25) {
    confidence.summary = "high";
  } else if (data.summary) {
    confidence.summary = "medium";
    if (!options?.hadRawSummary) uncertainSet.add("summary");
  } else {
    confidence.summary = "low";
    uncertainSet.add("summary");
  }

  // Skills validation
  const validCatSet = new Set<string>(ALLOWED_SKILL_CATEGORIES);
  const invalidSkillCat = data.skills.some((s) => !validCatSet.has(s.category));
  if (invalidSkillCat) {
    invalidFields.push("skills");
    warnings.push("One or more skills have non-standard categories.");
  }
  if (data.skills.length >= 3) {
    confidence.skills = "high";
  } else if (data.skills.length > 0) {
    confidence.skills = "medium";
  } else {
    confidence.skills = "low";
    uncertainSet.add("skills");
  }

  // Experience validation (check empty/incomplete/duplicate entries)
  if (data.experience.length === 0) {
    confidence.experience = "low";
  } else {
    const incompleteExp = data.experience.some((e) => !e.company || !e.role || !e.startDate);
    const seenExp = new Set<string>();
    let hasDuplicate = false;
    for (const e of data.experience) {
      const k = `${e.company.toLowerCase()}|${e.role.toLowerCase()}|${e.startDate}`;
      if (seenExp.has(k)) hasDuplicate = true;
      seenExp.add(k);
    }
    if (hasDuplicate) {
      warnings.push("Duplicate work experience entries detected.");
    }
    if (incompleteExp) {
      confidence.experience = "medium";
      uncertainSet.add("experience");
      warnings.push("Some work experience entries are missing company, role, or dates.");
    } else {
      confidence.experience = "high";
    }
  }

  // Education validation
  if (data.education.length === 0) {
    confidence.education = "low";
  } else if (data.education.some((e) => !e.institution || !e.degree)) {
    confidence.education = "medium";
    uncertainSet.add("education");
  } else {
    confidence.education = "high";
  }

  // Validation score calculation (strictly independent of ATS score)
  const levelPoints: Record<ConfidenceLevel, number> = {
    high: 1,
    medium: 0.6,
    low: 0.15,
  };
  const trackedKeys = [
    "personal.name",
    "personal.email",
    "personal.phone",
    "summary",
    "skills",
    "experience",
    "education",
  ];
  const rawScore =
    (trackedKeys.reduce(
      (sum, k) => sum + levelPoints[confidence[k] || "low"],
      0
    ) /
      trackedKeys.length) *
    100;
  const penalty = Math.min(25, invalidFields.length * 8);
  const score = Math.max(0, Math.min(100, Math.round(rawScore - penalty)));

  return {
    confidence,
    validation: {
      score,
      warnings,
      invalidFields,
    },
    uncertainFields: Array.from(uncertainSet),
  };
}

/**
 * Local NLP Resume Parser (zero external AI calls):
 * 1. Cleans instructional template tips while keeping rawText intact for reference.
 * 2. Classifies text into 16 resume sections with inline heading + OCR fuzzy tolerance.
 * 3. Extracts structured Personal, Summary, Availability, Skills, Experience, Education,
 *    Projects, Certifications, Achievements, Leadership, Volunteer, Interests, Languages,
 *    Referees, and Social Links with confidence & validation scoring.
 */
export function parseResumeWithNlp(rawText: string): {
  data: PortfolioData;
  cleanedText: string;
  uncertainFields: string[];
  sourceReferences: Record<string, string>;
  recommendedTemplateId: string;
} {
  const cleanedText = cleanInstructionalContent(rawText);
  const lines = cleanedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Tokenization & entity extraction using wink-nlp + Regex
  const wink = getWinkEngine();
  const winkDoc = wink.readDoc(cleanedText.slice(0, 30000));
  const winkIts = wink.its;
  const winkEntities = winkDoc.entities().out(winkIts.detail);
  const winkEmails: string[] = [];
  const winkUrls: string[] = [];
  for (const entity of winkEntities) {
    if (typeof entity === "string") continue;
    if (entity.type === "EMAIL" && !winkEmails.includes(entity.value)) {
      winkEmails.push(entity.value);
    }
    if (entity.type === "URL" && !winkUrls.includes(entity.value)) {
      winkUrls.push(entity.value);
    }
  }

  const emailMatch = cleanedText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phone = extractPhoneClean(cleanedText);
  const { socialLinks, linkedinUrl, githubUrl, portfolioUrl } =
    extractSocialLinksFromText([cleanedText, ...winkUrls].join("\n"));

  const buckets: Record<BucketKey, string[]> = {
    header: [],
    summary: [],
    availability: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    achievements: [],
    leadership: [],
    volunteer: [],
    interests: [],
    languages: [],
    referees: [],
    links: [],
  };

  let currentBucket: BucketKey = "header";
  for (const line of lines) {
    const inlineHeading = matchInlineHeading(line, currentBucket);
    if (inlineHeading) {
      currentBucket = inlineHeading.bucket;
      buckets[currentBucket].push(inlineHeading.remainder);
      continue;
    }

    const heading = classifySectionHeading(line);
    if (heading) {
      currentBucket = heading;
    } else {
      buckets[currentBucket].push(line);
    }
  }

  // Handle resumes without standard section headings:
  // Recover date-ranged experience/education lines from header when those buckets are empty.
  if (
    buckets.experience.length === 0 &&
    buckets.education.length === 0 &&
    buckets.header.length >= 4
  ) {
    let activeTarget: "experience" | "education" | null = null;
    for (let idx = 1; idx < buckets.header.length; idx++) {
      const l = buckets.header[idx];
      if (INSTITUTION_RE.test(l) || DEGREE_RE.test(l)) {
        activeTarget = "education";
        buckets.education.push(l);
      } else if (DATE_RANGE_RE.test(l)) {
        activeTarget = "experience";
        buckets.experience.push(l);
      } else if (/^[•\-*]/.test(l) && activeTarget) {
        buckets[activeTarget].push(l);
      }
    }
  }

  // Extract header entities (name, title, address/location)
  const headerLines = buckets.header.slice(0, 10);
  const headerText = headerLines.join("\n");
  const headerNlp = nlp(headerText);
  const nerPeople = (headerNlp.people().out("array") as string[]).filter(
    (p) => p.split(/\s+/).length >= 2 && p.length <= 50 && !ROLE_LEXICON_RE.test(p)
  );
  const addrInfo = parseAddressFields(headerText);

  let candidateName = "";
  let candidateTitle = "";

  for (const line of headerLines) {
    const segments = line
      .split(/\s*[|•·]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      if (
        seg.includes("@") ||
        /https?:\/\/|linkedin\.com|github\.com/i.test(seg) ||
        /^(?:mob(?:ile)?|ph(?:one)?|tel|email|address)\s*[:\-]/i.test(seg) ||
        /^\+?\d[\d\s\-()]{6,}$/.test(seg) ||
        /^(resume|curriculum vitae|cv)$/i.test(seg) ||
        STREET_ADDRESS_RE.test(seg) ||
        SUBURB_STATE_POSTCODE_RE.test(seg) ||
        (addrInfo.address && seg.toLowerCase() === addrInfo.address.toLowerCase()) ||
        (addrInfo.location && seg.toLowerCase() === addrInfo.location.toLowerCase())
      ) {
        continue;
      }

      if (
        !candidateName &&
        seg.length >= 3 &&
        seg.length <= 50 &&
        !/\d{4}/.test(seg) &&
        !ROLE_LEXICON_RE.test(seg)
      ) {
        candidateName = toSmartTitleCase(seg);
        continue;
      }

      // Only accept a title segment if it explicitly looks like a professional designation
      if (
        candidateName &&
        !candidateTitle &&
        seg.length >= 3 &&
        seg.length <= 85 &&
        !/\d{4}/.test(seg) &&
        (ROLE_LEXICON_RE.test(seg) || /^(?:title|role|designation|position)\s*[:\-]/i.test(seg))
      ) {
        candidateTitle = seg.replace(/^(?:title|role|designation|position)\s*[:\-]\s*/i, "").trim();
      }
    }
  }

  if (!candidateName && nerPeople.length > 0) {
    candidateName = toSmartTitleCase(nerPeople[0]);
  }

  if (!candidateName) {
    const fallbackNameLine = headerLines.find(
      (l) =>
        l.length >= 3 &&
        l.length <= 50 &&
        !l.includes("@") &&
        !/https?:\/\//i.test(l) &&
        !/^(resume|curriculum vitae|cv)$/i.test(l) &&
        !STREET_ADDRESS_RE.test(l) &&
        !/\d{4}/.test(l)
    );
    if (fallbackNameLine) {
      candidateName = toSmartTitleCase(
        fallbackNameLine.split(/\s*[|•·]\s*/)[0].trim()
      );
    }
  }

  // Only check next line for title if it genuinely matches a professional title/designation
  // (never pick an address, street, phone, or random sentence!).
  const nameIdx = candidateName
    ? headerLines.findIndex((l) =>
        l.toLowerCase().includes(candidateName.toLowerCase())
      )
    : -1;
  if (!candidateTitle && nameIdx >= 0) {
    const nextHeader = headerLines[nameIdx + 1];
    if (
      nextHeader &&
      !nextHeader.includes("@") &&
      !/https?:\/\//i.test(nextHeader) &&
      !STREET_ADDRESS_RE.test(nextHeader) &&
      !SUBURB_STATE_POSTCODE_RE.test(nextHeader) &&
      !/^\+?\d[\d\s\-()]{6,}$/.test(nextHeader) &&
      nextHeader.length <= 85 &&
      ROLE_LEXICON_RE.test(nextHeader)
    ) {
      candidateTitle = nextHeader.split(/\s*[|•·]\s*/)[0].trim();
    }
  }

  const skills = extractSkillsWithNlp(buckets.skills, cleanedText);
  const experience = parseExperienceSection(buckets.experience);
  const education = parseEducationSection(buckets.education);
  const projects = parseProjectsSection(buckets.projects);
  const certifications = parseCertifications(buckets.certifications);
  const achievements = parseAchievements(buckets.achievements);
  const availability = parseAvailabilitySection(buckets.availability);
  const leadership = parseLeadershipSection(buckets.leadership);
  const volunteer = parseVolunteerSection(buckets.volunteer);
  const interests = parseInterestsSection(buckets.interests);
  const languages = parseLanguagesSection(buckets.languages);
  const referees = parseRefereesSection(buckets.referees);

  const rawSummary = buckets.summary
    .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const summary =
    rawSummary ||
    (buckets.header.length > 0 && (experience.length > 0 || skills.length >= 2)
      ? synthesizeFactualSummary({
          title: candidateTitle,
          location: addrInfo.location,
          skills,
          experience,
          education,
        })
      : "");

  const sourceReferences: Record<string, string> = {};
  if (buckets.summary.length) sourceReferences.summary = buckets.summary.join("\n");
  if (buckets.availability.length)
    sourceReferences.availability = buckets.availability.join("\n");
  if (buckets.skills.length) sourceReferences.skills = buckets.skills.join("\n");
  if (buckets.experience.length)
    sourceReferences.experience = buckets.experience.join("\n");
  if (buckets.education.length)
    sourceReferences.education = buckets.education.join("\n");
  if (buckets.projects.length)
    sourceReferences.projects = buckets.projects.join("\n");
  if (buckets.leadership.length)
    sourceReferences.leadership = buckets.leadership.join("\n");
  if (buckets.volunteer.length)
    sourceReferences.volunteer = buckets.volunteer.join("\n");
  if (buckets.interests.length)
    sourceReferences.interests = buckets.interests.join("\n");
  if (buckets.referees.length)
    sourceReferences.referees = buckets.referees.join("\n");

  const draftData = PortfolioDataSchema.parse({
    personal: {
      name: candidateName,
      title: candidateTitle,
      email: emailMatch?.[0] || winkEmails[0] || "",
      phone,
      location: addrInfo.location,
      address: addrInfo.address,
      city: addrInfo.city,
      state: addrInfo.state,
      country: addrInfo.country,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      profileImage: "",
      showEmailPublicly: false,
      showPhonePublicly: false,
    },
    summary,
    availability,
    skills,
    experience,
    education,
    projects,
    certifications,
    achievements,
    leadership,
    volunteer,
    interests,
    languages,
    referees,
    socialLinks,
    contact: {
      headline: "Let's connect",
      availability: availability.days
        ? [availability.days, availability.maxHoursPerWeek].filter(Boolean).join(" · ")
        : "",
      preferredMethod: "email",
    },
    sourceReferences,
  });

  const { confidence, validation, uncertainFields } = validateAndScoreExtraction(
    draftData,
    { hadRawSummary: Boolean(rawSummary) }
  );

  const data: PortfolioData = {
    ...draftData,
    uncertainFields,
    extractionConfidence: confidence,
    extractionValidation: validation,
  };

  const recommendedTemplateId = recommendTemplateForPortfolio(data);

  return {
    data,
    cleanedText,
    uncertainFields,
    sourceReferences,
    recommendedTemplateId,
  };
}
