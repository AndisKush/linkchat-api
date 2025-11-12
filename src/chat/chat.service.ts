import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
  ) {}

  async getMessages(clientId: string): Promise<Message[]> {
    return this.messageModel
      .find({ client: clientId })
      .sort({ createdAt: 'asc' }) // Ordem cronológica
      .exec();
  }

  async saveMessage(dto: {
    clientId: string;
    fromMe: boolean;
    body: string;
    status: string;
  }): Promise<Message> {
    const newMessage = new this.messageModel({
      client: dto.clientId,
      fromMe: dto.fromMe,
      body: dto.body,
      status: dto.status,
    });
    return newMessage.save();
  }
}