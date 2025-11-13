import {
  Injectable,
  Logger,
  OnModuleInit,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Client, LocalAuth, Message, Chat } from 'whatsapp-web.js';
import { ChatGateway } from 'src/chat/chat.gateway';
import { CrmService } from 'src/crm/crm.service';
import { Client as CrmClient } from 'src/crm/schemas/client.schema';

@Injectable()
export class WhatsappService implements OnModuleInit {
  private readonly logger = new Logger(WhatsappService.name);
  private client: Client;
  private isReady = false;

  constructor(
    @Inject(forwardRef(() => ChatGateway))
    private readonly chatGateway: ChatGateway,
    private readonly crmService: CrmService,
  ) {}

  onModuleInit() {
    this.logger.log('Iniciando o Whatsapp Service...');
    this.initialize();
  }

  private initialize() {
    this.client = new Client({
      authStrategy: new LocalAuth(),
      puppeteer: {
        headless: true,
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
      const client: CrmClient = await this.crmService.findClientByPhone(`+${phone}`);

      if (!client) {
        this.logger.warn(
          `Mensagem recebida de número não cadastrado: ${phone}`,
        );
        return;
      }

      const formattedMessage = {
        _id: message.id._serialized,
        fromMe: message.fromMe,
        body: message.body,
        createdAt: new Date(message.timestamp * 1000).toISOString(),
        client: client._id.toString(),
      };

      this.chatGateway.sendGlobalEvent('new_message', formattedMessage);
    } catch (error) {
      this.logger.error(
        `Erro ao processar mensagem recebida: ${error.message}`,
      );
    }
  }

  // Este será o método que o frontend chamará para ENVIAR MENSAGEM TEXTO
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

  private getChatId(phone: string): string {
    return `${phone.replace('+', '')}@c.us`;
  }

  async getChatHistory(phone: string, limit = 50) {
    const chatId = this.getChatId(phone);
    try {
      const chat = await this.client.getChatById(chatId);
      await chat.sendSeen();

      const messages = await chat.fetchMessages({ limit });

      return messages.map((msg: Message) => ({
        _id: msg.id._serialized,
        fromMe: msg.fromMe,
        body: msg.body,
        createdAt: new Date(msg.timestamp * 1000).toISOString(),
      }));
    } catch (error) {
      this.logger.error(
        `Erro ao buscar histórico para ${phone}: ${error.message}`,
      );
      return [];
    }
  }

  async getUnreadChats(): Promise<string[]> {
    try {
      const chats = await this.client.getChats();
      const unreadClientIds: string[] = [];
      
      for (const chat of chats) {
        if (chat.unreadCount > 0) {
          const phone = `+${chat.id.user}`;
          try {
            // Mapeia o telefone para o nosso ID de cliente
            const client: CrmClient = await this.crmService.findClientByPhone(phone);
            if (client) {
              unreadClientIds.push(client._id.toString());
            }
          } catch (err) {
            // Cliente não encontrado no CRM, ignora
            this.logger.warn(`Chat não lido de número não cadastrado: ${phone}`);
          }
        }
      }
      return unreadClientIds; // Retorna os IDs do CRM
    } catch (error) {
      this.logger.error(`Erro ao buscar chats não lidos: ${error.message}`);
      return [];
    }
  }

  async markChatAsRead(phone: string) {
    const chatId = this.getChatId(phone);
    try {
      const chat = await this.client.getChatById(chatId);
      await chat.sendSeen();
      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao marcar como lido ${phone}: ${error.message}`);
      return { success: false };
    }
  }
}
