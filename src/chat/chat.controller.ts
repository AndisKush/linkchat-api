import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WhatsappService } from 'src/whatsapp/whatsapp.service';
import { CrmService } from 'src/crm/crm.service';
import { ClientDocument } from 'src/crm/schemas/client.schema';

class SendMessageDto {
  body: string;
}

@Controller('chat')
export class ChatController {
  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly crmService: CrmService, // Precisamos dele para pegar o telefone
  ) {}

  @Get('unread')
  async getUnread() {
    return this.whatsappService.getUnreadChats();
  }

  @Get(':clientId/messages')
  async getMessages(@Param('clientId') clientId: string) {
    const client = await this.crmService.findClientById(clientId);
    return this.whatsappService.getChatHistory(client.phone);
  }

  @Post('send/:clientId')
  async sendMessage(
    @Param('clientId') clientId: string,
    @Body() dto: SendMessageDto,
  ) {
    const client = await this.crmService.findClientById(clientId);
    const phone = client.phone;

    await this.whatsappService.sendMessage(phone, dto.body);

    return { success: true };
  }

  @Post(':clientId/mark-read')
  @HttpCode(HttpStatus.OK) // Retorna 200 OK (não 201 Created)
  async markRead(@Param('clientId') clientId: string) {
    const client: ClientDocument = await this.crmService.findClientById(clientId);
    return this.whatsappService.markChatAsRead(client.phone);
  }
}
