import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockRouter = { push: mockPush, refresh: mockRefresh };
const mockSearchParams = new URLSearchParams("template=developer-dark");
const mockApiFetch = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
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
}));

import DashboardPage from "@/app/dashboard/page";
import CreatePage from "@/app/create/page";
import SettingsPage from "@/app/settings/page";
import ForgotPasswordPage from "@/app/forgot-password/page";

describe("Core Studio Pages UI & Confirm Modals", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockRefresh.mockClear();
    mockApiFetch.mockReset();
  });

  it("renders dashboard KPI summary and opens ConfirmModal instead of window.confirm on portfolio delete", async () => {
    const confirmSpy = vi.spyOn(window, "confirm");
    mockApiFetch.mockImplementation((url: string, opts?: RequestInit) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            user: { id: "u-1", name: "Aarav Mehta", email: "aarav@example.com" },
          }),
        });
      }
      if (url === "/api/portfolios") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            portfolios: [
              {
                id: "p-1",
                title: "Aarav Mehta Portfolio",
                slug: "aarav-mehta",
                status: "PUBLISHED",
                isPublic: true,
                templateId: "developer-dark",
                completeness: 92,
                updatedAt: new Date().toISOString(),
                template: { id: "developer-dark", name: "Developer Dark" },
                _count: { analytics: 14, versions: 2 },
              },
            ],
          }),
        });
      }
      if (url === "/api/resumes") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ resumes: [] }),
        });
      }
      if (url === "/api/portfolios/p-1" && opts?.method === "DELETE") {
        return Promise.resolve({ ok: true, json: async () => ({ deleted: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<DashboardPage />);

    expect(await screen.findByText(/Total Portfolios/i)).toBeInTheDocument();
    expect(screen.getByText("Aarav Mehta Portfolio")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Delete Aarav Mehta Portfolio/i })
    );

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Delete Portfolio/i })
    ).toBeInTheDocument();
    expect(confirmSpy).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: /^Delete Portfolio$/i })
    );

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith("/api/portfolios/p-1", {
        method: "DELETE",
      });
    });
    confirmSpy.mockRestore();
  });

  it("renders create page with template badge and 3 creation cards", () => {
    mockApiFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ user: null }),
    });

    render(<CreatePage />);

    expect(screen.getByText(/Template: Developer Dark/i)).toBeInTheDocument();
    expect(screen.getByText(/1\. Upload Existing Resume/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Guided Manual Forms/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. AI-Assisted Flow/i)).toBeInTheDocument();
  });

  it("renders settings page and opens ConfirmModal for resume and account deletion", async () => {
    const confirmSpy = vi.spyOn(window, "confirm");
    mockApiFetch.mockImplementation((url: string, opts?: RequestInit) => {
      if (url === "/api/auth/me" && !opts?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            user: { id: "u-1", name: "Aarav Mehta", email: "aarav@example.com" },
          }),
        });
      }
      if (url === "/api/resumes") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            resumes: [
              {
                id: "r-1",
                originalName: "aarav_resume.pdf",
                fileSize: 20480,
                status: "COMPLETED",
                createdAt: new Date().toISOString(),
              },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ deleted: true }) });
    });

    render(<SettingsPage />);

    expect(await screen.findByText("aarav_resume.pdf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Delete$/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Delete Uploaded Resume/i)).toBeInTheDocument();
    expect(confirmSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /^Cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Delete My Account Permanently/i })
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Delete Account Permanently/i)).toBeInTheDocument();
    expect(confirmSpy).not.toHaveBeenCalled();

    // Pressing Escape closes the accessible modal cleanly
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    confirmSpy.mockRestore();
  });

  it("validates and submits Change Password form and revokes other sessions in SettingsPage", async () => {
    mockApiFetch.mockImplementation((url: string, opts?: RequestInit) => {
      if (url === "/api/auth/me" && !opts?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            user: {
              id: "u-1",
              name: "Aarav Mehta",
              email: "aarav@example.com",
              hasPassword: true,
            },
          }),
        });
      }
      if (url === "/api/resumes") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ resumes: [] }),
        });
      }
      if (url === "/api/auth/change-password") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            ok: true,
            token: "new-token",
            message: "Password updated successfully.",
          }),
        });
      }
      if (url === "/api/auth/logout-all") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            ok: true,
            token: "new-token-2",
            message: "All other active sessions have been signed out.",
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<SettingsPage />);

    const currentPw = (await screen.findByLabelText(
      /^Current Password$/i
    )) as HTMLInputElement;
    const newPw = screen.getByLabelText(/^New Password$/i) as HTMLInputElement;
    const confirmPw = screen.getByLabelText(
      /^Confirm New Password$/i
    ) as HTMLInputElement;

    // Eye toggle reveals new password
    fireEvent.click(screen.getByRole("button", { name: /Show new password/i }));
    expect(newPw).toHaveAttribute("type", "text");

    // Mismatch shows inline alert without API call
    fireEvent.change(currentPw, { target: { value: "OldPass123!" } });
    fireEvent.change(newPw, { target: { value: "NewPass1234!" } });
    fireEvent.change(confirmPw, { target: { value: "Mismatch123!" } });
    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /New passwords do not match/i
    );

    // Matching passwords submit cleanly
    fireEvent.change(confirmPw, { target: { value: "NewPass1234!" } });
    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        "/api/auth/change-password",
        expect.objectContaining({
          method: "POST",
        })
      );
    });
    expect(
      await screen.findByText(/Password updated successfully\./i)
    ).toBeInTheDocument();
    expect(currentPw.value).toBe("");
    expect(newPw.value).toBe("");
    expect(confirmPw.value).toBe("");

    // Revoke other active sessions flow
    fireEvent.click(
      screen.getByRole("button", { name: /Sign out all other sessions/i })
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Sign Out Other Sessions/i })
    );

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith("/api/auth/logout-all", {
        method: "POST",
      });
    });
    expect(
      await screen.findByText(
        /All other active sessions have been signed out\./i
      )
    ).toBeInTheDocument();
  });

  it("renders forgot-password flow with email delivery step, no dev token autofill, and password eye toggle", async () => {
    mockApiFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message:
          "If an account exists for that email, a password reset link has been sent to your inbox.",
      }),
    });

    render(<ForgotPasswordPage />);

    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "aarav@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));

    expect(await screen.findByText("Step 2 of 2")).toBeInTheDocument();
    const tokenInput = screen.getByPlaceholderText(
      /Paste the token from your email/i
    ) as HTMLInputElement;
    expect(tokenInput.value).toBe("");

    const newPassInput = screen.getByPlaceholderText(
      /Create a new password \(min\. 8 characters\)/i
    );
    expect(newPassInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: /Show password/i }));
    expect(newPassInput).toHaveAttribute("type", "text");
  });

  it("disables action buttons while API request is pending to prevent duplicate calls", async () => {
    let resolveDup!: (val: unknown) => void;
    const dupPromise = new Promise((r) => {
      resolveDup = r;
    });
    let duplicateCalls = 0;

    mockApiFetch.mockImplementation((url: string, opts?: RequestInit) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            user: { id: "u-1", name: "Aarav Mehta", email: "aarav@example.com" },
          }),
        });
      }
      if (url === "/api/portfolios") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            portfolios: [
              {
                id: "p-1",
                title: "Aarav Mehta Portfolio",
                slug: "aarav-mehta",
                status: "PUBLISHED",
                isPublic: true,
                templateId: "developer-dark",
                completeness: 92,
                updatedAt: new Date().toISOString(),
                template: { id: "developer-dark", name: "Developer Dark" },
                _count: { analytics: 14, versions: 2 },
              },
            ],
          }),
        });
      }
      if (url === "/api/resumes") {
        return Promise.resolve({ ok: true, json: async () => ({ resumes: [] }) });
      }
      if (url === "/api/portfolios/p-1/duplicate" && opts?.method === "POST") {
        duplicateCalls += 1;
        return dupPromise;
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<DashboardPage />);

    const dupBtn = await screen.findByRole("button", {
      name: /Duplicate Aarav Mehta Portfolio/i,
    });
    expect(dupBtn).not.toBeDisabled();

    // Rapidly click twice while API call is pending
    fireEvent.click(dupBtn);
    expect(dupBtn).toBeDisabled();
    fireEvent.click(dupBtn);
    expect(duplicateCalls).toBe(1);

    resolveDup({ ok: true, json: async () => ({ portfolio: { id: "p-2" } }) });
    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: /Duplicate Aarav Mehta Portfolio/i,
        })
      ).not.toBeDisabled();
    });
  });
});
