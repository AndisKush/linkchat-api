import {
  Injectable,
  Logger,
  OnModuleInit,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Client, LocalAuth, Message } from 'whatsapp-web.js';
import { ChatGateway } from 'src/chat/chat.gateway';
import { ChatService } from 'src/chat/chat.service'; // <-- IMPORTAR
import { CrmService } from 'src/crm/crm.service'; // <-- IMPORTAR

@Injectable()
export class WhatsappService implements OnModuleInit {
  private readonly logger = new Logger(WhatsappService.name);
  private client: Client;
  private isReady = false;

  constructor(
    @Inject(forwardRef(() => ChatGateway))
    private readonly chatGateway: ChatGateway,
    private readonly chatService: ChatService, // <-- INJETAR
    private readonly crmService: CrmService, // <-- INJETAR
  ) {}

  // onModuleInit é um hook do NestJS que roda assim que o módulo é carregado
  onModuleInit() {
    this.logger.log('Iniciando o Whatsapp Service...');
    this.initialize();
  }

  private initialize() {
    this.client = new Client({
      authStrategy: new LocalAuth(), // <-- Isso salva a sessão localmente
      puppeteer: {
        headless: true, // Roda em background
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-extensions',
        ],
      },
    });

    this.client.on('qr', (qr) => {
      this.isReady = false;
      this.logger.log('QR Code Gerado. Envie para o frontend.');
      this.chatGateway.sendGlobalEvent('qr_code', { qr });
    });

    this.client.on('ready', () => {
      this.isReady = true;
      this.logger.log('Cliente do WhatsApp está PRONTO!');
      this.chatGateway.sendGlobalEvent('whatsapp_ready', {
        message: 'Conectado com sucesso!',
      });
    });

    this.client.on('disconnected', (reason) => {
      this.isReady = false;
      this.logger.warn(`Cliente desconectado: ${reason}`);
      this.chatGateway.sendGlobalEvent('whatsapp_disconnected', {
        message: 'Cliente desconectado.',
      });
      // Tenta reconectar
      this.client.initialize();
    });

    // Este é o hook para NOVAS MENSAGENS
    this.client.on('message', (message) => {
      this.handleIncomingMessage(message);
    });

    this.client.initialize().catch((err) => {
      this.logger.error('Erro ao inicializar o cliente: ', err);
    });
  }

  // --- MÉTODOS PÚBLICOS ---
  public getStatus() {
    return { isReady: this.isReady };
  }

  // Este será o stub para o Sprint 3 (IA)
  private async handleIncomingMessage(message: Message) {
    if (message.fromMe) return;

    this.logger.log(`Nova mensagem de ${message.from}: ${message.body}`);

    // message.from é "5534999998888@c.us". Precisamos "limpar".
    const phone = message.from.split('@')[0];

    try {
      // 1. Encontrar nosso cliente no DB pelo telefone
      //    (Precisamos criar este método no CrmService)
      const client = await this.crmService.findClientByPhone(`+${phone}`);

      if (!client) {
        this.logger.warn(
          `Mensagem recebida de número não cadastrado: ${phone}`,
        );
        return;
      }

      // 2. Salvar a mensagem no DB
      const savedMessage = await this.chatService.saveMessage({
        clientId: String(client._id),
        fromMe: false,
        body: message.body,
        status: 'delivered',
      });

      // 3. Emitir evento via Gateway para o frontend
      this.chatGateway.sendGlobalEvent('new_message', savedMessage);
    } catch (error) {
      this.logger.error(
        `Erro ao processar mensagem recebida: ${error.message}`,
      );
    }
  }

  // Este será o método que o frontend chamará para ENVIAR
  async sendMessage(to: string, body: string) {
    try {
      // Formata o número para o padrão do wweb (ex: 5534999998888@c.us)
      const chatId = `${to.replace('+', '')}@c.us`;

      this.logger.log(`Enviando mensagem para ${chatId}`);
      await this.client.sendMessage(chatId, body);
      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao enviar mensagem: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}
