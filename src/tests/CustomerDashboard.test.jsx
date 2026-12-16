import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import CustomerDashboard from "../pages/CustomerDashboard.jsx";
import { adminService, awardService, nominationService } from "../services/api.js";

describe("CustomerDashboard", () => {
  const nominations = [
    {
      _id: "n1",
      nominationId: "NOM-001",
      nomineeName: "Grace Hopper",
      award: { _id: "a1", title: "Young Innovator" },
      status: "pending",
      createdAt: "2026-05-01T00:00:00Z",
    },
    {
      _id: "n2",
      nominationId: "NOM-002",
      nomineeName: "Alan Turing",
      award: { _id: "a2", title: "Lifetime Achievement" },
      status: "rejected",
      createdAt: "2026-05-02T00:00:00Z",
    },
  ];

  it("loads user nominations, supports filtering, and opens detail modal", async () => {
    vi.spyOn(nominationService, "mine").mockResolvedValue({ data: nominations });
    vi.spyOn(awardService, "list").mockResolvedValue({
      data: [{ _id: "a1", title: "Young Innovator" }],
    });
    vi.spyOn(adminService, "userDetail").mockResolvedValue({ data: { user: null } });

    render(
      <MemoryRouter>
        <CustomerDashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
      expect(screen.getByText("Alan Turing")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("Search nominations…"), {
      target: { value: "Grace" },
    });
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.queryByText("Alan Turing")).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Search nominations…"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Rejected" } });
    expect(screen.queryByText("Grace Hopper")).not.toBeInTheDocument();
    expect(screen.getByText("Alan Turing")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View details" }));
    expect(screen.getByText("Nomination details")).toBeInTheDocument();
  });

  it("shows error state when fetching nominations fails", async () => {
    vi.spyOn(nominationService, "mine").mockRejectedValue(new Error("Server error"));

    render(
      <MemoryRouter>
        <CustomerDashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Unable to load data")).toBeInTheDocument();
    });
  });
});
