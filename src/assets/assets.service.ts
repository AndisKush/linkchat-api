import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Asset, AssetDocument } from './schemas/asset.schema';
import { UploadAssetDto } from './dto/upload-asset.dto';

@Injectable()
export class AssetsService {
  constructor(
    @InjectModel(Asset.name) private assetModel: Model<AssetDocument>,
  ) {}

  async createAssetRecord(
    file: Express.Multer.File,
    dto: UploadAssetDto,
  ): Promise<Asset> {
    const newAsset = new this.assetModel({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      mimetype: file.mimetype,
      category: dto.category,
      type: dto.type,
    });
    return newAsset.save();
  }

  async findByCategory(category: string): Promise<Asset[]> {
    if (!category) {
      return this.assetModel.find().exec();
    }
    return this.assetModel.find({ category: category }).exec();
  }
}