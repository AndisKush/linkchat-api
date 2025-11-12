import { Controller, Get, Post, Body, Patch, Param, ValidationPipe } from '@nestjs/common';
import { CrmService } from './crm.service';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateFunnelStageDto } from './dto/create-funnel-stage.dto';
import { UpdateClientStageDto } from './dto/update-client-stage.dto';

// TODO: Adicionar @UseGuards(AuthGuard) aqui quando o Auth estiver 100%
@Controller('crm')
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  // --- Endpoints do Funil ---
  @Post('funnel-stages')
  createFunnelStage(@Body(ValidationPipe) createFunnelStageDto: CreateFunnelStageDto) {
    return this.crmService.createFunnelStage(createFunnelStageDto);
  }

  @Get('funnel-stages')
  findAllFunnelStages() {
    return this.crmService.findAllFunnelStages();
  }
  
  // TODO: Adicionar PUT /funnel-stages/reorder para reordenar

  // --- Endpoints do Cliente ---
  @Post('clients')
  createClient(@Body(ValidationPipe) createClientDto: CreateClientDto) {
    return this.crmService.createClient(createClientDto);
  }

  @Get('clients')
  findAllClients() {
    return this.crmService.findAllClients();
  }
  
  @Get('clients/:id')
  findClientById(@Param('id') id: string) {
    return this.crmService.findClientById(id);
  }

  @Patch('clients/:id/stage')
  updateClientStage(
    @Param('id') clientId: string,
    @Body(ValidationPipe) updateClientStageDto: UpdateClientStageDto,
  ) {
    return this.crmService.updateClientStage(clientId, updateClientStageDto.newStageId);
  }
}