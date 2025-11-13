import { Module, forwardRef } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { WhatsappModule } from 'src/whatsapp/whatsapp.module';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { CrmModule } from 'src/crm/crm.module';

@Module({
  imports: [forwardRef(() => WhatsappModule), CrmModule],
  providers: [ChatGateway, ChatService],
  exports: [ChatGateway, ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
