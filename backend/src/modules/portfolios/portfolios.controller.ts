import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { z } from "zod";
import {
  PortfolioDataSchema,
  PortfolioSettingsSchema,
} from "@/common/portfolio-schema";
import {
  AuthenticatedRequest,
  JwtAuthGuard,
} from "../auth/jwt-auth.guard";
import { PortfoliosService } from "./portfolios.service";

const CreatePortfolioSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  templateId: z.string().default("minimal-professional"),
  creationMethod: z
    .enum(["RESUME_UPLOAD", "MANUAL", "AI_ASSISTANT"])
    .default("MANUAL"),
  targetRole: z.string().optional(),
  content: PortfolioDataSchema.optional(),
});

const UpdatePortfolioSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  slug: z.string().trim().min(2).max(60).optional(),
  templateId: z.string().optional(),
  targetRole: z.string().nullable().optional(),
  approvalGiven: z.boolean().optional(),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
  showResumeDl: z.boolean().optional(),
  enableChatbot: z.boolean().optional(),
  content: PortfolioDataSchema.optional(),
  settings: PortfolioSettingsSchema.optional(),
  saveVersionLabel: z.string().max(80).optional(),
  restoreVersionId: z.string().optional(),
});

const PublishSchema = z.object({
  slug: z.string().trim().min(2).max(60).optional(),
  isPublic: z.boolean().default(true),
  approvalGiven: z.boolean().default(true),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
  showResumeDl: z.boolean().optional(),
  enableChatbot: z.boolean().optional(),
});

const TemplateSwitchSchema = z.object({
  templateId: z.string(),
  applyTemplateDefaults: z.boolean().default(false),
});

@Controller("portfolios")
@UseGuards(JwtAuthGuard)
export class PortfoliosController {
  constructor(private readonly portfoliosService: PortfoliosService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.portfoliosService.listByUser(req.user!.id);
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = CreatePortfolioSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid portfolio input",
      });
    }
    return this.portfoliosService.create(req.user!, parsed.data);
  }

  @Get(":portfolioId")
  getOne(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string
  ) {
    return this.portfoliosService.getOne(req.user!.id, portfolioId);
  }

  @Put(":portfolioId")
  update(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string,
    @Body() body: unknown
  ) {
    const parsed = UpdatePortfolioSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid update payload",
      });
    }
    return this.portfoliosService.update(
      req.user!.id,
      portfolioId,
      parsed.data
    );
  }

  @Delete(":portfolioId")
  delete(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string
  ) {
    return this.portfoliosService.delete(req.user!.id, portfolioId);
  }

  @Post(":portfolioId/publish")
  @HttpCode(200)
  publish(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string,
    @Body() body: unknown
  ) {
    const parsed = PublishSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid publish settings" });
    }
    return this.portfoliosService.publish(
      req.user!.id,
      portfolioId,
      parsed.data
    );
  }

  @Post(":portfolioId/unpublish")
  @HttpCode(200)
  unpublish(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string
  ) {
    return this.portfoliosService.unpublish(req.user!.id, portfolioId);
  }

  @Post(":portfolioId/duplicate")
  duplicate(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string
  ) {
    return this.portfoliosService.duplicate(req.user!.id, portfolioId);
  }

  @Put(":portfolioId/template")
  switchTemplate(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string,
    @Body() body: unknown
  ) {
    const parsed = TemplateSwitchSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid template selection" });
    }
    return this.portfoliosService.switchTemplate(
      req.user!.id,
      portfolioId,
      parsed.data.templateId,
      parsed.data.applyTemplateDefaults
    );
  }

  @Post(":portfolioId/assets")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 6 * 1024 * 1024 },
    })
  )
  uploadAsset(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body("kind") kind?: string
  ) {
    return this.portfoliosService.uploadAsset(
      req.user!.id,
      portfolioId,
      file,
      kind || "PROFILE_IMAGE"
    );
  }

  @Get(":portfolioId/analytics")
  analytics(
    @Req() req: AuthenticatedRequest,
    @Param("portfolioId") portfolioId: string
  ) {
    return this.portfoliosService.getAnalytics(req.user!.id, portfolioId);
  }
}
