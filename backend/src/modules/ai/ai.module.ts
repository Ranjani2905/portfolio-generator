import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import {
  AiGenerationLog,
  AiGenerationLogSchema,
} from "@/schemas/ai-generation-log.schema";
import { AuthModule } from "../auth/auth.module";
import { AiController } from "./ai.controller";

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: AiGenerationLog.name, schema: AiGenerationLogSchema },
    ]),
  ],
  controllers: [AiController],
})
export class AiModule {}
