import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type ResumeExtractionDocument = HydratedDocument<ResumeExtraction>;

@Schema({
  collection: "resume_extractions",
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.resumeId = ret.resumeId ? String(ret.resumeId) : undefined;
      delete ret.__v;
      return ret;
    },
  },
})
export class ResumeExtraction {
  @Prop({ type: Types.ObjectId, ref: "Resume", required: true, index: true })
  resumeId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  extractionMethod!: string;

  @Prop({ type: String, required: true })
  rawText!: string;

  @Prop({ type: String, default: "" })
  cleanedText?: string;

  @Prop({ type: String, required: true })
  structuredJson!: string;

  @Prop({ type: String, default: "[]" })
  uncertainFields!: string;

  @Prop({ type: String, default: "{}" })
  sourceReferences!: string;

  @Prop({ type: String, default: "{}" })
  extractionConfidence?: string;

  @Prop({ type: Number, default: null })
  extractionValidationScore?: number | null;

  @Prop({ type: String, default: null })
  extractionValidationFeedback?: string | null;

  @Prop({ type: Number, default: null })
  atsScore?: number | null;

  @Prop({ type: String, default: null })
  atsFeedback?: string | null;

  createdAt?: Date;
}

export const ResumeExtractionSchema = SchemaFactory.createForClass(ResumeExtraction);
