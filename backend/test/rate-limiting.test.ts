import "reflect-metadata";
import { describe, it, expect, beforeEach } from "vitest";
import { ExecutionContext, HttpException, HttpStatus } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ThrottlerStorageService } from "@nestjs/throttler";
import {
  extractClientIp,
  ProxyThrottlerGuard,
} from "@/common/proxy-throttler.guard";
import { AuthController } from "@/modules/auth/auth.controller";
import { ResumesController } from "@/modules/resumes/resumes.controller";
import { PublicController } from "@/modules/public/public.controller";
import { HealthController } from "@/health.controller";

function createMockExecutionContext(
  handler: (...args: never[]) => unknown,
  controllerClass: new (...args: never[]) => unknown,
  req: Record<string, unknown>
): { context: ExecutionContext; headersSent: Record<string, string | number> } {
  const headersSent: Record<string, string | number> = {};
  const res = {
    setHeader(name: string, value: string | number) {
      headersSent[name] = value;
    },
  };

  const context = {
    getHandler: () => handler,
    getClass: () => controllerClass,
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  } as unknown as ExecutionContext;

  return { context, headersSent };
}

describe("Rate Limiting & Abuse Protection (@nestjs/throttler)", () => {
  let storage: ThrottlerStorageService;
  let guard: ProxyThrottlerGuard;

  beforeEach(async () => {
    storage = new ThrottlerStorageService();
    guard = new ProxyThrottlerGuard(
      [{ name: "default", limit: 2, ttl: 60_000 }],
      storage,
      new Reflector()
    );
    await guard.onModuleInit();
  });

  it("extracts client IPs accurately behind reverse proxies and Cloudflare", () => {
    expect(
      extractClientIp({
        headers: { "cf-connecting-ip": "203.0.113.5", "x-forwarded-for": "10.0.0.1" },
        ip: "127.0.0.1",
      })
    ).toBe("203.0.113.5");

    expect(
      extractClientIp({
        headers: { "x-forwarded-for": "198.51.100.42, 10.0.0.2" },
        ip: "127.0.0.1",
      })
    ).toBe("198.51.100.42");

    expect(
      extractClientIp({
        headers: { "x-real-ip": "192.0.2.9" },
      })
    ).toBe("192.0.2.9");

    expect(
      extractClientIp({
        headers: {},
        socket: { remoteAddress: "::1" },
      })
    ).toBe("::1");
  });

  it("enforces per-route @Throttle limits by client IP and returns HTTP 429 JSON error", async () => {
    const reqIpA = {
      headers: { "x-forwarded-for": "203.0.113.10" },
    };
    const reqIpB = {
      headers: { "x-forwarded-for": "203.0.113.11" },
    };

    const handler = AuthController.prototype.login as unknown as () => unknown;
    // Note: AuthController.login is decorated with limit=10, ttl=60_000;
    // let's test default limit=2 using a generic handler and also test AuthController.register (limit=5)
    class DummyController {
      handle() {}
    }

    const { context: ctxA1, headersSent: h1 } = createMockExecutionContext(
      DummyController.prototype.handle,
      DummyController,
      reqIpA
    );
    expect(await guard.canActivate(ctxA1)).toBe(true);
    expect(h1["X-RateLimit-Limit"]).toBe(2);
    expect(h1["X-RateLimit-Remaining"]).toBe(1);

    const { context: ctxA2 } = createMockExecutionContext(
      DummyController.prototype.handle,
      DummyController,
      reqIpA
    );
    expect(await guard.canActivate(ctxA2)).toBe(true);

    // 3rd request from IP A triggers HTTP 429
    const { context: ctxA3, headersSent: h3 } = createMockExecutionContext(
      DummyController.prototype.handle,
      DummyController,
      reqIpA
    );
    let caught: unknown;
    try {
      await guard.canActivate(ctxA3);
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(HttpException);
    expect((caught as HttpException).getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS
    );
    expect((caught as HttpException).getResponse()).toMatchObject({
      statusCode: 429,
      error: "Too many requests. Please slow down and try again shortly.",
    });
    expect(h3["Retry-After"]).toBeDefined();

    // Independent client IP B still allowed
    const { context: ctxB1 } = createMockExecutionContext(
      DummyController.prototype.handle,
      DummyController,
      reqIpB
    );
    expect(await guard.canActivate(ctxB1)).toBe(true);

    // AuthController.login respects decorator metadata (limit=10)
    const { context: authCtx, headersSent: authHeaders } =
      createMockExecutionContext(handler, AuthController, reqIpB);
    expect(await guard.canActivate(authCtx)).toBe(true);
    expect(authHeaders["X-RateLimit-Limit"]).toBe(10);
  });

  it("attaches explicit @Throttle rules on sensitive auth, upload, and chatbot endpoints", () => {
    const getThrottleMeta = (fn: object) => ({
      limit: Reflect.getMetadata("THROTTLER:LIMITdefault", fn),
      ttl: Reflect.getMetadata("THROTTLER:TTLdefault", fn),
    });

    expect(getThrottleMeta(AuthController.prototype.login)).toEqual({
      limit: 10,
      ttl: 60_000,
    });
    expect(getThrottleMeta(AuthController.prototype.register)).toEqual({
      limit: 5,
      ttl: 60_000,
    });
    expect(getThrottleMeta(AuthController.prototype.forgotPassword)).toEqual({
      limit: 5,
      ttl: 300_000,
    });
    expect(getThrottleMeta(ResumesController.prototype.upload)).toEqual({
      limit: 10,
      ttl: 60_000,
    });
    expect(getThrottleMeta(PublicController.prototype.chatbot)).toEqual({
      limit: 15,
      ttl: 60_000,
    });
    expect(getThrottleMeta(PublicController.prototype.chat)).toEqual({
      limit: 15,
      ttl: 60_000,
    });
    expect(
      Reflect.getMetadata("THROTTLER:SKIPdefault", HealthController)
    ).toBe(true);
  });
});
