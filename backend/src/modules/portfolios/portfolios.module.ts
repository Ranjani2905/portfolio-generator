import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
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
import { Resume, ResumeSchema } from "@/schemas/resume.schema";
import {
  ResumeExtraction,
  ResumeExtractionSchema,
} from "@/schemas/resume-extraction.schema";
import { AuthModule } from "../auth/auth.module";
import { PortfoliosController } from "./portfolios.controller";
import { PortfoliosService } from "./portfolios.service";

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: PortfolioVersion.name, schema: PortfolioVersionSchema },
      { name: PortfolioAsset.name, schema: PortfolioAssetSchema },
      { name: PortfolioAnalytics.name, schema: PortfolioAnalyticsSchema },
      { name: Resume.name, schema: ResumeSchema },
      { name: ResumeExtraction.name, schema: ResumeExtractionSchema },
    ]),
  ],
  controllers: [PortfoliosController],
  providers: [PortfoliosService],
  exports: [PortfoliosService],
})
export class PortfoliosModule {}
