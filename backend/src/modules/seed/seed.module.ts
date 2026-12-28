import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Template, TemplateSchema } from "@/schemas/template.schema";
import { User, UserSchema } from "@/schemas/user.schema";
import { Portfolio, PortfolioSchema } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionSchema,
} from "@/schemas/portfolio-version.schema";
import { SeedService } from "./seed.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Template.name, schema: TemplateSchema },
      { name: User.name, schema: UserSchema },
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: PortfolioVersion.name, schema: PortfolioVersionSchema },
    ]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
