import { IsString, IsNotEmpty, IsPhoneNumber, IsOptional, IsArray } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  //@IsPhoneNumber('BR') // Validação básica de telefone BR
  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  initialStageId: string; // ID da primeira etapa do funil
}