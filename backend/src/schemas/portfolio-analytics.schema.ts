import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type PortfolioAnalyticsDocument = HydratedDocument<PortfolioAnalytics>;

@Schema({
  collection: "portfolio_analytics",
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.portfolioId = ret.portfolioId ? String(ret.portfolioId) : undefined;
      delete ret.__v;
      return ret;
    },
  },
})
export class PortfolioAnalytics {
  @Prop({ type: Types.ObjectId, ref: "Portfolio", required: true, index: true })
  portfolioId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  eventType!: string;

  @Prop({ type: String, default: null })
  targetItem?: string | null;

  @Prop({ type: String, default: null })
  referrer?: string | null;

  @Prop({ type: String, default: "Unknown" })
  country!: string;

  @Prop({ type: String, default: null })
  visitorHash?: string | null;

  createdAt?: Date;
}

export const PortfolioAnalyticsSchema =
  SchemaFactory.createForClass(PortfolioAnalytics);
PortfolioAnalyticsSchema.index({ portfolioId: 1, createdAt: 1 });
