import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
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

import LandingPage from "@/app/page";

describe("Landing Page UI & Interactive Sections", () => {
  it("renders hero headline, CTAs, and floating background SVG doodles", () => {
    const { container } = render(<LandingPage />);

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent(/Your Resume\. Your Story\. Your Portfolio\./i);
    expect(
      screen.getAllByRole("link", { name: /Create My Portfolio/i }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("link", { name: /Upload Resume/i }).length
    ).toBeGreaterThan(0);

    // Verify floating background SVG doodles & icons are rendered
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(15);
  });

  it("switches the hero live portfolio preview template", async () => {
    render(<LandingPage />);

    expect(screen.getByText("Bento SaaS")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Developer Dark" }));
    expect(await screen.findByText("IDE Terminal")).toBeInTheDocument();
  });

  it("filters the 10 templates by category", () => {
    render(<LandingPage />);

    expect(screen.getByText("10 Professionally Crafted Templates")).toBeInTheDocument();
    expect(screen.getByText("Executive Portfolio")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Student" }));
    expect(screen.getByText("Student / Fresher")).toBeInTheDocument();
    expect(screen.queryByText("Executive Portfolio")).not.toBeInTheDocument();
  });

  it("toggles FAQ accordion items", () => {
    render(<LandingPage />);

    const secondFaqBtn = screen.getByRole("button", {
      name: /What resume formats are supported\?/i,
    });
    expect(secondFaqBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(secondFaqBtn);
    expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/You can upload digital PDFs, DOCX Word documents/i)
    ).toBeInTheDocument();
  });
});
