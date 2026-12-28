import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type AiGenerationLogDocument = HydratedDocument<AiGenerationLog>;

@Schema({
  collection: "ai_generation_logs",
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.userId = ret.userId ? String(ret.userId) : undefined;
      delete ret.__v;
      return ret;
    },
  },
})
export class AiGenerationLog {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, default: null })
  portfolioId?: string | null;

  @Prop({ type: String, default: null })
  resumeId?: string | null;

  @Prop({ type: String, required: true })
  operation!: string;

  @Prop({ type: String, required: true })
  provider!: string;

  @Prop({ type: String, required: true })
  model!: string;

  @Prop({ type: String, required: true })
  status!: string;

  @Prop({ type: Number, required: true })
  durationMs!: number;

  createdAt?: Date;
}

export const AiGenerationLogSchema =
  SchemaFactory.createForClass(AiGenerationLog);
