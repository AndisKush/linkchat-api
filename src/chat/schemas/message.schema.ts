import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { Client } from 'src/crm/schemas/client.schema';

export type MessageDocument = Message & mongoose.Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true })
  client: Client; // Referência ao nosso cliente

  @Prop({ required: true })
  fromMe: boolean; // true = nós enviamos, false = o cliente enviou

  @Prop({ required: true })
  body: string; // O texto da mensagem

  @Prop({ default: 'sent' })
  status: string; // 'sugerida', 'sent', 'delivered', 'read'
}

export const MessageSchema = SchemaFactory.createForClass(Message);