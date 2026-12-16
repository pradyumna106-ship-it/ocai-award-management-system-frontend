import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import NominationPage from "../pages/NominationPage.jsx";
import { awardService, nominationService } from "../services/api.js";

describe("NominationPage", () => {
  const awards = [
    { _id: "award-1", title: "Young Innovator" },
    { _id: "award-2", title: "Creative Excellence" },
  ];

  const renderPage = (route = "/nominate") =>
    render(
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/nominate" element={<NominationPage />} />
          <Route path="/my-nominations" element={<div>My Nominations Page</div>} />
        </Routes>
      </MemoryRouter>
    );

  it("pre-fills nominee name in self mode and clears when switching to someone else", async () => {
    localStorage.setItem("ocai_user", JSON.stringify({ id: "u1", name: "Ada Lovelace" }));
    vi.spyOn(awardService, "list").mockResolvedValue({ data: awards });

    renderPage("/nominate?award=award-2");

    const nameInput = screen.getByPlaceholderText("Full legal name");
    expect(nameInput).toHaveValue("Ada Lovelace");

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toHaveValue("award-2");
    });

    fireEvent.click(screen.getByText("Someone else"));
    expect(nameInput).toHaveValue("");

    fireEvent.click(screen.getByText("Myself"));
    expect(nameInput).toHaveValue("Ada Lovelace");
  });

  it("shows validation errors when required fields are empty", async () => {
    localStorage.setItem("ocai_user", JSON.stringify({ id: "u1", name: "" }));
    vi.spyOn(awardService, "list").mockResolvedValue({ data: awards });

    renderPage();

    fireEvent.click(screen.getByRole("button", { name: /Review nomination/i }));

    expect(screen.getByText("Nominee name is required.")).toBeInTheDocument();
    expect(screen.getByText("Please select an award.")).toBeInTheDocument();
    expect(screen.getByText("Reason is required.")).toBeInTheDocument();
  });

  it("opens confirmation modal, submits nomination, and navigates on success", async () => {
    localStorage.setItem("ocai_user", JSON.stringify({ id: "u1", name: "Ada Lovelace" }));
    vi.spyOn(awardService, "list").mockResolvedValue({ data: awards });
    const createSpy = vi.spyOn(nominationService, "create").mockResolvedValue({
      data: { nomination: { _id: "nom-99" } },
    });
    const successSpy = vi.spyOn(toast, "success").mockImplementation(() => {});

    renderPage("/nominate");

    await waitFor(() => {
      expect(screen.getByRole("option", { name: "Young Innovator" })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "award-1" } });
    fireEvent.change(
      screen.getByPlaceholderText("Explain why this person deserves this award..."),
      { target: { value: "Led impactful open-source education initiatives." } }
    );
    fireEvent.click(screen.getByRole("button", { name: /Review nomination/i }));

    expect(screen.getByText("Submit this nomination?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm & submit" }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        user: "u1",
        award: "award-1",
        nomineeName: "Ada Lovelace",
        reason: "Led impactful open-source education initiatives.",
      });
      expect(successSpy).toHaveBeenCalled();
      expect(screen.getByText("My Nominations Page")).toBeInTheDocument();
    });
  });
});
