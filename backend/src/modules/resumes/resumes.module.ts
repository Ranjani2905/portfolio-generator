import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Resume, ResumeSchema } from "@/schemas/resume.schema";
import {
  ResumeExtraction,
  ResumeExtractionSchema,
} from "@/schemas/resume-extraction.schema";
import { Portfolio, PortfolioSchema } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionSchema,
} from "@/schemas/portfolio-version.schema";
import {
  AiGenerationLog,
  AiGenerationLogSchema,
} from "@/schemas/ai-generation-log.schema";
import { AuthModule } from "../auth/auth.module";
import { PortfoliosModule } from "../portfolios/portfolios.module";
import { ResumesController } from "./resumes.controller";
import { ResumesService } from "./resumes.service";

@Module({
  imports: [
    AuthModule,
    PortfoliosModule,
    MongooseModule.forFeature([
      { name: Resume.name, schema: ResumeSchema },
      { name: ResumeExtraction.name, schema: ResumeExtractionSchema },
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: PortfolioVersion.name, schema: PortfolioVersionSchema },
      { name: AiGenerationLog.name, schema: AiGenerationLogSchema },
    ]),
  ],
  controllers: [ResumesController],
  providers: [ResumesService],
})
export class ResumesModule {}
