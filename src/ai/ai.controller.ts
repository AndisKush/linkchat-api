import { Controller, Post, Param, Logger } from '@nestjs/common';
import { AiService } from './ai.service';
import { CrmService } from '../crm/crm.service';
import { WhatsappService } from 'src/whatsapp/whatsapp.service';

@Controller('ai')
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(
    private readonly aiService: AiService,
    private readonly crmService: CrmService,
    private readonly whatsappService: WhatsappService,
  ) {}

  @Post('suggest-reply/:clientId')
  async suggestReply(@Param('clientId') clientId: string) {
    this.logger.log(`Recebida sugestão de resposta para cliente: ${clientId}`);

    // 1. Buscar dados do Cliente e sua Etapa de Funil
    const client = await this.crmService.findClientById(clientId);
    const stage = client.currentStage;

    // 2. Buscar Histórico de Chat
    const messages = await this.whatsappService.getChatHistory(
      client.phone,
      20, // <-- LIMITE DE HISTORICO
    );

    // 3. Montar o "Mega-Prompt"
    const prompt = this.buildPrompt(client, stage, messages);

    // 4. Chamar a IA
    const suggestion = await this.aiService.generateReply(prompt);
    return { suggestion };
  }

  private buildPrompt(client: any, stage: any, messages: any[]): string {
    // Transforma o histórico de mensagens em texto
    const history = messages
      .reverse() 
      .map((msg) => (msg.fromMe ? 'Você' : 'Cliente') + `: ${msg.body}`)
      .join('\n');

    // O "System Prompt" que definimos no início
    return `
      Você é um vendedor especialista em marketing digital. Seu nome é 'Marcos'.
      Seu objetivo é vender um pacote de R$ 197,00 para transformar 4 anúncios estáticos em vídeos com IA.
      O desconto de primeiro serviço é R$ 147,00.

      INFORMAÇÕES DO CLIENTE:
      - Nome: ${client.name}
      - Categoria: ${client.category}

      ETAPA ATUAL DO FUNIL: ${stage.name}
      INSTRUÇÕES PARA ESTA ETAPA: ${stage.promptInstructions}

      HISTÓRICO DA CONVERSA:
      ${history}

      Gere a *próxima* resposta ideal para 'Você'. Responda de forma humana, persuasiva e natural.
      Seja sucinto gere mensagens curtas, evite textos grandes, sempre lembrando do tom humano
    `;
  }
}
