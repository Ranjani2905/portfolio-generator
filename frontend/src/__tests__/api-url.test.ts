import { describe, it, expect, afterEach } from "vitest";
import { getApiBaseUrl } from "@/lib/api";

describe("API Base URL Resolution (Local vs Vercel)", () => {
  const origPublic = process.env.NEXT_PUBLIC_API_URL;
  const origInternal = process.env.BACKEND_INTERNAL_URL;
  const origVercel = process.env.VERCEL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_API_URL = origPublic;
    process.env.BACKEND_INTERNAL_URL = origInternal;
    process.env.VERCEL = origVercel;
    window.history.replaceState({}, "", "http://localhost:3000/");
  });

  it("uses localhost:4000 when running on localhost in browser", () => {
    process.env.NEXT_PUBLIC_API_URL = "";
    expect(getApiBaseUrl()).toBe("http://localhost:4000");
  });

  it("uses Vercel backend URL on non-localhost browser origins even if NEXT_PUBLIC_API_URL is unset or localhost", () => {
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: {
        location: { hostname: "frontend-omega-sable-15.vercel.app" },
      },
      configurable: true,
    });

    try {
      process.env.NEXT_PUBLIC_API_URL = "http://localhost:4000";
      expect(getApiBaseUrl()).toBe("https://backend-alpha-gules-67.vercel.app");

      process.env.NEXT_PUBLIC_API_URL = "https://custom-api.example.com/";
      expect(getApiBaseUrl()).toBe("https://custom-api.example.com");
    } finally {
      Object.defineProperty(globalThis, "window", {
        value: originalWindow,
        configurable: true,
      });
    }
  });
});
