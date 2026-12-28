import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { hashResetToken, hashPassword } from "@/common/auth-helpers";
import {
  sendEmailChangeVerification,
  sendPortfolioContactEmail,
  sendSecurityAlertEmail,
  sendVerificationEmail,
} from "@/common/email-service";
import { AuthService } from "@/modules/auth/auth.service";
import { PublicController } from "@/modules/public/public.controller";

describe("Necessary Transactional Email Flows", () => {
  const originalKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;
  const originalFrontend = process.env.FRONTEND_URL;

  beforeEach(() => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM_EMAIL = "Portfolia AI <onboarding@resend.dev>";
    process.env.FRONTEND_URL = "https://portfolia.example.com";
  });

  afterEach(() => {
    process.env.RESEND_API_KEY = originalKey;
    process.env.RESEND_FROM_EMAIL = originalFrom;
    process.env.FRONTEND_URL = originalFrontend;
    vi.restoreAllMocks();
  });

  it("sends signup verification, email-change confirmation, security alert, and portfolio contact emails", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ id: "email_ok" }),
    } as Response);

    await sendVerificationEmail({
      to: "newuser@example.com",
      name: "Siva",
      verifyToken: "verify_tok_123",
    });
    await sendEmailChangeVerification({
      toNewEmail: "newaddr@example.com",
      name: "Siva",
      confirmToken: "change_tok_456",
    });
    await sendSecurityAlertEmail({
      to: "siva@example.com",
      name: "Siva",
      eventTitle: "Your password was changed",
      eventDetails: "Password updated from settings.",
    });
    await sendPortfolioContactEmail({
      toOwnerEmail: "owner@example.com",
      ownerName: "Owner",
      portfolioTitle: "Owner Portfolio",
      portfolioSlug: "owner",
      senderName: "Recruiter",
      senderEmail: "recruiter@company.com",
      subject: "Senior Role",
      message: "Would love to connect about an engineering role.",
    });

    expect(fetchSpy).toHaveBeenCalledTimes(4);
    const contactPayload = JSON.parse(String(fetchSpy.mock.calls[3]?.[1]?.body));
    expect(contactPayload.to).toEqual(["owner@example.com"]);
    expect(contactPayload.reply_to).toBe("recruiter@company.com");
    expect(contactPayload.html).toContain("Recruiter");
  });

  it("skips security alert cleanly when RESEND_API_KEY is unset", async () => {
    process.env.RESEND_API_KEY = "";
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await sendSecurityAlertEmail({
      to: "siva@example.com",
      eventTitle: "Test",
      eventDetails: "Details",
    });
    expect(result).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("verifies email and confirms email address change end-to-end", async () => {
    let sentVerifyToken = "";
    let sentChangeToken = "";

    vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
      const payload = JSON.parse(String(init?.body));
      const text = String(payload.text || "");
      const vMatch = text.match(/Verification token:\s*(\S+)/);
      if (vMatch) sentVerifyToken = vMatch[1];
      const cMatch = text.match(/Confirmation token:\s*(\S+)/);
      if (cMatch) sentChangeToken = cMatch[1];
      return {
        ok: true,
        json: async () => ({ id: "email_id" }),
      } as Response;
    });

    const pwHash = await hashPassword("Password123!");
    const userRecord: Record<string, unknown> = {
      _id: "user-10",
      email: "old@example.com",
      name: "Alex",
      passwordHash: pwHash,
      emailVerified: false,
      emailVerifiedAt: null,
      emailVerifyTokenHash: null,
      emailVerifyExpires: null,
      pendingEmail: null,
      pendingEmailTokenHash: null,
      pendingEmailExpires: null,
      tokenVersion: 0,
      save: vi.fn(async () => {}),
    };

    const mockUserModel = {
      findById: vi.fn(async (id: string) => (id === "user-10" ? userRecord : null)),
      findOne: vi.fn(async (query: Record<string, unknown>) => {
        if (
          query.emailVerifyTokenHash &&
          query.emailVerifyTokenHash === userRecord.emailVerifyTokenHash
        ) {
          return userRecord;
        }
        if (
          query.pendingEmailTokenHash &&
          query.pendingEmailTokenHash === userRecord.pendingEmailTokenHash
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

    const resendRes = await authService.resendVerification("user-10");
    expect(resendRes.sent).toBe(true);
    expect(userRecord.emailVerifyTokenHash).toBe(hashResetToken(sentVerifyToken));

    const verifiedRes = await authService.verifyEmail(sentVerifyToken);
    expect(verifiedRes.verified).toBe(true);
    expect(userRecord.emailVerified).toBe(true);

    const changeReq = await authService.requestEmailChange(
      "user-10",
      "new@example.com",
      "Password123!"
    );
    expect(changeReq.requested).toBe(true);
    expect(userRecord.pendingEmail).toBe("new@example.com");
    expect(userRecord.pendingEmailTokenHash).toBe(
      hashResetToken(sentChangeToken)
    );

    const confirmRes = await authService.confirmEmailChange(sentChangeToken);
    expect(confirmRes.changed).toBe(true);
    expect(confirmRes.email).toBe("new@example.com");
    expect(userRecord.email).toBe("new@example.com");
    expect(userRecord.tokenVersion).toBe(1);
  });

  it("delivers public portfolio contact inquiry to owner without exposing owner email", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "contact_email_1" }),
    } as Response);

    const portfolioModel = {
      findOne: vi.fn(async () => ({
        _id: "p-1",
        userId: "u-1",
        title: "Aarav Portfolio",
        slug: "aarav",
        status: "PUBLISHED",
        isPublic: true,
      })),
    };
    const analyticsModel = {
      create: vi.fn(async () => ({})),
    };
    const userModel = {
      findById: vi.fn(() => ({
        select: async () => ({ email: "private-owner@example.com", name: "Aarav" }),
      })),
    };

    const controller = new PublicController(
      portfolioModel as never,
      analyticsModel as never,
      userModel as never
    );

    const result = await controller.sendContactMessage("aarav", {
      senderName: "Maya",
      senderEmail: "maya@studio.com",
      subject: "Frontend Lead Role",
      message: "Hello, we loved your portfolio and would like to chat!",
    });

    expect(result.sent).toBe(true);
    expect(JSON.stringify(result)).not.toContain("private-owner@example.com");
    expect(analyticsModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: "CONTACT_CLICK",
        targetItem: "contact_form",
      })
    );
  });
});
