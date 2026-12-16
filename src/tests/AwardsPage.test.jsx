import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AwardsPage from "../pages/AwardsPage.jsx";
import { awardService } from "../services/api.js";

describe("AwardsPage", () => {
  const sampleAwards = [
    {
      _id: "a1",
      title: "Young Innovator",
      category: "Innovation",
      description: "Bold ideas for the future.",
      eligibilityCriteria: "Under 30.",
    },
    {
      _id: "a2",
      title: "Community Champion",
      category: "Community",
      description: "Dedicated neighborhood leadership.",
      eligibilityCriteria: "Open to all.",
    },
  ];

  it("loads awards and filters by search query and category", async () => {
    vi.spyOn(awardService, "list").mockResolvedValue({ data: sampleAwards });

    render(
      <MemoryRouter>
        <AwardsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Young Innovator")).toBeInTheDocument();
      expect(screen.getByText("Community Champion")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Search awards…"), {
      target: { value: "innovator" },
    });
    expect(screen.getByText("Young Innovator")).toBeInTheDocument();
    expect(screen.queryByText("Community Champion")).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Search awards…"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Community" },
    });
    expect(screen.queryByText("Young Innovator")).not.toBeInTheDocument();
    expect(screen.getByText("Community Champion")).toBeInTheDocument();
  });

  it("shows error state on failure and retries loading on button click", async () => {
    const listSpy = vi
      .spyOn(awardService, "list")
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({ data: sampleAwards });

    render(
      <MemoryRouter>
        <AwardsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Unable to load data")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText("Young Innovator")).toBeInTheDocument();
    });
  });
});
