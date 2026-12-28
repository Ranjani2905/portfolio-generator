import { describe, it, expect, vi } from "vitest";
import { BadRequestException, UnauthorizedException } from "@nestjs/common";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "@/common/auth-helpers";
import { AuthService } from "@/modules/auth/auth.service";
import { JwtAuthGuard } from "@/modules/auth/jwt-auth.guard";

describe("Change Password & Session Token Versioning", () => {
  function buildMockAuthService(userRecord: Record<string, unknown>) {
    const mockUserModel = {
      findById: vi.fn(async (id: string) =>
        id === String(userRecord._id) ? userRecord : null
      ),
    };
    const noopModel = {};
    return new AuthService(
      mockUserModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never,
      noopModel as never
    );
  }

  it("validates current password, updates passwordHash, increments tokenVersion, and returns new token", async () => {
    const oldHash = await hashPassword("OldSecret123!");
    const userRecord = {
      _id: "user-1",
      email: "alex@example.com",
      name: "Alex",
      passwordHash: oldHash,
      tokenVersion: 0,
      passwordChangedAt: null as Date | null,
      save: vi.fn(async () => {}),
    };

    const authService = buildMockAuthService(userRecord);

    await expect(
      authService.changePassword("user-1", {
        currentPassword: "WrongPassword",
        newPassword: "NewStrongPassword123!",
      })
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      authService.changePassword("user-1", {
        currentPassword: "OldSecret123!",
        newPassword: "OldSecret123!",
      })
    ).rejects.toBeInstanceOf(BadRequestException);

    const res = await authService.changePassword("user-1", {
      currentPassword: "OldSecret123!",
      newPassword: "NewStrongPassword123!",
      revokeOtherSessions: true,
    });

    expect(res.ok).toBe(true);
    expect(userRecord.tokenVersion).toBe(1);
    expect(userRecord.passwordChangedAt).toBeInstanceOf(Date);
    expect(
      await verifyPassword("NewStrongPassword123!", userRecord.passwordHash)
    ).toBe(true);

    const decoded = await verifySessionToken(res.token);
    expect(decoded?.tokenVersion).toBe(1);
  }, 15000);

  it("revokes other active sessions by incrementing tokenVersion and rejects stale JWTs in JwtAuthGuard", async () => {
    const userRecord = {
      _id: "user-2",
      email: "siva@example.com",
      name: "Siva",
      passwordHash: "hashed",
      tokenVersion: 0,
      save: vi.fn(async () => {}),
    };

    const authService = buildMockAuthService(userRecord);
    const oldToken = await createSessionToken({
      userId: "user-2",
      email: "siva@example.com",
      tokenVersion: 0,
    });

    const revokeResult = await authService.revokeOtherSessions("user-2");
    expect(revokeResult.ok).toBe(true);
    expect(userRecord.tokenVersion).toBe(1);

    const guard = new JwtAuthGuard({
      findById: () => ({
        select: async () => userRecord,
      }),
    } as never);

    const makeContext = (token: string) =>
      ({
        switchToHttp: () => ({
          getRequest: () => ({
            headers: { authorization: `Bearer ${token}` },
            cookies: {},
          }),
        }),
      }) as never;

    await expect(guard.canActivate(makeContext(oldToken))).rejects.toBeInstanceOf(
      UnauthorizedException
    );

    const allowed = await guard.canActivate(makeContext(revokeResult.token));
    expect(allowed).toBe(true);
  });
});
