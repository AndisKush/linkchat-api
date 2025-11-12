import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';
import { Client, ClientSchema } from './schemas/client.schema';
import { FunnelStage, FunnelStageSchema } from './schemas/funnel-stage.schema';

@Module({
  imports: [
    // Registra os modelos no Mongoose
    MongooseModule.forFeature([
      { name: Client.name, schema: ClientSchema },
      { name: FunnelStage.name, schema: FunnelStageSchema },
    ]),
  ],
  controllers: [CrmController],
  providers: [CrmService],
  exports: [CrmService],
})
export class CrmModule {}