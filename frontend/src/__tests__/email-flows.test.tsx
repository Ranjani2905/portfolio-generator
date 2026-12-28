import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockRouter = { push: mockPush, refresh: mockRefresh };
let mockSearchParams = new URLSearchParams("token=verify_token_abc123456");
const mockApiFetch = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/verify-email",
  useRouter: () => mockRouter,
  useSearchParams: () => mockSearchParams,
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/api", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
  resolveAssetUrl: (u: string) => u,
}));

import VerifyEmailPage from "@/app/verify-email/page";
import SettingsPage from "@/app/settings/page";
import { PublicPortfolioClient } from "@/components/PublicPortfolioClient";
import {
  SAMPLE_PORTFOLIO_DATA,
  TEMPLATES_CATALOG,
} from "@/lib/templates-catalog";

describe("Email Verification, Email Change & Public Contact UI", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockRefresh.mockClear();
    mockApiFetch.mockReset();
    mockSearchParams = new URLSearchParams("token=verify_token_abc123456");
  });

  it("auto-verifies email token on /verify-email", async () => {
    mockApiFetch.mockImplementation((url: string) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({ ok: false, json: async () => ({ user: null }) });
      }
      if (url === "/api/auth/verify-email") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ verified: true, email: "alex@example.com" }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<VerifyEmailPage />);

    expect(
      await screen.findByText(/Email address alex@example\.com has been verified\./i)
    ).toBeInTheDocument();
  });

  it("allows unverified user to resend verification and request email change in SettingsPage", async () => {
    mockApiFetch.mockImplementation((url: string, opts?: RequestInit) => {
      if (url === "/api/auth/me" && !opts?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            user: {
              id: "u-1",
              name: "Aarav Mehta",
              email: "aarav@example.com",
              emailVerified: false,
              hasPassword: true,
            },
          }),
        });
      }
      if (url === "/api/resumes") {
        return Promise.resolve({ ok: true, json: async () => ({ resumes: [] }) });
      }
      if (url === "/api/auth/resend-verification") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ sent: true, message: "Verification email sent." }),
        });
      }
      if (url === "/api/auth/change-email") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            requested: true,
            pendingEmail: "aarav.new@example.com",
            message: "Confirmation link sent to aarav.new@example.com.",
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<SettingsPage />);

    const resendBtn = await screen.findByRole("button", {
      name: /Resend verification email/i,
    });
    fireEvent.click(resendBtn);
    expect(
      await screen.findByText(/Verification email sent\./i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Change email/i }));
    fireEvent.change(screen.getByLabelText(/New email address/i), {
      target: { value: "aarav.new@example.com" },
    });
    fireEvent.change(
      screen.getByLabelText(/Confirm current password for email change/i),
      { target: { value: "Secret123!" } }
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Send Email Confirmation/i })
    );

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        "/api/auth/change-email",
        expect.objectContaining({ method: "POST" })
      );
    });
    expect(
      await screen.findByText(/Confirmation link sent to aarav\.new@example\.com\./i)
    ).toBeInTheDocument();
  });

  it("submits visitor inquiry from PublicPortfolioClient contact modal", async () => {
    mockApiFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        sent: true,
        message: "Your message has been delivered to the portfolio owner.",
      }),
    });

    render(
      <PublicPortfolioClient
        slug="aarav-mehta"
        templateId="minimal-professional"
        data={SAMPLE_PORTFOLIO_DATA}
        settings={TEMPLATES_CATALOG[0].defaultConfig}
        showResumeDownload={false}
        enableChatbot={false}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Contact Aarav/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Your name"), {
      target: { value: "Maya" },
    });
    fireEvent.change(screen.getByPlaceholderText("Your email address"), {
      target: { value: "maya@company.com" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(/Subject/i),
      { target: { value: "Engineering Role" } }
    );
    fireEvent.change(screen.getByPlaceholderText(/Write your message/i), {
      target: { value: "Hi Aarav, we would love to discuss an opportunity." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        "/api/public/portfolios/aarav-mehta/contact",
        expect.objectContaining({ method: "POST" })
      );
    });
    expect(
      await screen.findByText(/Your message has been delivered to the portfolio owner\./i)
    ).toBeInTheDocument();
  });
});
