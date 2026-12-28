import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Throttle } from "@nestjs/throttler";
import { memoryStorage } from "multer";
import {
  AuthenticatedRequest,
  JwtAuthGuard,
} from "../auth/jwt-auth.guard";
import { ResumesService } from "./resumes.service";

@Controller("resumes")
@UseGuards(JwtAuthGuard)
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.resumesService.listByUser(req.user!.id);
  }

  @Post("upload")
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 11 * 1024 * 1024 },
    })
  )
  upload(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body("consent") consent?: string
  ) {
    return this.resumesService.upload(req.user!.id, file, consent === "true");
  }

  @Post(":resumeId/process")
  @HttpCode(200)
  process(
    @Req() req: AuthenticatedRequest,
    @Param("resumeId") resumeId: string,
    @Body() body?: { comparePortfolioId?: string; templateId?: string }
  ) {
    return this.resumesService.process(req.user!, resumeId, {
      comparePortfolioId:
        typeof body?.comparePortfolioId === "string"
          ? body.comparePortfolioId
          : undefined,
      templateId:
        typeof body?.templateId === "string" ? body.templateId : undefined,
    });
  }

  @Get(":resumeId/status")
  getStatus(
    @Req() req: AuthenticatedRequest,
    @Param("resumeId") resumeId: string
  ) {
    return this.resumesService.getStatus(req.user!.id, resumeId);
  }

  @Get(":resumeId")
  getOne(
    @Req() req: AuthenticatedRequest,
    @Param("resumeId") resumeId: string
  ) {
    return this.resumesService.getOne(req.user!.id, resumeId);
  }

  @Delete(":resumeId")
  delete(
    @Req() req: AuthenticatedRequest,
    @Param("resumeId") resumeId: string
  ) {
    return this.resumesService.delete(req.user!.id, resumeId);
  }
}
