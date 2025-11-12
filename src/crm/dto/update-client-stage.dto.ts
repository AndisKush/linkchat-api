import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateClientStageDto {
  @IsString()
  @IsNotEmpty()
  newStageId: string;
}