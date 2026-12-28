import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type TemplateDocument = HydratedDocument<Template>;

@Schema({
  collection: "templates",
  timestamps: { createdAt: true, updatedAt: false },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = ret.templateId || String(ret._id);
      delete ret.__v;
      return ret;
    },
  },
})
export class Template {
  @Prop({ type: String, required: true, unique: true })
  templateId!: string;

  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, required: true, unique: true })
  slug!: string;

  @Prop({ type: String, required: true })
  description!: string;

  @Prop({ type: String, required: true })
  designDir!: string;

  @Prop({ type: String, required: true })
  categories!: string;

  @Prop({ type: String, required: true })
  defaultConfig!: string;

  @Prop({ type: Number, default: 0 })
  sortOrder!: number;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);
