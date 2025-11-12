import { Controller, Get, Post, Body, Param, ValidationPipe } from '@nestjs/common';
import { ChatService } from './chat.service';
import { WhatsappService } from 'src/whatsapp/whatsapp.service';
import { CrmService } from 'src/crm/crm.service';

class SendMessageDto {
  body: string;
}

@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly whatsappService: WhatsappService,
    private readonly crmService: CrmService, // Precisamos dele para pegar o telefone
  ) {}

  @Get(':clientId/messages')
  async getMessages(@Param('clientId') clientId: string) {
    return this.chatService.getMessages(clientId);
  }

  @Post('send/:clientId')
  async sendMessage(
    @Param('clientId') clientId: string,
    @Body() dto: SendMessageDto,
  ) {
    // 1. Achar o cliente para pegar o telefone
    const client = await this.crmService.findClientById(clientId);
    const phone = client.phone; // Ex: +5534999998888
    
    // 2. Enviar via WhatsApp
    await this.whatsappService.sendMessage(phone, dto.body);
    
    // 3. Salvar no nosso DB
    return this.chatService.saveMessage({
      clientId: clientId,
      fromMe: true,
      body: dto.body,
      status: 'sent',
    });
  }
}