import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { FunnelStage } from './funnel-stage.schema';

export type ClientDocument = Client & mongoose.Document;

@Schema({ timestamps: true }) // Adiciona createdAt e updatedAt
export class Client {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  phone: string; // Ex: 5534999998888

  @Prop({ required: true })
  category: string; // "Salão de Beleza", "Pet Shop", etc.

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'FunnelStage' })
  currentStage: FunnelStage;

  @Prop([String])
  tags: string[];
}

export const ClientSchema = SchemaFactory.createForClass(Client);