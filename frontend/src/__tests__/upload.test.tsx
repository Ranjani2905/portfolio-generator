import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/resumes/upload",
  useRouter: () => ({ push: mockPush, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams("template=developer-dark"),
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
  apiFetch: vi.fn((url: string) => {
    if (url === "/api/auth/me") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          user: { id: "u-1", name: "Aarav", email: "aarav@example.com" },
        }),
      });
    }
    if (url === "/api/portfolios") {
      return Promise.resolve({
        ok: true,
        json: async () => ({ portfolios: [] }),
      });
    }
    return Promise.resolve({ ok: true, json: async () => ({}) });
  }),
}));

import ResumeUploadPage from "@/app/resumes/upload/page";

describe("Resume Upload Page UI & Interactions", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders upgraded workspace, template badge, guidance sidebar, and backdrop doodles", async () => {
    const { container } = render(<ResumeUploadPage />);

    expect(
      await screen.findByRole("heading", { level: 1 })
    ).toHaveTextContent(/Upload & Transform Your Resume/i);
    expect(screen.getByText(/Template: Developer Dark/i)).toBeInTheDocument();
    expect(screen.getByText(/What Happens Next/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Output Preview/i)).toBeInTheDocument();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(10);
  });

  it("handles file selection, removal, and consent gating for submit", async () => {
    const { container } = render(<ResumeUploadPage />);

    const submitBtn = await screen.findByRole("button", {
      name: /Process Resume & Continue/i,
    });
    expect(submitBtn).toBeDisabled();

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    expect(fileInput).toBeTruthy();

    const mockFile = new File(["resume-bytes"], "aarav_resume.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    expect(await screen.findByText("aarav_resume.pdf")).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();

    const consentCheckbox = screen.getByRole("checkbox");
    fireEvent.click(consentCheckbox);
    expect(submitBtn).toBeEnabled();

    const removeBtn = screen.getByRole("button", {
      name: /Remove selected file/i,
    });
    fireEvent.click(removeBtn);
    await waitFor(() => {
      expect(screen.queryByText("aarav_resume.pdf")).not.toBeInTheDocument();
    });
    expect(submitBtn).toBeDisabled();
  });
});
