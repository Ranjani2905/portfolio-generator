import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import crypto from "crypto";
import { User, UserDocument } from "@/schemas/user.schema";
import { Resume, ResumeDocument } from "@/schemas/resume.schema";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionDocument,
} from "@/schemas/portfolio-version.schema";
import {
  PortfolioAsset,
  PortfolioAssetDocument,
} from "@/schemas/portfolio-asset.schema";
import {
  PortfolioAnalytics,
  PortfolioAnalyticsDocument,
} from "@/schemas/portfolio-analytics.schema";
import {
  AiGenerationLog,
  AiGenerationLogDocument,
} from "@/schemas/ai-generation-log.schema";
import {
  ResumeExtraction,
  ResumeExtractionDocument,
} from "@/schemas/resume-extraction.schema";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
} from "@/common/auth-helpers";
import { deletePrivateFile } from "@/common/storage";

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Resume.name) private resumeModel: Model<ResumeDocument>,
    @InjectModel(ResumeExtraction.name)
    private extractionModel: Model<ResumeExtractionDocument>,
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
    @InjectModel(PortfolioVersion.name)
    private versionModel: Model<PortfolioVersionDocument>,
    @InjectModel(PortfolioAsset.name)
    private assetModel: Model<PortfolioAssetDocument>,
    @InjectModel(PortfolioAnalytics.name)
    private analyticsModel: Model<PortfolioAnalyticsDocument>,
    @InjectModel(AiGenerationLog.name)
    private aiLogModel: Model<AiGenerationLogDocument>
  ) {}

  async register(input: { name: string; email: string; password: string }) {
    const email = input.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) {
      throw new ConflictException({
        error: "An account with this email already exists.",
      });
    }

    const passwordHash = await hashPassword(input.password);
    const created = await this.userModel.create({
      name: input.name,
      email,
      passwordHash,
    });

    const user = {
      id: created._id.toString(),
      email: created.email,
      name: created.name,
      avatarUrl: created.avatarUrl ?? null,
      createdAt: created.createdAt,
    };
    const token = await createSessionToken({ userId: user.id, email: user.email });
    return { user, token };
  }

  async login(input: { email: string; password: string }) {
    const email = input.email.toLowerCase();
    const userDoc = await this.userModel.findOne({ email });
    if (!userDoc || !userDoc.passwordHash) {
      throw new UnauthorizedException({ error: "Invalid email or password." });
    }

    const valid = await verifyPassword(input.password, userDoc.passwordHash);
    if (!valid) {
      throw new UnauthorizedException({ error: "Invalid email or password." });
    }

    const user = {
      id: userDoc._id.toString(),
      email: userDoc.email,
      name: userDoc.name,
      avatarUrl: userDoc.avatarUrl ?? null,
    };
    const token = await createSessionToken({ userId: user.id, email: user.email });
    return { user, token };
  }

  async updateName(userId: string, name: string) {
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { name }, { new: true })
      .select("email name avatarUrl");
    if (!updated) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }
    return {
      id: updated._id.toString(),
      email: updated.email,
      name: updated.name,
      avatarUrl: updated.avatarUrl ?? null,
    };
  }

  async deleteAccount(userId: string) {
    const uid = new Types.ObjectId(userId);
    const resumes = await this.resumeModel.find({ userId: uid });
    for (const r of resumes) {
      await deletePrivateFile(r.storagePath);
    }
    const resumeIds = resumes.map((r) => r._id);
    const portfolios = await this.portfolioModel.find({ userId: uid });
    const portfolioIds = portfolios.map((p) => p._id);

    await Promise.all([
      this.extractionModel.deleteMany({ resumeId: { $in: resumeIds } }),
      this.resumeModel.deleteMany({ userId: uid }),
      this.versionModel.deleteMany({ portfolioId: { $in: portfolioIds } }),
      this.analyticsModel.deleteMany({ portfolioId: { $in: portfolioIds } }),
      this.assetModel.deleteMany({ userId: uid }),
      this.aiLogModel.deleteMany({ userId: uid }),
      this.portfolioModel.deleteMany({ userId: uid }),
      this.userModel.findByIdAndDelete(userId),
    ]);
    return { deleted: true };
  }

  async forgotPassword(emailRaw: string) {
    const email = emailRaw.toLowerCase();
    const user = await this.userModel.findOne({ email });
    let devResetToken: string | undefined;

    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      user.resetToken = token;
      user.resetExpires = new Date(Date.now() + 1000 * 60 * 30);
      await user.save();
      if (process.env.NODE_ENV !== "production") {
        devResetToken = token;
      }
    }

    return {
      message:
        "If an account exists for that email, password reset instructions have been prepared.",
      ...(devResetToken ? { devResetToken } : {}),
    };
  }

  async resetPassword(token: string, password: string) {
    const user = await this.userModel.findOne({
      resetToken: token,
      resetExpires: { $gt: new Date() },
    });
    if (!user) {
      throw new BadRequestException({
        error: "Reset link is invalid or has expired.",
      });
    }

    user.passwordHash = await hashPassword(password);
    user.resetToken = null;
    user.resetExpires = null;
    await user.save();
    return { reset: true };
  }
}
