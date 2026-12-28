import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { Throttle } from "@nestjs/throttler";
import { z } from "zod";
import { AuthService } from "./auth.service";
import {
  clearSessionCookie,
  setSessionCookie,
} from "@/common/auth-helpers";
import {
  AuthenticatedRequest,
  JwtAuthGuard,
} from "./jwt-auth.guard";

const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

const LoginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

const ForgotSchema = z.object({
  email: z.string().trim().email(),
});

const ResetSchema = z.object({
  token: z.string().trim().min(16, "Reset token is invalid").max(256),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().max(128).optional(),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128),
  revokeOtherSessions: z.boolean().optional(),
});

const TokenOnlySchema = z.object({
  token: z.string().trim().min(16, "Token is invalid").max(256),
});

const ChangeEmailSchema = z.object({
  newEmail: z.string().trim().email("Please enter a valid email address"),
  currentPassword: z.string().max(128).optional(),
});

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }
    const result = await this.authService.register(parsed.data);
    setSessionCookie(res, result.token);
    return result;
  }

  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid credentials",
      });
    }
    const result = await this.authService.login(parsed.data);
    setSessionCookie(res, result.token);
    return result;
  }

  @Post("logout")
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    clearSessionCookie(res);
    return { ok: true };
  }

  @Post("logout-all")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async logoutAll(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.revokeOtherSessions(req.user!.id);
    setSessionCookie(res, result.token);
    return result;
  }

  @Post("change-password")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = ChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid password input",
      });
    }
    const result = await this.authService.changePassword(
      req.user!.id,
      parsed.data
    );
    setSessionCookie(res, result.token);
    return result;
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() req: AuthenticatedRequest) {
    return { user: req.user };
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  async updateMe(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }
    const user = await this.authService.updateName(req.user!.id, parsed.data.name);
    return { user };
  }

  @Delete("me")
  @UseGuards(JwtAuthGuard)
  async deleteMe(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.deleteAccount(req.user!.id);
    clearSessionCookie(res);
    return result;
  }

  @Post("forgot-password")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 300_000 } })
  async forgotPassword(@Body() body: Record<string, unknown>) {
    if (body && "token" in body && "password" in body) {
      const parsedReset = ResetSchema.safeParse(body);
      if (!parsedReset.success) {
        throw new BadRequestException({
          error:
            parsedReset.error.errors[0]?.message || "Invalid reset payload",
        });
      }
      return this.authService.resetPassword(
        parsedReset.data.token,
        parsedReset.data.password
      );
    }

    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Valid email is required." });
    }
    return this.authService.forgotPassword(parsed.data.email);
  }

  @Post("verify-email")
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  async verifyEmail(@Body() body: unknown) {
    const parsed = TokenOnlySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid verification token",
      });
    }
    return this.authService.verifyEmail(parsed.data.token);
  }

  @Post("resend-verification")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 300_000 } })
  async resendVerification(@Req() req: AuthenticatedRequest) {
    return this.authService.resendVerification(req.user!.id);
  }

  @Post("change-email")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 300_000 } })
  async changeEmail(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = ChangeEmailSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid email input",
      });
    }
    return this.authService.requestEmailChange(
      req.user!.id,
      parsed.data.newEmail,
      parsed.data.currentPassword
    );
  }

  @Post("confirm-email-change")
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  async confirmEmailChange(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = TokenOnlySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: parsed.error.errors[0]?.message || "Invalid confirmation token",
      });
    }
    const result = await this.authService.confirmEmailChange(parsed.data.token);
    setSessionCookie(res, result.token);
    return result;
  }
}
