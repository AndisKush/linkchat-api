import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { CrmModule } from 'src/crm/crm.module';
import { ChatModule } from 'src/chat/chat.module';

@Module({
  imports: [CrmModule, ChatModule], // Importa os módulos que ele precisa
  providers: [AiService],
  controllers: [AiController],
})
export class AiModule {}