import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import {
  PortfolioAsset,
  PortfolioAssetSchema,
} from "@/schemas/portfolio-asset.schema";
import { Portfolio, PortfolioSchema } from "@/schemas/portfolio.schema";
import { AuthModule } from "../auth/auth.module";
import { AssetsController } from "./assets.controller";

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: PortfolioAsset.name, schema: PortfolioAssetSchema },
      { name: Portfolio.name, schema: PortfolioSchema },
    ]),
  ],
  controllers: [AssetsController],
})
export class AssetsModule {}
