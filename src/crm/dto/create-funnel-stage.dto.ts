import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateFunnelStageDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  order: number;

  @IsString()
  @IsNotEmpty()
  promptInstructions: string;
}