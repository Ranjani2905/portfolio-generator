import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockRouter = { push: mockPush, refresh: mockRefresh };
const mockSearchParams = new URLSearchParams("template=developer-dark");
const mockApiFetch = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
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

import LoginPage from "@/app/login/page";
import SignupPage from "@/app/signup/page";

describe("Login & Signup Pages UI", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockRefresh.mockClear();
    mockApiFetch.mockReset();
    mockApiFetch.mockImplementation((url: string) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({ ok: false, json: async () => ({ user: null }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ user: { id: "u-1" } }) });
    });
  });

  it("renders login page with placeholders, password eye toggle, and without Try Demo button", async () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Sign in to Portfolia AI/i })
    ).toBeInTheDocument();

    const emailInput = screen.getByPlaceholderText("name@example.com");
    const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute("type", "password");

    // Ensure demo account CTA is removed
    expect(screen.queryByText(/Try Demo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/demo@portfolia\.ai/i)).not.toBeInTheDocument();

    // Eye toggle reveals and hides password
    const eyeBtn = screen.getByRole("button", { name: /Show password/i });
    fireEvent.click(eyeBtn);
    expect(passwordInput).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: /Hide password/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Hide password/i }));
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.change(emailInput, { target: { value: "alex@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "Secret123!" } });
    fireEvent.click(screen.getByRole("button", { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("renders signup page with placeholders, password eye toggle, and template redirect", async () => {
    render(<SignupPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Create your Portfolia AI account/i,
      })
    ).toBeInTheDocument();

    const nameInput = screen.getByPlaceholderText(
      /Enter your full name \(e\.g\. Alex Morgan\)/i
    );
    const emailInput = screen.getByPlaceholderText(
      /Enter your email \(e\.g\. you@example\.com\)/i
    );
    const passwordInput = screen.getByPlaceholderText(
      /Create a password \(min\. 8 characters\)/i
    );

    expect(passwordInput).toHaveAttribute("type", "password");

    const eyeBtn = screen.getByRole("button", { name: /Show password/i });
    fireEvent.click(eyeBtn);
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.change(nameInput, { target: { value: "Alex Morgan" } });
    fireEvent.change(emailInput, { target: { value: "alex@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "StrongPass123" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Create Account & Continue/i })
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/create?template=developer-dark");
    });
  });
});
