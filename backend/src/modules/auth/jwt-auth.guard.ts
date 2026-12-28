import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import type { Request } from "express";
import {
  extractTokenFromRequest,
  verifySessionToken,
} from "@/common/auth-helpers";
import { User, UserDocument } from "@/schemas/user.schema";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  hasPassword?: boolean;
  emailVerified?: boolean;
  pendingEmail?: string | null;
  passwordChangedAt?: Date | null;
  createdAt?: Date;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractTokenFromRequest(req);
    if (!token) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const session = await verifySessionToken(token);
    if (!session) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const user = await this.userModel
      .findById(session.userId)
      .select(
        "email name avatarUrl passwordHash emailVerified pendingEmail tokenVersion passwordChangedAt createdAt"
      );
    if (!user || (user.tokenVersion ?? 0) !== session.tokenVersion) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl ?? null,
      hasPassword: Boolean(user.passwordHash),
      emailVerified: Boolean(user.emailVerified),
      pendingEmail: user.pendingEmail ?? null,
      passwordChangedAt: user.passwordChangedAt ?? null,
      createdAt: user.createdAt,
    };
    return true;
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractTokenFromRequest(req);
    if (!token) return true;

    const session = await verifySessionToken(token);
    if (!session) return true;

    const user = await this.userModel
      .findById(session.userId)
      .select(
        "email name avatarUrl passwordHash emailVerified pendingEmail tokenVersion passwordChangedAt createdAt"
      );
    if (user && (user.tokenVersion ?? 0) === session.tokenVersion) {
      req.user = {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl ?? null,
        hasPassword: Boolean(user.passwordHash),
        emailVerified: Boolean(user.emailVerified),
        pendingEmail: user.pendingEmail ?? null,
        passwordChangedAt: user.passwordChangedAt ?? null,
        createdAt: user.createdAt,
      };
    }
    return true;
  }
}
