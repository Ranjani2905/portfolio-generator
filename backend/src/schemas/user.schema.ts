import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type UserDocument = HydratedDocument<User>;

@Schema({
  collection: "users",
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret.__v;
      delete ret.passwordHash;
      delete ret.resetTokenHash;
      delete ret.resetExpires;
      delete ret.emailVerifyTokenHash;
      delete ret.emailVerifyExpires;
      delete ret.pendingEmailTokenHash;
      delete ret.pendingEmailExpires;
      delete ret.tokenVersion;
      return ret;
    },
  },
})
export class User {
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({ type: String, default: null })
  passwordHash?: string | null;

  @Prop({ type: String, default: null, index: true })
  googleId?: string | null;

  @Prop({ type: String, default: null })
  avatarUrl?: string | null;

  @Prop({ type: String, default: null, index: true })
  resetTokenHash?: string | null;

  @Prop({ type: Date, default: null })
  resetExpires?: Date | null;

  @Prop({ type: Number, default: 0 })
  tokenVersion?: number;

  @Prop({ type: Date, default: null })
  passwordChangedAt?: Date | null;

  @Prop({ type: Boolean, default: false })
  emailVerified?: boolean;

  @Prop({ type: Date, default: null })
  emailVerifiedAt?: Date | null;

  @Prop({ type: String, default: null, index: true })
  emailVerifyTokenHash?: string | null;

  @Prop({ type: Date, default: null })
  emailVerifyExpires?: Date | null;

  @Prop({ type: String, default: null, lowercase: true, trim: true })
  pendingEmail?: string | null;

  @Prop({ type: String, default: null, index: true })
  pendingEmailTokenHash?: string | null;

  @Prop({ type: Date, default: null })
  pendingEmailExpires?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
