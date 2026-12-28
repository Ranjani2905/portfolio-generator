import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { z } from "zod";
import {
  AiGenerationLog,
  AiGenerationLogDocument,
} from "@/schemas/ai-generation-log.schema";
import {
  calculateCompleteness,
  PortfolioDataSchema,
} from "@/common/portfolio-schema";
import {
  alignResumeToTemplate,
  categorizeSkillName,
  extractStructuredPortfolioWithAI,
  generateSummaryWithAI,
  improveTextWithAI,
  optimizeForTargetRole,
} from "@/common/ai-service";
import {
  AuthenticatedRequest,
  JwtAuthGuard,
} from "../auth/jwt-auth.guard";

const ExtractSchema = z.object({
  rawText: z
    .string()
    .min(20, "Please provide resume text (at least 20 characters).")
    .max(40000),
  templateId: z.string().optional(),
});

const ImproveSchema = z.object({
  text: z.string().min(3, "Please enter text to improve.").max(5000),
  mode: z
    .enum([
      "improve",
      "concise",
      "professional",
      "grammar",
      "project",
      "experience",
    ])
    .default("improve"),
  targetRole: z.string().optional(),
  portfolioId: z.string().optional(),
});

const ProjectImproveSchema = z.object({
  name: z.string().optional(),
  description: z.string().min(3, "Project description is required.").max(4000),
  technologies: z.array(z.string()).optional(),
});

const SummarySchema = z.object({
  portfolioData: PortfolioDataSchema,
  targetRole: z.string().optional(),
  portfolioId: z.string().optional(),
});

const CategorizeSchema = z.object({
  skills: z.array(
    z.object({
      id: z.string().optional(),
      name: z.string().min(1),
      category: z.string().optional(),
    })
  ),
});

const RoleOptimizeSchema = z.object({
  portfolioData: PortfolioDataSchema,
  targetRole: z.string().min(2).max(80),
  portfolioId: z.string().optional(),
});

@Controller("ai")
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    @InjectModel(AiGenerationLog.name)
    private aiLogModel: Model<AiGenerationLogDocument>
  ) {}

  @Post("extract-portfolio-data")
  @HttpCode(200)
  async extractPortfolioData(
    @Req() req: AuthenticatedRequest,
    @Body() body: unknown
  ) {
    const parsed = ExtractSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const startedAt = Date.now();
    const result = await extractStructuredPortfolioWithAI(parsed.data.rawText);
    const aligned = alignResumeToTemplate(result.data, parsed.data.templateId);

    await this.aiLogModel.create({
      userId: new Types.ObjectId(req.user!.id),
      operation: "EXTRACT",
      provider: result.provider,
      model: result.model,
      status: "SUCCESS",
      durationMs: Date.now() - startedAt,
    });

    return {
      data: result.data,
      uncertainFields: result.uncertainFields,
      sourceReferences: result.sourceReferences,
      recommendedTemplateId: aligned.recommendedTemplateId,
      alignedSettings: aligned.settings,
      provider: result.provider,
    };
  }

  @Post("improve-content")
  @HttpCode(200)
  async improveContent(
    @Req() req: AuthenticatedRequest,
    @Body() body: unknown
  ) {
    const parsed = ImproveSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const startedAt = Date.now();
    const result = await improveTextWithAI({
      text: parsed.data.text,
      mode: parsed.data.mode,
      targetRole: parsed.data.targetRole,
    });

    await this.aiLogModel.create({
      userId: new Types.ObjectId(req.user!.id),
      portfolioId: parsed.data.portfolioId ?? null,
      operation: "IMPROVE",
      provider: result.provider,
      model: result.model,
      status: "SUCCESS",
      durationMs: Date.now() - startedAt,
    });

    return {
      original: parsed.data.text,
      suggestion: result.suggestion,
      provider: result.provider,
    };
  }

  @Post("improve-project-description")
  @HttpCode(200)
  async improveProjectDescription(@Body() body: unknown) {
    const parsed = ProjectImproveSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const result = await improveTextWithAI({
      text: parsed.data.description,
      mode: "project",
    });

    return {
      original: parsed.data.description,
      suggestion: result.suggestion,
      provider: result.provider,
    };
  }

  @Post("generate-summary")
  @HttpCode(200)
  async generateSummary(
    @Req() req: AuthenticatedRequest,
    @Body() body: unknown
  ) {
    const parsed = SummarySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid portfolio data." });
    }

    const startedAt = Date.now();
    const result = await generateSummaryWithAI(
      parsed.data.portfolioData,
      parsed.data.targetRole
    );

    await this.aiLogModel.create({
      userId: new Types.ObjectId(req.user!.id),
      portfolioId: parsed.data.portfolioId ?? null,
      operation: "SUMMARIZE",
      provider: result.provider,
      model: result.model,
      status: "SUCCESS",
      durationMs: Date.now() - startedAt,
    });

    return {
      summary: result.summary,
      provider: result.provider,
    };
  }

  @Post("categorize-skills")
  @HttpCode(200)
  categorizeSkills(@Body() body: unknown) {
    const parsed = CategorizeSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid skills input." });
    }

    const categorized = parsed.data.skills.map((s) => ({
      id: s.id || crypto.randomUUID(),
      name: s.name.trim(),
      category: categorizeSkillName(s.name),
    }));

    return { skills: categorized };
  }

  @Post("check-completeness")
  @HttpCode(200)
  checkCompleteness(@Body() body: Record<string, unknown>) {
    const parsed = PortfolioDataSchema.safeParse(body?.portfolioData ?? body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid portfolio data schema." });
    }
    const report = calculateCompleteness(parsed.data);
    return { report };
  }

  @Post("optimize-role")
  @HttpCode(200)
  async optimizeRole(
    @Req() req: AuthenticatedRequest,
    @Body() body: unknown
  ) {
    const parsed = RoleOptimizeSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid request data." });
    }

    const startedAt = Date.now();
    const optimization = await optimizeForTargetRole(
      parsed.data.portfolioData,
      parsed.data.targetRole
    );

    await this.aiLogModel.create({
      userId: new Types.ObjectId(req.user!.id),
      portfolioId: parsed.data.portfolioId ?? null,
      operation: "ROLE_OPTIMIZE",
      provider:
        optimization.provider ||
        (process.env.GEMINI_API_KEY
          ? "GEMINI"
          : "DETERMINISTIC_FALLBACK"),
      model:
        optimization.model ||
        process.env.GEMINI_MODEL ||
        "role-optimizer-v1",
      status: "SUCCESS",
      durationMs: Date.now() - startedAt,
    });

    return { optimization };
  }
}
