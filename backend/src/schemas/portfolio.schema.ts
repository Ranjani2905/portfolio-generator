import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type PortfolioDocument = HydratedDocument<Portfolio>;

@Schema({
  collection: "portfolios",
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.userId = ret.userId ? String(ret.userId) : undefined;
      ret.resumeId = ret.resumeId ? String(ret.resumeId) : null;
      delete ret.__v;
      return ret;
    },
  },
})
export class Portfolio {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Resume", default: null })
  resumeId?: Types.ObjectId | null;

  @Prop({ type: String, default: "minimal-professional" })
  templateId!: string;

  @Prop({ type: String, required: true })
  title!: string;

  @Prop({ type: String, required: true, unique: true, index: true })
  slug!: string;

  @Prop({ type: String, default: "DRAFT" })
  status!: string;

  @Prop({ type: Boolean, default: false })
  isPublic!: boolean;

  @Prop({ type: Boolean, default: false })
  approvalGiven!: boolean;

  @Prop({ type: String, default: "MANUAL" })
  creationMethod!: string;

  @Prop({ type: String, default: null })
  targetRole?: string | null;

  @Prop({ type: String, default: "1.0" })
  schemaVersion!: string;

  @Prop({ type: String, required: true })
  contentJson!: string;

  @Prop({ type: String, default: null })
  aiSuggestedJson?: string | null;

  @Prop({ type: String, required: true })
  settingsJson!: string;

  @Prop({ type: String, default: null })
  seoTitle?: string | null;

  @Prop({ type: String, default: null })
  seoDescription?: string | null;

  @Prop({ type: Boolean, default: false })
  showResumeDl!: boolean;

  @Prop({ type: Boolean, default: false })
  enableChatbot!: boolean;

  @Prop({ type: Number, default: 0 })
  completeness!: number;

  @Prop({ type: Date, default: null })
  publishedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PortfolioSchema = SchemaFactory.createForClass(Portfolio);
