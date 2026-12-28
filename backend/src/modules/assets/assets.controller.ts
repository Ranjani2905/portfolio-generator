import {
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import type { Response } from "express";
import {
  PortfolioAsset,
  PortfolioAssetDocument,
} from "@/schemas/portfolio-asset.schema";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import { readPrivateFile } from "@/common/storage";
import {
  AuthenticatedRequest,
  OptionalJwtAuthGuard,
} from "../auth/jwt-auth.guard";

@Controller("assets")
export class AssetsController {
  constructor(
    @InjectModel(PortfolioAsset.name)
    private assetModel: Model<PortfolioAssetDocument>,
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>
  ) {}

  @Get(":assetId")
  @UseGuards(OptionalJwtAuthGuard)
  async getAsset(
    @Param("assetId") assetId: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response
  ) {
    if (!Types.ObjectId.isValid(assetId)) {
      throw new NotFoundException({ error: "Asset not found" });
    }
    const asset = await this.assetModel.findById(assetId);
    if (!asset) {
      throw new NotFoundException({ error: "Asset not found" });
    }

    let isPubliclyPublished = false;
    if (asset.portfolioId) {
      const portfolio = await this.portfolioModel
        .findById(asset.portfolioId)
        .select("status isPublic");
      isPubliclyPublished =
        portfolio?.status === "PUBLISHED" && portfolio?.isPublic === true;
    }

    if (!isPubliclyPublished) {
      if (!req.user || req.user.id !== asset.userId.toString()) {
        throw new ForbiddenException({ error: "Forbidden" });
      }
    }

    try {
      let buffer: Buffer;
      try {
        buffer = await readPrivateFile("assets", asset.storedName);
      } catch {
        if (!asset.fileData) {
          throw new Error("Asset file missing");
        }
        buffer = Buffer.isBuffer(asset.fileData)
          ? asset.fileData
          : Buffer.from(asset.fileData);
      }
      res.setHeader("Content-Type", asset.mimeType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.send(buffer);
    } catch {
      throw new NotFoundException({ error: "Asset file missing" });
    }
  }
}
