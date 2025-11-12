import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { CrmModule } from './crm/crm.module';
import { AssetsModule } from './assets/assets.module';
import { ChatModule } from './chat/chat.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    // Para variáveis de ambiente (ex: Mongo URI, Senha)
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexão principal com o MongoDB
    // Recomendo colocar a string em um arquivo .env futuramente
    MongooseModule.forRoot('mongodb://localhost/sales-copilot'),

    // Nossos módulos de funcionalidade
    AuthModule,
    CrmModule,
    AssetsModule,
    ChatModule,
    WhatsappModule,
    AiModule,
    
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}