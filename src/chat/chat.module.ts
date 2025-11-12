import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose'; // Importar
import { ChatGateway } from './chat.gateway';
import { WhatsappModule } from 'src/whatsapp/whatsapp.module';
import { Message, MessageSchema } from './schemas/message.schema'; // Importar
import { ChatService } from './chat.service'; // Importar
import { ChatController } from './chat.controller'; // Importar
import { CrmModule } from 'src/crm/crm.module'; // Importar CrmModule

@Module({
  imports: [
    forwardRef(() => WhatsappModule),
    CrmModule, // Adicionar CrmModule para o ChatController
    MongooseModule.forFeature([{ name: Message.name, schema: MessageSchema }]), // Registrar Schema
  ],
  providers: [ChatGateway, ChatService], // Adicionar ChatService
  exports: [ChatGateway, ChatService], // Exportar ChatService
  controllers: [ChatController], // Adicionar ChatController
})
export class ChatModule {}