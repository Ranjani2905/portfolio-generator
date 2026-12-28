import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type PortfolioAssetDocument = HydratedDocument<PortfolioAsset>;

@Schema({
  collection: "portfolio_assets",
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.userId = ret.userId ? String(ret.userId) : undefined;
      ret.portfolioId = ret.portfolioId ? String(ret.portfolioId) : null;
      delete ret.__v;
      delete ret.fileData;
      return ret;
    },
  },
})
export class PortfolioAsset {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Portfolio", default: null })
  portfolioId?: Types.ObjectId | null;

  @Prop({ type: String, required: true })
  kind!: string;

  @Prop({ type: String, required: true })
  originalName!: string;

  @Prop({ type: String, required: true })
  storedName!: string;

  @Prop({ type: String, required: true })
  mimeType!: string;

  @Prop({ type: Number, required: true })
  fileSize!: number;

  @Prop({ type: Buffer, default: null })
  fileData?: Buffer | null;

  createdAt?: Date;
}

export const PortfolioAssetSchema =
  SchemaFactory.createForClass(PortfolioAsset);
