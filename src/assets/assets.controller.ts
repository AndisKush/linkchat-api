import { Controller, Get, Post, Body, Query, UploadedFile, UseInterceptors, ValidationPipe, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AssetsService } from './assets.service';
import { UploadAssetDto } from './dto/upload-asset.dto';

// TODO: Adicionar @UseGuards(AuthGuard) aqui
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file')) // 'file' é o nome do campo no form-data
  uploadAsset(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          // new MaxFileSizeValidator({ maxSize: 10000000 }), // Ex: 10MB
          // new FileTypeValidator({ fileType: 'image/jpeg|video/mp4' }),
        ],
      }),
    ) file: Express.Multer.File,
    @Body(ValidationPipe) uploadAssetDto: UploadAssetDto,
  ) {
    return this.assetsService.createAssetRecord(file, uploadAssetDto);
  }

  @Get()
  findAssets(@Query('category') category: string) {
    return this.assetsService.findByCategory(category);
  }
}