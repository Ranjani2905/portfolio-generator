# Portfolia AI

**Your Resume. Your Story. Your Portfolio.**

Portfolia AI is a full-stack resume-to-portfolio generator built with **Next.js 15**, **NestJS**, and **MongoDB**. It turns uploaded resumes (digital PDFs, DOCX Word documents, or scanned PNG/JPG images) or guided inputs into customizable, shareable online portfolios without writing code.

---

## Features

- **Multi-Format Resume Extraction & OCR**: Extracts text from digital PDFs (`pdfjs-dist` with multi-column reading order reconstruction), DOCX files (`mammoth`), and scanned PDFs/images (`tesseract.js` OCR).
- **Instructional Tip Filtering & Fact-Safe Structuring**: Cleans sample/template guidance text (`(Tip: ...)`) before parsing with local NLP (`compromise`, `wink-nlp`, `date-fns`) or optional OpenAI structured JSON extraction (`USE_AI_EXTRACTION="true"`), backed by Zod schema validation (`PortfolioDataSchema`) and per-field confidence/validation checks.
- **16-Section Support**: Extracts Personal Info, Summary, Availability, Skills (categorized into Technical Skills, Tools & Technologies, Soft Skills, Domain Skills, and Languages), Work Experience, Education (including subjects & current study status), Projects, Certifications, Achievements, Leadership Roles, Volunteer Experience, Interests, Languages, Referees, and Social Links.
- **Side-by-Side Review & AI Writing Polish**: Review uncertain fields, run completeness and ATS compatibility checks, tailor section ordering for target roles, compare revised resumes via diff proposals, and polish writing with human-in-the-loop approval.
- **10 Distinct Templates & Live Design Editor**: Switch anytime across *Minimal Professional*, *Developer Dark*, *Creative Designer*, *Executive Portfolio*, *Student / Fresher*, *Modern Gradient*, *Visual Showcase*, *Timeline Portfolio*, *Glassmorphism*, and *Editorial Style*, with Undo/Redo, version history, and responsive Desktop/Tablet/Mobile previews.
- **Public Sharing & Analytics**: Publish to `/p/<slug>`, generate a QR code, export/print resume PDFs, track portfolio analytics, and enable an optional visitor Q&A chatbot grounded strictly in approved public data.

---

## Project Structure

```text
portfolia-ai/
├── frontend/                 # Next.js 15 (App Router, Tailwind CSS, Framer Motion)
│   ├── src/app/              # Landing, auth, create, upload, review, editor, analytics, /p/[slug]
│   ├── src/components/       # Navbar, Footer, Landing, Auth, 10 Templates, Public Chatbot
│   └── src/lib/              # API client, Zod PortfolioDataSchema, Templates Catalog
└── backend/                  # NestJS 10 + Mongoose (MongoDB) API
    ├── src/modules/          # Auth, Resumes, Portfolios, AI, Assets, Templates, Public
    ├── src/common/           # PDF/OCR extractor, NLP parser, AI service, storage, schemas
    └── src/schemas/          # Mongoose models (User, Resume, ResumeExtraction, Portfolio, etc.)
```

---

## Prerequisites

- **Node.js** 20+
- **MongoDB** (local or MongoDB Atlas connection URI)
- *(Optional)* **OpenAI API key** if enabling AI-powered extraction/rewriting (`USE_AI_EXTRACTION="true"`)

---

## Local Setup

### 1. Backend (`portfolia-ai/backend`)

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and configure your values:

```env
PORT=4000
NODE_ENV=development
MONGODB_URI="mongodb://localhost:27017/portfolia_ai"
JWT_SECRET="replace-with-a-strong-secret-min-32-chars"
FRONTEND_URL="http://localhost:3000"
BACKEND_PUBLIC_URL="http://localhost:4000"

# Optional OpenAI integration
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
USE_AI_EXTRACTION="false"
```

Start the backend server:

```bash
npm run start:dev
```

*(Optional)* Seed sample data:

```bash
npm run seed
```

### 2. Frontend (`portfolia-ai/frontend`)

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`:

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
BACKEND_INTERNAL_URL="http://localhost:4000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Start the frontend dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Scripts & Testing

### Backend (`backend/`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run Vitest unit & regression tests (`test/backend-core.test.ts`, `test/resume-extraction.test.ts`)
- `npm run build` — Compile NestJS production build (`nest build`)
- `npm run start:prod` — Run compiled production server (`node dist/main`)

### Frontend (`frontend/`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run Vitest + React Testing Library tests
- `npm run build` — Build Next.js production bundle (`next build`)
- `npm run start` — Start Next.js production server (`next start`)

---

## Deployment

Both apps live in this single monorepo and include production Dockerfiles (`frontend/Dockerfile`, `backend/Dockerfile`):

- **Frontend (e.g., Vercel / Docker)**: Set root directory to `frontend` and configure `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`.
- **Backend (e.g., Render / Railway / Fly.io / Docker)**: Set root directory to `backend` and configure `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `BACKEND_PUBLIC_URL`, and optional `OPENAI_API_KEY`.
