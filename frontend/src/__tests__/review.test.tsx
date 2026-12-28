import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  SAMPLE_PORTFOLIO_DATA,
  TEMPLATES_CATALOG,
} from "@/lib/templates-catalog";

const mockPush = vi.fn();
const mockRouter = { push: mockPush, refresh: vi.fn() };
const mockParams = { id: "6b17c0cd7c057e1aadd5f4e3" };

vi.mock("next/navigation", () => ({
  useParams: () => mockParams,
  usePathname: () => "/portfolios/6b17c0cd7c057e1aadd5f4e3/review",
  useRouter: () => mockRouter,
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
    if (url === "/api/portfolios/6b17c0cd7c057e1aadd5f4e3") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          portfolio: {
            id: "6b17c0cd7c057e1aadd5f4e3",
            title: "Aarav Mehta — Senior Full-Stack Engineer",
            targetRole: "Full-Stack Developer",
            contentJson: JSON.stringify(SAMPLE_PORTFOLIO_DATA),
            settingsJson: JSON.stringify(TEMPLATES_CATALOG[0].defaultConfig),
            resume: {
              extractions: [
                {
                  rawText: "Aarav Mehta\nSenior Full-Stack Engineer",
                  atsFeedback: JSON.stringify({
                    score: 92,
                    checks: [
                      {
                        label: "Contact Info Present",
                        passed: true,
                        advice: "Email and location detected.",
                      },
                    ],
                  }),
                },
              ],
            },
          },
        }),
      });
    }
    if (url === "/api/ai/improve-content") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          suggestion: "Polished portfolio summary grounded in real achievements.",
        }),
      });
    }
    return Promise.resolve({ ok: true, json: async () => ({}) });
  }),
}));

import PortfolioReviewPage from "@/app/portfolios/[id]/review/page";

describe("Portfolio Review Page UI & Interactions", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders upgraded review studio, backdrop doodles, quick nav, and intelligence rail", async () => {
    const { container } = render(<PortfolioReviewPage />);

    expect(
      await screen.findByRole("heading", { level: 1 })
    ).toHaveTextContent(/Review & Refine Your Portfolio Data/i);

    expect(screen.getByText(/Portfolio Completeness/i)).toBeInTheDocument();
    expect(screen.getByText(/ATS Compatibility/i)).toBeInTheDocument();
    expect(screen.getByText(/Original Extracted Text/i)).toBeInTheDocument();
    expect(screen.getByText("92%")).toBeInTheDocument();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(15);
  });

  it("adds a skill and opens/accepts an AI writing suggestion modal", async () => {
    render(<PortfolioReviewPage />);

    const skillInput = await screen.findByPlaceholderText(
      /Add a skill \(e\.g\. React, PostgreSQL\)/i
    );
    fireEvent.change(skillInput, { target: { value: "GraphQL" } });
    fireEvent.keyDown(skillInput, { key: "Enter", code: "Enter" });
    expect(screen.getByText("GraphQL")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Improve Writing/i }));
    expect(
      await screen.findByText(/AI Suggestion \(Editable before applying\)/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Accept & Apply/i }));
    await waitFor(() => {
      expect(
        screen.queryByText(/AI Suggestion \(Editable before applying\)/i)
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByPlaceholderText(
        /Write a brief introduction about your background and strengths/i
      )
    ).toHaveValue(
      "Polished portfolio summary grounded in real achievements."
    );
  });
});
