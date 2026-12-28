import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ServiceUnavailableException, BadRequestException } from "@nestjs/common";
import {
  RESET_TOKEN_TTL_MS,
  generateResetToken,
  hashResetToken,
  verifyPassword,
} from "@/common/auth-helpers";
import { sendPasswordResetEmail } from "@/common/email-service";
import { AuthService } from "@/modules/auth/auth.service";

describe("Hashed Password Reset Tokens & Resend Email Delivery", () => {
  const originalKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;
  const originalFrontend = process.env.FRONTEND_URL;

  beforeEach(() => {
    process.env.RESEND_API_KEY = "re_test_mock_key";
    process.env.RESEND_FROM_EMAIL = "Portfolia AI <onboarding@resend.dev>";
    process.env.FRONTEND_URL = "https://portfolia.example.com";
  });

  afterEach(() => {
    process.env.RESEND_API_KEY = originalKey;
    process.env.RESEND_FROM_EMAIL = originalFrom;
    process.env.FRONTEND_URL = originalFrontend;
    vi.restoreAllMocks();
  });

  it("generates high-entropy tokens and deterministic SHA-256 hashes with 15m TTL", () => {
    expect(RESET_TOKEN_TTL_MS).toBe(15 * 60 * 1000);
    const { rawToken, tokenHash } = generateResetToken();
    expect(rawToken).toHaveLength(64);
    expect(tokenHash).toHaveLength(64);
    expect(tokenHash).not.toBe(rawToken);
    expect(hashResetToken(`  ${rawToken}  `)).toBe(tokenHash);
  });

  it("sends HTML + text password reset email via Resend API with reset link", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "email_123" }),
    } as Response);

    const result = await sendPasswordResetEmail({
      to: "alex@example.com",
      name: "Alex <Dev>",
      resetToken: "abc123token",
      expiresInMinutes: 15,
    });

    expect(result).toEqual({ id: "email_123", provider: "resend" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      "Bearer re_test_mock_key"
    );

    const payload = JSON.parse(String(init?.body));
    expect(payload.to).toEqual(["alex@example.com"]);
    expect(payload.html).toContain(
      "https://portfolia.example.com/forgot-password?token=abc123token"
    );
    expect(payload.html).toContain("Alex &lt;Dev&gt;");
    expect(payload.text).toContain("abc123token");
  });

  it("stores only resetTokenHash, never returns devResetToken, and resets password with raw token", async () => {
    let sentToken = "";
    vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
      const payload = JSON.parse(String(init?.body));
      const match = String(payload.text).match(/Reset token:\s*(\S+)/);
      sentToken = match?.[1] || "";
      return {
        ok: true,
        json: async () => ({ id: "email_456" }),
      } as Response;
    });

    const userRecord: {
      email: string;
      name: string;
      passwordHash: string | null;
      resetTokenHash: string | null;
      resetExpires: Date | null;
      save: () => Promise<void>;
    } = {
      email: "user@example.com",
      name: "Ranjani",
      passwordHash: null,
      resetTokenHash: null,
      resetExpires: null,
      save: vi.fn(async () => {}),
    };

    const mockUserModel = {
      findOne: vi.fn(async (query: Record<string, unknown>) => {
        if (query.email === userRecord.email) return userRecord;
        if (
          query.resetTokenHash &&
          query.resetTokenHash === userRecord.resetTokenHash &&
          userRecord.resetExpires &&
          userRecord.resetExpires.getTime() > Date.now()
        ) {
          return userRecord;
        }
        return null;
      }),
    };

    const noopModel = {};
    const authService = new AuthService(
      mockUserModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never
    );

    const forgotResponse = await authService.forgotPassword("USER@example.com");
    expect(forgotResponse).not.toHaveProperty("devResetToken");
    expect(forgotResponse.message).toContain("reset link");
    expect(sentToken).toHaveLength(64);
    expect(userRecord.resetTokenHash).toBe(hashResetToken(sentToken));
    expect(userRecord.resetTokenHash).not.toBe(sentToken);
    expect(userRecord.resetExpires).toBeInstanceOf(Date);
    expect(
      userRecord.resetExpires!.getTime() - Date.now()
    ).toBeLessThanOrEqual(RESET_TOKEN_TTL_MS + 1000);

    // Wrong token is rejected
    await expect(
      authService.resetPassword("0".repeat(64), "NewStrongPass123!")
    ).rejects.toBeInstanceOf(BadRequestException);

    // Valid raw token succeeds and clears stored hash
    const resetResult = await authService.resetPassword(
      sentToken,
      "NewStrongPass123!"
    );
    expect(resetResult).toEqual({ reset: true });
    expect(userRecord.resetTokenHash).toBeNull();
    expect(userRecord.resetExpires).toBeNull();
    expect(
      await verifyPassword("NewStrongPass123!", userRecord.passwordHash!)
    ).toBe(true);
  });

  it("clears resetTokenHash and throws ServiceUnavailableException if Resend fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({ message: "Invalid sender" }),
    } as Response);

    const userRecord = {
      email: "user@example.com",
      name: "Ranjani",
      resetTokenHash: null as string | null,
      resetExpires: null as Date | null,
      save: vi.fn(async () => {}),
    };

    const mockUserModel = {
      findOne: vi.fn(async () => userRecord),
    };
    const noopModel = {};
    const authService = new AuthService(
      mockUserModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never
    );

    await expect(
      authService.forgotPassword("user@example.com")
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(userRecord.resetTokenHash).toBeNull();
    expect(userRecord.resetExpires).toBeNull();
  });
});
