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
  token: z.string().min(16),
  password: z.string().min(8).max(128),
});

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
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
}
