import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { FunnelStage } from './funnel-stage.schema';

export type ClientDocument = HydratedDocument<Client>;;

@Schema({ timestamps: true }) 
export class Client {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  phone: string; 

  @Prop({ required: true })
  category: string; 

  @Prop({ type: Types.ObjectId, ref: 'FunnelStage' })
  currentStage: FunnelStage;

  @Prop([String])
  tags: string[];
  
}

export const ClientSchema = SchemaFactory.createForClass(Client);