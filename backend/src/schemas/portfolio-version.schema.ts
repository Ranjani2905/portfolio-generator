import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type PortfolioVersionDocument = HydratedDocument<PortfolioVersion>;

@Schema({
  collection: "portfolio_versions",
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
export class PortfolioVersion {
  @Prop({ type: Types.ObjectId, ref: "Portfolio", required: true, index: true })
  portfolioId!: Types.ObjectId;

  @Prop({ type: Number, required: true })
  versionNum!: number;

  @Prop({ type: String, required: true })
  label!: string;

  @Prop({ type: String, required: true })
  contentJson!: string;

  @Prop({ type: String, required: true })
  settingsJson!: string;

  @Prop({ type: String, required: true })
  templateId!: string;

  createdAt?: Date;
}

export const PortfolioVersionSchema =
  SchemaFactory.createForClass(PortfolioVersion);
