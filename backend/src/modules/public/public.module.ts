import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Portfolio, PortfolioSchema } from "@/schemas/portfolio.schema";
import {
  PortfolioAnalytics,
  PortfolioAnalyticsSchema,
} from "@/schemas/portfolio-analytics.schema";
import { PublicController } from "./public.controller";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: PortfolioAnalytics.name, schema: PortfolioAnalyticsSchema },
    ]),
  ],
  controllers: [PublicController],
})
export class PublicModule {}
