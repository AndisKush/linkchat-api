import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from './schemas/client.schema';
import {
  FunnelStage,
  FunnelStageDocument,
} from './schemas/funnel-stage.schema';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateFunnelStageDto } from './dto/create-funnel-stage.dto';

@Injectable()
export class CrmService {
  constructor(
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    @InjectModel(FunnelStage.name)
    private funnelStageModel: Model<FunnelStageDocument>,
  ) {}

  // --- NOSSA NOVA FUNÇÃO DE NORMALIZAÇÃO ---
  private normalizePhone(phone: string): string {
    // 1. Remove tudo que não é dígito
    let digits = phone.replace(/\D/g, '');

    // 2. Se não tiver DDD (ex: 999574271), é inválido
    if (digits.length < 10) {
      throw new BadRequestException(
        'Número de telefone inválido. Inclua o DDD (ex: 34999998888).',
      );
    }

    // 3. Remove o '9' extra de números móveis
    // Se tem 11 dígitos (34999574271)
    if (digits.length === 11 && digits.charAt(2) === '9') {
      digits = digits.slice(0, 2) + digits.slice(3); // vira 3499574271
    }
    // Se tem 13 dígitos com DDI (5534999574271)
    else if (
      digits.length === 13 &&
      digits.startsWith('55') &&
      digits.charAt(4) === '9'
    ) {
      digits = digits.slice(0, 4) + digits.slice(5); // vira 553499574271
    }

    // 4. Garante o DDI (Country Code) 55
    if (!digits.startsWith('55')) {
      // Assume que é um número local (DDD + 8 dígitos)
      digits = '55' + digits;
    }

    // 5. Retorna no formato canônico com '+'
    return '+' + digits; // Ex: +553499574271
  }

  // --- Métodos do Funil ---
  async createFunnelStage(dto: CreateFunnelStageDto): Promise<FunnelStage> {
    const newStage = new this.funnelStageModel(dto);
    return newStage.save();
  }

  async findAllFunnelStages(): Promise<FunnelStage[]> {
    // Retorna ordenado pelo campo 'order'
    return this.funnelStageModel.find().sort({ order: 'asc' }).exec();
  }

  // --- Métodos do Cliente ---
  async createClient(dto: CreateClientDto): Promise<Client> {
    const initialStage = await this.funnelStageModel.findById(
      dto.initialStageId,
    );
    if (!initialStage) {
      throw new NotFoundException('Etapa inicial do funil não encontrada');
    }

    // --- A MUDANÇA ESTÁ AQUI ---
    const normalizedPhone = this.normalizePhone(dto.phone);

    const newClient = new this.clientModel({
      name: dto.name,
      phone: normalizedPhone,
      category: dto.category,
      currentStage: initialStage._id,
      tags: [],
    });

    try {
      return await newClient.save();
    } catch (error) {
      if (error.code === 11000) {
        // Erro de duplicidade
        throw new BadRequestException(
          'Este número de telefone já está cadastrado.',
        );
      }
      throw error;
    }
  }

  async findAllClients(): Promise<Client[]> {
    // Popula a informação da etapa do funil junto com o cliente
    return this.clientModel.find().populate('currentStage').exec();
  }

  async findClientById(id: string): Promise<Client> {
    const client = await this.clientModel
      .findById(id)
      .populate('currentStage')
      .lean()
      .exec();
    if (!client) {
      throw new NotFoundException('Cliente não encontrado');
    }
    return client;
  }

  async updateClientStage(
    clientId: string,
    newStageId: string,
  ): Promise<Client> {
    const newStage = await this.funnelStageModel.findById(newStageId);
    if (!newStage) {
      throw new NotFoundException('Etapa do funil não encontrada');
    }

    const updatedClient = await this.clientModel
      .findByIdAndUpdate(
        clientId,
        { currentStage: newStage._id },
        { new: true }, // Retorna o documento atualizado
      )
      .populate('currentStage');

    if (!updatedClient) {
      throw new NotFoundException('Cliente não encontrado');
    }
    return updatedClient;
  }

  async findClientByPhone(phone: string): Promise<Client> {
    const client = await this.clientModel
      .findOne({ phone: phone })
      .lean()
      .exec();
    if (!client) {
      throw new NotFoundException(
        `Cliente com telefone ${phone} não encontrado`,
      );
    }
    return client;
  }
}
