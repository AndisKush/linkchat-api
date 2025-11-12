import { Module, forwardRef } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { ChatModule } from 'src/chat/chat.module'; // Importa o ChatModule
import { CrmModule } from 'src/crm/crm.module';

@Module({
  imports: [
    forwardRef(() => ChatModule), // <-- USAR forwardRef
    forwardRef(() => CrmModule),
  ],
  providers: [WhatsappService],
  exports: [WhatsappService], // Exporta o serviço para a IA usar depois
})
export class WhatsappModule {}
