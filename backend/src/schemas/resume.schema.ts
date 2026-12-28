import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type ResumeDocument = HydratedDocument<Resume>;

@Schema({
  collection: "resumes",
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      ret.userId = ret.userId ? String(ret.userId) : undefined;
      delete ret.__v;
      delete ret.fileData;
      return ret;
    },
  },
})
export class Resume {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  originalName!: string;

  @Prop({ type: String, required: true })
  storedName!: string;

  @Prop({ type: String, required: true })
  storagePath!: string;

  @Prop({ type: String, required: true })
  mimeType!: string;

  @Prop({ type: Number, required: true })
  fileSize!: number;

  @Prop({ type: String, required: true })
  fileHash!: string;

  @Prop({ type: String, default: "UPLOADED" })
  status!: string;

  @Prop({ type: String, default: null })
  errorMessage?: string | null;

  @Prop({ type: Boolean, default: false })
  consentGiven!: boolean;

  @Prop({ type: Number, default: 1 })
  version!: number;

  @Prop({ type: Buffer, default: null })
  fileData?: Buffer | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ResumeSchema = SchemaFactory.createForClass(Resume);
