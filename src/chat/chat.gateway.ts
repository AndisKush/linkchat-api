import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { WhatsappService } from 'src/whatsapp/whatsapp.service';

@WebSocketGateway({
  cors: {
    origin: '*', // Em produção, mude para o URL do seu frontend
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('ChatGateway');

  // Injeta o WhatsappService
  constructor(
    @Inject(forwardRef(() => WhatsappService))
    private readonly whatsappService: WhatsappService,
  ) {}

  // Um método público para o WhatsappService poder enviar eventos
  sendGlobalEvent(event: string, data: any) {
    this.server.emit(event, data);
    this.logger.log(`Evento global emitido: ${event}`);
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Frontend conectado: ${client.id}`);
    // Verifica o status atual do WhatsApp
    const status = this.whatsappService.getStatus();

    // Se já estiver pronto, avisa SÓ ESTE CLIENTE que acabou de conectar
    if (status.isReady) {
      client.emit('whatsapp_ready', {
        message: 'Conectado (sessão recuperada)',
      });
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Frontend desconectado: ${client.id}`);
  }
}
