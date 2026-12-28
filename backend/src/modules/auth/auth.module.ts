import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { User, UserSchema } from "@/schemas/user.schema";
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
  PortfolioAsset,
  PortfolioAssetSchema,
} from "@/schemas/portfolio-asset.schema";
import {
  PortfolioAnalytics,
  PortfolioAnalyticsSchema,
} from "@/schemas/portfolio-analytics.schema";
import {
  AiGenerationLog,
  AiGenerationLogSchema,
} from "@/schemas/ai-generation-log.schema";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard, OptionalJwtAuthGuard } from "./jwt-auth.guard";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Resume.name, schema: ResumeSchema },
      { name: ResumeExtraction.name, schema: ResumeExtractionSchema },
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: PortfolioVersion.name, schema: PortfolioVersionSchema },
      { name: PortfolioAsset.name, schema: PortfolioAssetSchema },
      { name: PortfolioAnalytics.name, schema: PortfolioAnalyticsSchema },
      { name: AiGenerationLog.name, schema: AiGenerationLogSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, OptionalJwtAuthGuard],
  exports: [JwtAuthGuard, OptionalJwtAuthGuard, MongooseModule],
})
export class AuthModule {}
