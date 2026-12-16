import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import AdminAwards from "../pages/AdminAwards.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";
import AdminNominations from "../pages/AdminNominations.jsx";
import AdminUsers from "../pages/AdminUsers.jsx";
import { adminService, awardService } from "../services/api.js";

describe("Admin pages", () => {
  describe("AdminDashboard", () => {
    it("renders dashboard counts and recent nominations", async () => {
      vi.spyOn(adminService, "dashboard").mockResolvedValue({
        data: {
          totalUsers: 14,
          totalNominations: 9,
          pendingNominations: 4,
          approvedNominations: 3,
          rejectedNominations: 2,
          recentNominations: [
            {
              _id: "n1",
              nomineeName: "Ada Lovelace",
              awardTitle: "Young Innovator",
              status: "pending",
            },
          ],
        },
      });

      render(
        <MemoryRouter>
          <AdminDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText("14")).toBeInTheDocument();
        expect(screen.getByText("9")).toBeInTheDocument();
        expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
        expect(screen.getByText("Young Innovator")).toBeInTheDocument();
      });
    });

    it("renders error state and retries loading", async () => {
      const dashSpy = vi
        .spyOn(adminService, "dashboard")
        .mockRejectedValueOnce(new Error("Offline"))
        .mockResolvedValueOnce({
          data: {
            totalUsers: 1,
            totalNominations: 0,
            pendingNominations: 0,
            approvedNominations: 0,
            rejectedNominations: 0,
          },
        });

      render(
        <MemoryRouter>
          <AdminDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText("Unable to load data")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      await waitFor(() => {
        expect(dashSpy).toHaveBeenCalledTimes(2);
        expect(screen.getByText("Status overview")).toBeInTheDocument();
      });
    });
  });

  describe("AdminAwards", () => {
    it("creates, toggles, and deletes awards", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      vi.spyOn(toast, "success").mockImplementation(() => {});
      vi.spyOn(window, "confirm").mockReturnValue(true);

      vi.spyOn(awardService, "list").mockResolvedValue({
        data: [
          {
            _id: "a1",
            title: "Young Innovator",
            category: "Tech",
            description: "Desc",
            eligibilityCriteria: "Criteria",
            isActive: true,
          },
        ],
      });
      const createSpy = vi.spyOn(adminService, "createAward").mockResolvedValue({ data: {} });
      const updateSpy = vi.spyOn(adminService, "updateAward").mockResolvedValue({ data: {} });
      const deleteSpy = vi.spyOn(adminService, "deleteAward").mockResolvedValue({ data: {} });

      render(<AdminAwards />);

      await waitFor(() => {
        expect(screen.getByText("Young Innovator")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /Deactivate/i }));
      await waitFor(() => {
        expect(updateSpy).toHaveBeenCalledWith("a1", { isActive: false });
      });

      fireEvent.click(screen.getByRole("button", { name: /Add award/i }));
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "Community Hero" } });
      fireEvent.change(inputs[1], { target: { value: "Community" } });
      fireEvent.change(inputs[2], { target: { value: "Community award" } });
      fireEvent.change(inputs[3], { target: { value: "All residents" } });
      fireEvent.click(screen.getByRole("button", { name: "Save award" }));

      await waitFor(() => {
        expect(createSpy).toHaveBeenCalledWith({
          title: "Community Hero",
          category: "Community",
          description: "Community award",
          eligibilityCriteria: "All residents",
          isActive: true,
        });
      });

      fireEvent.click(screen.getByRole("button", { name: /Edit/i }));
      fireEvent.click(screen.getByRole("button", { name: "Delete award" }));
      await waitFor(() => {
        expect(deleteSpy).toHaveBeenCalledWith("a1");
      });
    });
  });

  describe("AdminNominations", () => {
    it("filters nominations and approves a nomination with remarks", async () => {
      vi.spyOn(toast, "success").mockImplementation(() => {});
      vi.spyOn(awardService, "list").mockResolvedValue({
        data: [{ _id: "a1", title: "Young Innovator" }],
      });
      vi.spyOn(adminService, "nominations").mockResolvedValue({
        data: [
          {
            _id: "n1",
            nomineeName: "Grace Hopper",
            award: "a1",
            status: "pending",
            createdAt: "2026-05-01T00:00:00Z",
          },
          {
            _id: "n2",
            nomineeName: "Alan Turing",
            award: "a1",
            status: "approved",
            createdAt: "2026-05-02T00:00:00Z",
          },
        ],
      });
      vi.spyOn(adminService, "userDetail").mockResolvedValue({ data: { user: null } });
      const updateSpy = vi.spyOn(adminService, "updateNomination").mockResolvedValue({ data: {} });

      render(<AdminNominations />);

      await waitFor(() => {
        expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
        expect(screen.getByText("Alan Turing")).toBeInTheDocument();
      });

      fireEvent.change(screen.getByRole("combobox"), { target: { value: "Pending" } });
      expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
      expect(screen.queryByText("Alan Turing")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Review" }));
      fireEvent.change(screen.getByPlaceholderText("Add notes about this decision…"), {
        target: { value: "Outstanding work" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Approve/i }));

      await waitFor(() => {
        expect(updateSpy).toHaveBeenCalledWith("n1", {
          status: "approved",
          remarks: "Outstanding work",
        });
      });
    });
  });

  describe("AdminUsers", () => {
    it("renders registered users table when users are returned", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      vi.spyOn(adminService, "users").mockResolvedValue({
        data: [
          { _id: "u1", name: "Ada Lovelace", email: "ada@example.com" },
          { _id: "u2", name: "Grace Hopper", email: "grace@example.com" },
        ],
      });

      render(<AdminUsers />);

      await waitFor(() => {
        expect(screen.getByText("User List (2)")).toBeInTheDocument();
        expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
        expect(screen.getByText("grace@example.com")).toBeInTheDocument();
      });
    });

    it("renders empty fallback guidance when no users are returned", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      vi.spyOn(adminService, "users").mockResolvedValue({ data: [] });

      render(<AdminUsers />);

      await waitFor(() => {
        expect(screen.getByText("User data endpoint required")).toBeInTheDocument();
      });
    });
  });
});
