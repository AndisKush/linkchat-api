import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class UploadAssetDto {
  @IsString()
  @IsNotEmpty()
  category: string;

  @IsIn(['before', 'after'])
  @IsNotEmpty()
  type: 'before' | 'after';
}