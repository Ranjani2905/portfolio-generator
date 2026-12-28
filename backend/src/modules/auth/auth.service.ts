import {
  BadRequestException,
  ConflictException,
  Injectable,
  ServiceUnavailableException,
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
  RESET_TOKEN_TTL_MS,
  createSessionToken,
  generateResetToken,
  hashPassword,
  hashResetToken,
  verifyPassword,
} from "@/common/auth-helpers";
import {
  isEmailDeliveryConfigured,
  sendEmailChangeVerification,
  sendPasswordResetEmail,
  sendSecurityAlertEmail,
  sendVerificationEmail,
} from "@/common/email-service";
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
    const { rawToken, tokenHash } = generateResetToken();
    const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const created = await this.userModel.create({
      name: input.name,
      email,
      passwordHash,
      emailVerified: false,
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpires: verifyExpires,
    });

    if (isEmailDeliveryConfigured()) {
      sendVerificationEmail({
        to: created.email,
        name: created.name,
        verifyToken: rawToken,
        expiresInHours: 24,
      }).catch((err) => {
        console.warn("[AuthService] Best-effort verification email failed:", err);
      });
    }

    const user = {
      id: created._id.toString(),
      email: created.email,
      name: created.name,
      avatarUrl: created.avatarUrl ?? null,
      emailVerified: false,
      createdAt: created.createdAt,
    };
    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      tokenVersion: created.tokenVersion ?? 0,
    });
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
      emailVerified: Boolean(userDoc.emailVerified),
    };
    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      tokenVersion: userDoc.tokenVersion ?? 0,
    });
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
    const existingUser = await this.userModel
      .findById(userId)
      .select("email name");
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

    if (existingUser) {
      await sendSecurityAlertEmail({
        to: existingUser.email,
        name: existingUser.name,
        eventTitle: "Your Portfolia AI account was deleted",
        eventDetails:
          "Your Portfolia AI account, uploaded resumes, and portfolios have been permanently removed.",
      });
    }

    return { deleted: true };
  }

  async forgotPassword(emailRaw: string) {
    const email = emailRaw.toLowerCase().trim();
    const user = await this.userModel.findOne({ email });

    if (user) {
      const { rawToken, tokenHash } = generateResetToken();
      user.resetTokenHash = tokenHash;
      user.resetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
      await user.save();

      try {
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          resetToken: rawToken,
          expiresInMinutes: Math.round(RESET_TOKEN_TTL_MS / 60000),
        });
      } catch (err) {
        user.resetTokenHash = null;
        user.resetExpires = null;
        await user.save();
        console.error("[AuthService] Failed to deliver password reset email:", err);
        throw new ServiceUnavailableException({
          error:
            "Unable to deliver password reset email right now. Please try again later.",
        });
      }
    }

    return {
      message:
        "If an account exists for that email, a password reset link has been sent to your inbox.",
    };
  }

  async resetPassword(rawToken: string, password: string) {
    const tokenHash = hashResetToken(rawToken);
    const user = await this.userModel.findOne({
      resetTokenHash: tokenHash,
      resetExpires: { $gt: new Date() },
    });

    if (!user || !user.resetTokenHash) {
      throw new BadRequestException({
        error: "Reset link or token is invalid or has expired.",
      });
    }

    const storedBuf = Buffer.from(user.resetTokenHash, "utf8");
    const providedBuf = Buffer.from(tokenHash, "utf8");
    if (
      storedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(storedBuf, providedBuf)
    ) {
      throw new BadRequestException({
        error: "Reset link or token is invalid or has expired.",
      });
    }

    user.passwordHash = await hashPassword(password);
    user.resetTokenHash = null;
    user.resetExpires = null;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    user.passwordChangedAt = new Date();
    await user.save();

    await sendSecurityAlertEmail({
      to: user.email,
      name: user.name,
      eventTitle: "Your password was reset",
      eventDetails:
        "Your Portfolia AI password was reset using a recovery link and all previous sessions were signed out.",
    });

    return { reset: true };
  }

  async changePassword(
    userId: string,
    input: {
      currentPassword?: string;
      newPassword: string;
      revokeOtherSessions?: boolean;
    }
  ) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    if (user.passwordHash) {
      if (!input.currentPassword) {
        throw new BadRequestException({
          error: "Current password is required.",
        });
      }
      const matches = await verifyPassword(
        input.currentPassword,
        user.passwordHash
      );
      if (!matches) {
        throw new BadRequestException({
          error: "Current password is incorrect.",
        });
      }
      if (input.currentPassword === input.newPassword) {
        throw new BadRequestException({
          error: "New password must be different from your current password.",
        });
      }
    }

    user.passwordHash = await hashPassword(input.newPassword);
    user.passwordChangedAt = new Date();
    if (input.revokeOtherSessions !== false) {
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }
    await user.save();

    await sendSecurityAlertEmail({
      to: user.email,
      name: user.name,
      eventTitle: "Your password was changed",
      eventDetails:
        input.revokeOtherSessions !== false
          ? "Your Portfolia AI password was updated from Account Settings and all other active sessions were signed out."
          : "Your Portfolia AI password was updated from Account Settings.",
    });

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      tokenVersion: user.tokenVersion ?? 0,
    });

    return {
      ok: true,
      token,
      passwordChangedAt: user.passwordChangedAt,
      message: "Password updated successfully.",
    };
  }

  async revokeOtherSessions(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    await sendSecurityAlertEmail({
      to: user.email,
      name: user.name,
      eventTitle: "All other sessions signed out",
      eventDetails:
        "All other active Portfolia AI login sessions were signed out from Account Settings.",
    });

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      tokenVersion: user.tokenVersion,
    });

    return {
      ok: true,
      token,
      message: "All other active sessions have been signed out.",
    };
  }

  async resendVerification(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }
    if (user.emailVerified) {
      return { sent: false, alreadyVerified: true, message: "Email is already verified." };
    }

    const { rawToken, tokenHash } = generateResetToken();
    user.emailVerifyTokenHash = tokenHash;
    user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    try {
      await sendVerificationEmail({
        to: user.email,
        name: user.name,
        verifyToken: rawToken,
        expiresInHours: 24,
      });
    } catch (err) {
      user.emailVerifyTokenHash = null;
      user.emailVerifyExpires = null;
      await user.save();
      console.error("[AuthService] Failed to deliver verification email:", err);
      throw new ServiceUnavailableException({
        error:
          "Unable to deliver verification email right now. Please check email configuration and try again.",
      });
    }

    return {
      sent: true,
      message: "Verification email sent. Please check your inbox.",
    };
  }

  async verifyEmail(rawToken: string) {
    const tokenHash = hashResetToken(rawToken);
    const user = await this.userModel.findOne({
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpires: { $gt: new Date() },
    });

    if (!user || !user.emailVerifyTokenHash) {
      throw new BadRequestException({
        error: "Verification link or token is invalid or has expired.",
      });
    }

    const storedBuf = Buffer.from(user.emailVerifyTokenHash, "utf8");
    const providedBuf = Buffer.from(tokenHash, "utf8");
    if (
      storedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(storedBuf, providedBuf)
    ) {
      throw new BadRequestException({
        error: "Verification link or token is invalid or has expired.",
      });
    }

    user.emailVerified = true;
    user.emailVerifiedAt = new Date();
    user.emailVerifyTokenHash = null;
    user.emailVerifyExpires = null;
    await user.save();

    return { verified: true, email: user.email };
  }

  async requestEmailChange(
    userId: string,
    newEmailRaw: string,
    currentPassword?: string
  ) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const newEmail = newEmailRaw.toLowerCase().trim();
    if (newEmail === user.email) {
      throw new BadRequestException({
        error: "New email must be different from your current email address.",
      });
    }

    if (user.passwordHash) {
      if (!currentPassword) {
        throw new BadRequestException({
          error: "Current password is required to change your email address.",
        });
      }
      const matches = await verifyPassword(currentPassword, user.passwordHash);
      if (!matches) {
        throw new BadRequestException({
          error: "Current password is incorrect.",
        });
      }
    }

    const existing = await this.userModel.findOne({ email: newEmail });
    if (existing) {
      throw new ConflictException({
        error: "An account with this email already exists.",
      });
    }

    const { rawToken, tokenHash } = generateResetToken();
    user.pendingEmail = newEmail;
    user.pendingEmailTokenHash = tokenHash;
    user.pendingEmailExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    try {
      await sendEmailChangeVerification({
        toNewEmail: newEmail,
        name: user.name,
        confirmToken: rawToken,
        expiresInMinutes: 30,
      });
    } catch (err) {
      user.pendingEmail = null;
      user.pendingEmailTokenHash = null;
      user.pendingEmailExpires = null;
      await user.save();
      console.error("[AuthService] Failed to deliver email change confirmation:", err);
      throw new ServiceUnavailableException({
        error:
          "Unable to send confirmation email to the new address right now.",
      });
    }

    await sendSecurityAlertEmail({
      to: user.email,
      name: user.name,
      eventTitle: "Email change requested",
      eventDetails: `A request was made to change your Portfolia AI account email to ${newEmail}. Confirmation is pending from the new address.`,
    });

    return {
      requested: true,
      pendingEmail: newEmail,
      message: `Confirmation link sent to ${newEmail}.`,
    };
  }

  async confirmEmailChange(rawToken: string) {
    const tokenHash = hashResetToken(rawToken);
    const user = await this.userModel.findOne({
      pendingEmailTokenHash: tokenHash,
      pendingEmailExpires: { $gt: new Date() },
    });

    if (!user || !user.pendingEmailTokenHash || !user.pendingEmail) {
      throw new BadRequestException({
        error: "Email confirmation link or token is invalid or has expired.",
      });
    }

    const storedBuf = Buffer.from(user.pendingEmailTokenHash, "utf8");
    const providedBuf = Buffer.from(tokenHash, "utf8");
    if (
      storedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(storedBuf, providedBuf)
    ) {
      throw new BadRequestException({
        error: "Email confirmation link or token is invalid or has expired.",
      });
    }

    const nextEmail = user.pendingEmail;
    const conflict = await this.userModel.findOne({
      email: nextEmail,
      _id: { $ne: user._id },
    });
    if (conflict) {
      throw new ConflictException({
        error: "That email address is already registered to another account.",
      });
    }

    const previousEmail = user.email;
    user.email = nextEmail;
    user.emailVerified = true;
    user.emailVerifiedAt = new Date();
    user.pendingEmail = null;
    user.pendingEmailTokenHash = null;
    user.pendingEmailExpires = null;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    await sendSecurityAlertEmail({
      to: previousEmail,
      name: user.name,
      eventTitle: "Your sign-in email was changed",
      eventDetails: `Your Portfolia AI account email was changed from ${previousEmail} to ${nextEmail}.`,
    });

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      tokenVersion: user.tokenVersion,
    });

    return {
      changed: true,
      email: user.email,
      token,
      message: "Email address updated successfully.",
    };
  }
}
