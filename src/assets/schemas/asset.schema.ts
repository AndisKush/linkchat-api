import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';

export type AssetDocument = Asset & mongoose.Document;

@Schema({ timestamps: true })
export class Asset {
  @Prop({ required: true })
  filename: string; // "abc123def456.mp4"

  @Prop({ required: true })
  originalName: string; // "video-petshop.mp4"

  @Prop({ required: true })
  path: string; // "uploads/portfolio/abc123def456.mp4"

  @Prop({ required: true })
  mimetype: string; // "video/mp4"

  @Prop({ required: true })
  category: string; // "Pet Shop"

  @Prop({ required: true, enum: ['before', 'after'] })
  type: string; // "before" (imagem) ou "after" (vídeo)
}

export const AssetSchema = SchemaFactory.createForClass(Asset);