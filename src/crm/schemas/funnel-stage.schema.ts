import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';

export type FunnelStageDocument = FunnelStage & mongoose.Document;

@Schema({ timestamps: true })
export class FunnelStage {
  @Prop({ required: true })
  name: string; // "Novo Contato", "Qualificação"

  @Prop({ required: true })
  order: number; // 0, 1, 2... para reordenar

  @Prop({ required: true, type: String })
  promptInstructions: string; // "O cliente está em negociação. Use o gatilho..."
}

export const FunnelStageSchema = SchemaFactory.createForClass(FunnelStage);