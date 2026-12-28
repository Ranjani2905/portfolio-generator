import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";
import {
  SAMPLE_PORTFOLIO_DATA,
  TEMPLATES_CATALOG,
} from "@/lib/templates-catalog";

describe("All 10 Portfolio Templates Rendering (Section 6 & 16)", () => {
  it("contains 10 distinct templates in catalog", () => {
    expect(TEMPLATES_CATALOG).toHaveLength(10);
  });

  it.each(TEMPLATES_CATALOG)(
    "renders template '$name' cleanly with shared portfolio schema",
    (tpl) => {
      const { unmount } = render(
        <PortfolioRenderer
          templateId={tpl.id}
          data={SAMPLE_PORTFOLIO_DATA}
          settings={tpl.defaultConfig}
        />
      );
      expect(
        screen.getAllByText(SAMPLE_PORTFOLIO_DATA.personal.name).length
      ).toBeGreaterThan(0);
      unmount();
    }
  );

  it("hides sections marked in hiddenSections", () => {
    const tpl = TEMPLATES_CATALOG[0];
    render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={{
          ...tpl.defaultConfig,
          hiddenSections: ["projects"],
        }}
      />
    );
    expect(screen.queryByText("TraceFlow Observability")).not.toBeInTheDocument();
  });

  it("renders Minimal Professional hero, snapshot stats, and interactive skill filter", () => {
    const tpl = TEMPLATES_CATALOG[0];
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
        showResumeDownload
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("View Selected Work")).toBeInTheDocument();
    expect(screen.getByText("Get in Touch")).toBeInTheDocument();
    expect(screen.getByText("Profile Brief")).toBeInTheDocument();

    // Filter skills by a category button and ensure other skills filter out cleanly
    const frontendBtn = screen.getByRole("button", { name: "Frontend" });
    fireEvent.click(frontendBtn);
    expect(screen.getByText("React & Next.js")).toBeInTheDocument();
    expect(screen.queryByText("PostgreSQL & Redis")).not.toBeInTheDocument();
  });

  it.each(TEMPLATES_CATALOG)(
    "provides working dark/light theme toggle on template '$name'",
    (tpl) => {
      const { unmount } = render(
        <PortfolioRenderer
          templateId={tpl.id}
          data={SAMPLE_PORTFOLIO_DATA}
          settings={tpl.defaultConfig}
        />
      );

      const toggleBtn = screen.getByRole("button", {
        name: /switch to (dark|light) theme/i,
      });
      const initialLabel = toggleBtn.getAttribute("aria-label");
      fireEvent.click(toggleBtn);
      const nextLabel = toggleBtn.getAttribute("aria-label");
      expect(nextLabel).not.toBe(initialLabel);
      unmount();
    }
  );

  it("renders Developer Dark terminal hero and interactive JSON/profile tabs", async () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "developer-dark")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
        showResumeDownload
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("$ whoami")).toBeInTheDocument();
    expect(screen.getByText("developer.json")).toBeInTheDocument();

    // Switch inspector tab from JSON to Profile Card (waits for AnimatePresence exit/enter)
    fireEvent.click(screen.getByRole("button", { name: /card\.md/i }));
    expect(await screen.findByText("REPOS")).toBeInTheDocument();
  });

  it("renders Creative Designer studio hero and interactive project filter", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "creative-designer")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
        showResumeDownload
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Studio Dossier")).toBeInTheDocument();
    expect(screen.getByText("Explore Case Studies")).toBeInTheDocument();

    // Filter projects by a technology present in only one project
    const nextFilter = screen.getByRole("button", { name: "Next.js" });
    fireEvent.click(nextFilter);
    expect(screen.getByText("TraceFlow Observability")).toBeInTheDocument();
    expect(screen.queryByText("DocuParse Studio")).not.toBeInTheDocument();
  });

  it("renders Executive masthead hero and board dossier layout", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "executive")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(container.querySelector(".tpl-executive-grid")).toBeInTheDocument();
    expect(screen.getByText("Executive Leadership Profile")).toBeInTheDocument();
    expect(screen.getByText("Board & Advisory Brief")).toBeInTheDocument();
  });

  it("renders Student Fresher launchpad hero and readiness snapshot", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "student-fresher")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Graduate & Early Career Portfolio")).toBeInTheDocument();
    expect(screen.getByText("Academic Readiness")).toBeInTheDocument();
    expect(screen.getByText("See My Projects")).toBeInTheDocument();
  });

  it("renders Modern Gradient aurora hero and bento matrix", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "modern-gradient")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Explore Bento Work")).toBeInTheDocument();
    expect(screen.getByText("Core Skills")).toBeInTheDocument();
    expect(screen.getByText("Roles Held")).toBeInTheDocument();
  });

  it("renders Visual Showcase gallery hero and cycles spotlight frame", async () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "visual-showcase")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Enter Gallery")).toBeInTheDocument();
    expect(screen.getByText("Spotlight Frame 1/3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next featured work" }));
    expect(await screen.findByText("Spotlight Frame 2/3")).toBeInTheDocument();
  });

  it("renders Timeline chronological hero and filters career vs academic milestones", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "timeline")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Follow Timeline")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All Milestones" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Academic" }));
    expect(screen.queryByText("Career Progression")).not.toBeInTheDocument();
    expect(screen.getByText("Academic Timeline")).toBeInTheDocument();
  });

  it("renders Glassmorphism frosted hero and glass profile card", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "glassmorphism")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(screen.getByText("Explore Highlights")).toBeInTheDocument();
    expect(screen.getByText("Glass Profile")).toBeInTheDocument();
  });

  it("renders Editorial Style magazine hero and broadsheet contents index", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "editorial-style")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-container")).toBeInTheDocument();
    expect(container.querySelector(".tpl-editorial-row")).toBeInTheDocument();
    expect(screen.getByText("Vol. I · Curated Monograph")).toBeInTheDocument();
    expect(screen.getByText("Contents")).toBeInTheDocument();
    expect(screen.getByText("Read Monograph")).toBeInTheDocument();
  });

  it("renders visual skill tiles, experience/cert split, and education grade badge", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "developer-dark")!;
    const { container } = render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={tpl.defaultConfig}
      />
    );

    expect(container.querySelector(".tpl-skill-grid")).toBeInTheDocument();
    expect(container.querySelector(".tpl-exp-cert-split")).toBeInTheDocument();
    expect(screen.getByText("Workshops & Certifications")).toBeInTheDocument();
    expect(screen.getByText("3.85 GPA")).toBeInTheDocument();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(5);
  });

  it("keeps Certifications visible independently when experience is hidden", () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === "developer-dark")!;
    render(
      <PortfolioRenderer
        templateId={tpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={{
          ...tpl.defaultConfig,
          hiddenSections: ["experience"],
        }}
      />
    );

    expect(
      screen.queryByText(SAMPLE_PORTFOLIO_DATA.experience[0].role)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(SAMPLE_PORTFOLIO_DATA.certifications[0].name)
    ).toBeInTheDocument();
  });

  it("renders unique structural patterns across Minimal, Creative, Visual Showcase, Executive, Modern Gradient, Glass, and Editorial templates", () => {
    // Minimal Professional: Swiss 4-column % grid + numbered discipline cards
    const minTpl = TEMPLATES_CATALOG.find((t) => t.id === "minimal-professional")!;
    const { unmount: u1, container: c1 } = render(
      <PortfolioRenderer
        templateId={minTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={minTpl.defaultConfig}
      />
    );
    expect(c1.querySelector(".tpl-grid-4")).toBeInTheDocument();
    expect(screen.getByText("Disciplines & Focus Areas")).toBeInTheDocument();
    u1();

    // Creative Designer: Marquee ticker + accordion craft + inverted bio band
    const creTpl = TEMPLATES_CATALOG.find((t) => t.id === "creative-designer")!;
    const { unmount: u2, container: c2 } = render(
      <PortfolioRenderer
        templateId={creTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={creTpl.defaultConfig}
      />
    );
    expect(c2.querySelector(".tpl-marquee-track")).toBeInTheDocument();
    expect(screen.getByText("How I Bring Ideas to Life")).toBeInTheDocument();
    u2();

    // Visual Showcase: WHO AM I ? 2x2 mosaic
    const visTpl = TEMPLATES_CATALOG.find((t) => t.id === "visual-showcase")!;
    const { unmount: u3 } = render(
      <PortfolioRenderer
        templateId={visTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={visTpl.defaultConfig}
      />
    );
    expect(screen.getByText("WHO AM I ?")).toBeInTheDocument();
    u3();

    // Executive: KPI bar + Roman numeral mandates
    const execTpl = TEMPLATES_CATALOG.find((t) => t.id === "executive")!;
    const { unmount: u4 } = render(
      <PortfolioRenderer
        templateId={execTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={execTpl.defaultConfig}
      />
    );
    expect(screen.getByText("Leadership Roles")).toBeInTheDocument();
    expect(screen.getByText("I.")).toBeInTheDocument();
    u4();

    // Glassmorphism: Radial Mastery rings
    const glassTpl = TEMPLATES_CATALOG.find((t) => t.id === "glassmorphism")!;
    const { unmount: u5 } = render(
      <PortfolioRenderer
        templateId={glassTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={glassTpl.defaultConfig}
      />
    );
    expect(screen.getByText("Skills · Radial Mastery")).toBeInTheDocument();
    u5();

    // Editorial Style: Broadsheet plates
    const edTpl = TEMPLATES_CATALOG.find((t) => t.id === "editorial-style")!;
    const { unmount: u6 } = render(
      <PortfolioRenderer
        templateId={edTpl.id}
        data={SAMPLE_PORTFOLIO_DATA}
        settings={edTpl.defaultConfig}
      />
    );
    expect(screen.getByText("Plate No. 01")).toBeInTheDocument();
    u6();
  });

  it("omits optional sections when unpopulated across Student, Minimal, and Timeline templates", () => {
    for (const id of ["student-fresher", "minimal-professional", "timeline"]) {
      const tpl = TEMPLATES_CATALOG.find((t) => t.id === id)!;
      const { unmount } = render(
        <PortfolioRenderer
          templateId={tpl.id}
          data={SAMPLE_PORTFOLIO_DATA}
          settings={tpl.defaultConfig}
        />
      );
      expect(screen.queryByText("Volunteer Experience")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Languages" })
      ).not.toBeInTheDocument();
      expect(screen.queryByText("Interests & Hobbies")).not.toBeInTheDocument();
      expect(screen.queryByText("Relevant Subjects")).not.toBeInTheDocument();
      unmount();
    }
  });

  it.each(
    TEMPLATES_CATALOG.filter((t) =>
      ["student-fresher", "minimal-professional", "timeline"].includes(t.id)
    )
  )(
    "renders languages, volunteer, leadership, interests, and subjects when populated in '$name'",
    (tpl) => {
      const enriched = {
        ...SAMPLE_PORTFOLIO_DATA,
        education: [
          {
            ...SAMPLE_PORTFOLIO_DATA.education[0],
            current: true,
            endDate: "",
            subjects: ["Algorithms & Data Structures", "Linear Algebra"],
          },
        ],
        leadership: [
          {
            id: "lead-1",
            organization: "Park Hill Soccer Club",
            position: "Junior Team Captain & Umpire",
            startDate: "2023",
            endDate: "",
            current: true,
            description: "Coordinated weekly youth fixtures and mentored U-14 players.",
          },
        ],
        volunteer: [
          {
            id: "vol-1",
            organization: "City Food Bank",
            role: "Logistics Coordinator",
            startDate: "2022",
            endDate: "2024",
            current: false,
            responsibilities: ["Managed weekend pantry distribution schedules"],
            description: "",
          },
        ],
        languages: [
          { id: "lang-1", name: "English", proficiency: "Native" },
          { id: "lang-2", name: "Spanish", proficiency: "Professional" },
        ],
        interests: [
          { id: "int-1", name: "Trail Running", description: "" },
          { id: "int-2", name: "Open Hardware", description: "Building RISC-V kits" },
        ],
      };

      const { unmount } = render(
        <PortfolioRenderer
          templateId={tpl.id}
          data={enriched}
          settings={tpl.defaultConfig}
        />
      );

      expect(screen.getByText("Relevant Subjects")).toBeInTheDocument();
      expect(screen.getByText("Algorithms & Data Structures")).toBeInTheDocument();
      expect(screen.getByText("Leadership Roles")).toBeInTheDocument();
      expect(screen.getByText(/Junior Team Captain & Umpire/)).toBeInTheDocument();
      expect(screen.getByText("Volunteer Experience")).toBeInTheDocument();
      expect(screen.getByText(/Logistics Coordinator/)).toBeInTheDocument();
      expect(
        screen.getByText("Managed weekend pantry distribution schedules")
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Languages" })
      ).toBeInTheDocument();
      expect(screen.getByText("Spanish")).toBeInTheDocument();
      expect(screen.getByText("Professional")).toBeInTheDocument();
      expect(screen.getByText("Interests & Hobbies")).toBeInTheDocument();
      expect(screen.getByText("Trail Running")).toBeInTheDocument();
      expect(screen.getByText("Building RISC-V kits")).toBeInTheDocument();
      unmount();
    }
  );
});
