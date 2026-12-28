import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./modules/auth/auth.module";
import { TemplatesModule } from "./modules/templates/templates.module";
import { PortfoliosModule } from "./modules/portfolios/portfolios.module";
import { ResumesModule } from "./modules/resumes/resumes.module";
import { PublicModule } from "./modules/public/public.module";
import { AssetsModule } from "./modules/assets/assets.module";
import { AiModule } from "./modules/ai/ai.module";
import { SeedModule } from "./modules/seed/seed.module";
import { HealthController } from "./health.controller";
import { ProxyThrottlerGuard } from "./common/proxy-throttler.guard";

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || "mongodb://localhost:27017/portfolia_ai"
    ),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60_000,
        limit: 120,
      },
    ]),
    AuthModule,
    TemplatesModule,
    PortfoliosModule,
    ResumesModule,
    PublicModule,
    AssetsModule,
    AiModule,
    SeedModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ProxyThrottlerGuard,
    },
  ],
})
export class AppModule {}
