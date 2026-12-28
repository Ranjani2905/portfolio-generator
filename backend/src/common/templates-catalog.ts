import { PortfolioDataSchema, type PortfolioData, type PortfolioSettings } from "./portfolio-schema";

export interface TemplateDefinition {
  id: string;
  name: string;
  slug: string;
  description: string;
  designDir: string;
  categories: string[];
  previewAccent: string;
  isDark: boolean;
  defaultConfig: PortfolioSettings;
}

export const TEMPLATES_CATALOG: TemplateDefinition[] = [
  {
    id: "minimal-professional",
    name: "Minimal Professional",
    slug: "minimal-professional",
    description:
      "Clean typography, crisp white canvas, and structured whitespace tailored for corporate roles.",
    designDir: "Clean typography, white background, simple layout",
    categories: ["Corporate", "Consulting", "Business", "All"],
    previewAccent: "#1e293b",
    isDark: false,
    defaultConfig: {
      accentColor: "#1e293b",
      fontFamily: "sans",
      backgroundStyle: "clean",
      sectionOrder: [
        "summary",
        "experience",
        "skills",
        "projects",
        "education",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "developer-dark",
    name: "Developer Dark",
    slug: "developer-dark",
    description:
      "Dark IDE-inspired aesthetic with monospace code accents, stack pills, and GitHub project cards.",
    designDir: "Dark theme, technical sections, GitHub and project links",
    categories: ["Developer", "Engineering", "Tech", "All"],
    previewAccent: "#22d3ee",
    isDark: true,
    defaultConfig: {
      accentColor: "#22d3ee",
      fontFamily: "mono",
      backgroundStyle: "dark",
      sectionOrder: [
        "summary",
        "skills",
        "projects",
        "experience",
        "education",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "creative-designer",
    name: "Creative Designer",
    slug: "creative-designer",
    description:
      "Expressive display typography, vibrant visual project galleries, and bold asymmetric framing.",
    designDir: "Large visuals, creative typography, project galleries",
    categories: ["Design", "Creative", "UI/UX", "All"],
    previewAccent: "#e11d48",
    isDark: false,
    defaultConfig: {
      accentColor: "#e11d48",
      fontFamily: "serif",
      backgroundStyle: "subtle",
      sectionOrder: [
        "summary",
        "projects",
        "experience",
        "skills",
        "achievements",
        "education",
        "certifications",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "executive",
    name: "Executive Portfolio",
    slug: "executive",
    description:
      "Refined editorial serif hierarchy, leadership brief, and boardroom-ready experience blocks.",
    designDir: "Elegant layout, refined typography, structured experience",
    categories: ["Management", "Consulting", "Executive", "All"],
    previewAccent: "#92400e",
    isDark: false,
    defaultConfig: {
      accentColor: "#92400e",
      fontFamily: "serif",
      backgroundStyle: "clean",
      sectionOrder: [
        "summary",
        "experience",
        "achievements",
        "education",
        "certifications",
        "skills",
        "projects",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "student-fresher",
    name: "Student / Fresher",
    slug: "student-fresher",
    description:
      "Education-first structure highlighting academic projects, internships, and verified certifications.",
    designDir: "Education, internships, academic projects, achievements",
    categories: ["Student", "Graduate", "Fresher", "All"],
    previewAccent: "#0d9488",
    isDark: false,
    defaultConfig: {
      accentColor: "#0d9488",
      fontFamily: "sans",
      backgroundStyle: "subtle",
      sectionOrder: [
        "summary",
        "education",
        "projects",
        "skills",
        "experience",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "modern-gradient",
    name: "Modern Gradient",
    slug: "modern-gradient",
    description:
      "Soft mesh gradients, rounded bento cards, and contemporary SaaS-inspired visual rhythm.",
    designDir: "Gradients, rounded cards, modern components",
    categories: ["Product", "Tech", "Startup", "All"],
    previewAccent: "#6366f1",
    isDark: false,
    defaultConfig: {
      accentColor: "#6366f1",
      fontFamily: "sans",
      backgroundStyle: "gradient",
      sectionOrder: [
        "summary",
        "skills",
        "experience",
        "projects",
        "education",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "visual-showcase",
    name: "Visual Showcase",
    slug: "visual-showcase",
    description:
      "Gallery-driven layout with bold visual cards designed for photographers, artists, and creators.",
    designDir: "Image-focused layout and galleries",
    categories: ["Creative", "Photography", "Design", "All"],
    previewAccent: "#ea580c",
    isDark: true,
    defaultConfig: {
      accentColor: "#ea580c",
      fontFamily: "sans",
      backgroundStyle: "dark",
      sectionOrder: [
        "projects",
        "summary",
        "achievements",
        "experience",
        "skills",
        "education",
        "certifications",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "timeline",
    name: "Timeline Portfolio",
    slug: "timeline",
    description:
      "Chronological career and education timeline spine highlighting steady professional progression.",
    designDir: "Career and education timeline",
    categories: ["Corporate", "Engineering", "Management", "All"],
    previewAccent: "#2563eb",
    isDark: false,
    defaultConfig: {
      accentColor: "#2563eb",
      fontFamily: "sans",
      backgroundStyle: "clean",
      sectionOrder: [
        "summary",
        "experience",
        "education",
        "projects",
        "skills",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "glassmorphism",
    name: "Glassmorphism",
    slug: "glassmorphism",
    description:
      "Translucent frosted-glass surfaces floating over a rich layered gradient backdrop.",
    designDir: "Translucent cards and layered backgrounds",
    categories: ["Design", "Modern", "Tech", "All"],
    previewAccent: "#a855f7",
    isDark: true,
    defaultConfig: {
      accentColor: "#a855f7",
      fontFamily: "sans",
      backgroundStyle: "gradient",
      sectionOrder: [
        "summary",
        "skills",
        "projects",
        "experience",
        "education",
        "certifications",
        "achievements",
        "contact",
      ],
      hiddenSections: [],
    },
  },
  {
    id: "editorial-style",
    name: "Editorial Style",
    slug: "editorial-style",
    description:
      "Magazine masthead typography, asymmetric two-column layout, and high-contrast pull quotes.",
    designDir: "Bold typography and asymmetric layouts",
    categories: ["Creative", "Executive", "Writing", "All"],
    previewAccent: "#dc2626",
    isDark: false,
    defaultConfig: {
      accentColor: "#dc2626",
      fontFamily: "serif",
      backgroundStyle: "clean",
      sectionOrder: [
        "summary",
        "experience",
        "projects",
        "skills",
        "achievements",
        "education",
        "certifications",
        "contact",
      ],
      hiddenSections: [],
    },
  },
];

export const SAMPLE_PORTFOLIO_DATA: PortfolioData = PortfolioDataSchema.parse({
  schemaVersion: "1.0",
  personal: {
    name: "Aarav Mehta",
    title: "Senior Full-Stack Engineer & Product Architect",
    email: "aarav.mehta@example.com",
    phone: "+1 (555) 234-8910",
    location: "San Francisco, CA",
    profileImage: "",
    showEmailPublicly: true,
    showPhonePublicly: false,
  },
  summary:
    "Full-Stack Engineer with 6+ years of experience designing resilient web platforms, design systems, and AI-assisted developer workflows. Focused on clean architecture, accessible interfaces, and measurable product velocity.",
  skills: [
    { id: "sk-1", name: "TypeScript", category: "Languages" },
    { id: "sk-2", name: "React & Next.js", category: "Frontend" },
    { id: "sk-3", name: "Node.js", category: "Backend" },
    { id: "sk-4", name: "PostgreSQL & Prisma", category: "Database" },
    { id: "sk-5", name: "Tailwind CSS", category: "Frontend" },
    { id: "sk-6", name: "Docker & AWS", category: "Cloud & DevOps" },
    { id: "sk-7", name: "System Design", category: "Architecture" },
    { id: "sk-8", name: "Technical Mentorship", category: "Soft Skills" },
  ],
  experience: [
    {
      id: "exp-1",
      company: "Northstar Cloud Labs",
      role: "Senior Software Engineer",
      location: "San Francisco, CA",
      startDate: "2023",
      endDate: "Present",
      current: true,
      description:
        "Lead frontend and API architecture for customer analytics dashboards serving 120k+ monthly active users.",
      highlights: [
        "Reduced p95 dashboard load latency by 42% through server components and query caching.",
        "Mentored 5 engineers and established shared Zod + TypeScript API contracts.",
      ],
    },
    {
      id: "exp-2",
      company: "Pixelcraft Systems",
      role: "Full-Stack Developer",
      location: "Austin, TX",
      startDate: "2020",
      endDate: "2023",
      current: false,
      description:
        "Built collaborative workflow tools and document ingestion pipelines in React, Node.js, and PostgreSQL.",
      highlights: [
        "Delivered automated PDF invoice extraction pipeline processing 15,000+ documents weekly.",
        "Built reusable accessible component library adopted across 4 product squads.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of Texas at Austin",
      degree: "B.S. in Computer Science",
      field: "Distributed Systems & HCI",
      startDate: "2016",
      endDate: "2020",
      grade: "3.85 GPA",
      description: "Undergraduate research assistant in Human-Computer Interaction Lab.",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "TraceFlow Observability",
      description:
        "Open-source distributed request visualizer with real-time flamegraphs and latency anomaly alerts.",
      technologies: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
      liveUrl: "https://example.com/traceflow",
      repoUrl: "https://github.com/example/traceflow",
      imageUrl: "",
      highlights: ["1.8k+ GitHub stars", "Sub-100ms trace filtering"],
    },
    {
      id: "proj-2",
      name: "DocuParse Studio",
      description:
        "Schema-validated document parser turning unstructured PDFs and scanned forms into structured JSON.",
      technologies: ["React", "Node.js", "OCR", "Zod"],
      liveUrl: "https://example.com/docuparse",
      repoUrl: "https://github.com/example/docuparse",
      imageUrl: "",
      highlights: ["98% schema compliance", "Side-by-side human verification UI"],
    },
    {
      id: "proj-3",
      name: "DesignTokens CLI",
      description:
        "Zero-config CLI syncing Figma color and typography tokens directly into Tailwind themes.",
      technologies: ["TypeScript", "Node.js", "CSS Variables"],
      liveUrl: "",
      repoUrl: "https://github.com/example/designtokens",
      imageUrl: "",
      highlights: ["Adopted by 30+ engineering teams"],
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "2024",
      credentialUrl: "https://aws.amazon.com/certification",
    },
  ],
  achievements: [
    {
      id: "ach-1",
      title: "Winner – FinTech Developer Hackathon",
      issuer: "SF Tech Week",
      date: "2023",
      description: "Built an accessible expense categorization engine in 36 hours.",
    },
  ],
  socialLinks: [
    { id: "soc-1", platform: "GitHub", url: "https://github.com/aaravmehta", label: "GitHub" },
    { id: "soc-2", platform: "LinkedIn", url: "https://linkedin.com/in/aaravmehta", label: "LinkedIn" },
    { id: "soc-3", platform: "Website", url: "https://aaravmehta.dev", label: "Personal Site" },
  ],
  contact: {
    headline: "Open to senior engineering & advisory opportunities",
    availability: "Available for select product architecture consulting",
    preferredMethod: "email",
  },
  uncertainFields: [],
  sourceReferences: {},
});
