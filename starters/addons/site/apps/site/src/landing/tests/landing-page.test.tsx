import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LandingPage } from "../landing-page.tsx";

describe("landing page", () => {
  it("leads with the product and its real workflow", () => {
    render(<LandingPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Keep track of your tasks.",
      }),
    ).toBeInTheDocument();
    const tasks = screen.getByRole("heading", {
      name: "See every task and its status.",
    });
    const workflow = screen.getByRole("heading", {
      name: "From creating to completing.",
    });
    const finalCta = screen.getByRole("heading", {
      name: "Keep your tasks in one place.",
    });

    expect(tasks).toAppearBefore(workflow);
    expect(workflow).toAppearBefore(finalCta);
    expect(screen.queryByText("Open Source")).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("img", {
        name: "Acme tasks list showing each task and its status",
      }),
    ).toHaveLength(2);
  });

  it("links product actions to the product and project links to GitHub", () => {
    render(<LandingPage />);

    const productLinks = [
      screen.getByRole("link", { name: "Get Started" }),
      screen.getByRole("link", { name: "Open the app" }),
      screen.getByRole("link", { name: "Try Acme" }),
    ];
    expect(
      productLinks.every(
        (link) => link.getAttribute("href") === "https://app.example.com",
      ),
    ).toBe(true);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/acme/acme",
    );
  });

  it("keeps the project paths visible in the footer", () => {
    render(<LandingPage />);

    expect(screen.getByRole("link", { name: "Contribute" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Self-host" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "License" })).toBeInTheDocument();
  });
});
