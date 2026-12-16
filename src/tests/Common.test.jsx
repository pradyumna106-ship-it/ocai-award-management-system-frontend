import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import {
  AwardCard,
  DataState,
  Field,
  Modal,
  NominationDetail,
  Status,
} from "../components/Common";
import { formatDate, normalizeStatus, unwrap } from "../utils/common.js";
import { adminService, awardService } from "../services/api.js";

describe("Common helpers and components", () => {
  describe("unwrap", () => {
    it("extracts nested data and optional key", () => {
      expect(unwrap({ data: { data: { awards: [{ id: 1 }] } } }, "awards")).toEqual([{ id: 1 }]);
      expect(unwrap({ data: [{ id: 2 }] })).toEqual([{ id: 2 }]);
      expect(unwrap({ data: { other: "x" } }, "missing")).toEqual({ other: "x" });
      expect(unwrap(null, "awards")).toEqual([]);
    });
  });

  describe("normalizeStatus", () => {
    it("formats status with capitalized first letter", () => {
      expect(normalizeStatus("pending")).toBe("Pending");
      expect(normalizeStatus("APPROVED")).toBe("Approved");
      expect(normalizeStatus()).toBe("Pending");
    });
  });

  describe("formatDate", () => {
    it("formats valid date values and returns em-dash for empty values", () => {
      expect(formatDate(null)).toBe("—");
      expect(formatDate("")).toBe("—");
      expect(formatDate("2026-06-15T10:00:00Z")).toContain("2026");
    });
  });

  describe("Status", () => {
    it("renders normalized status text and matching class", () => {
      const { container } = render(<Status status="approved" />);
      expect(screen.getByText("Approved")).toBeInTheDocument();
      expect(container.querySelector(".status-approved")).toBeInTheDocument();
    });
  });

  describe("Field", () => {
    it("renders label, required indicator, children, and error", () => {
      render(
        <Field label="Email" required error="Invalid email">
          <input aria-label="Email input" />
        </Field>
      );

      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("*")).toBeInTheDocument();
      expect(screen.getByLabelText("Email input")).toBeInTheDocument();
      expect(screen.getByText("Invalid email")).toBeInTheDocument();
    });
  });

  describe("DataState", () => {
    it("renders loading spinner when loading is true", () => {
      const { container } = render(<DataState loading />);
      expect(container.querySelector(".spinner")).toBeInTheDocument();
    });

    it("renders error state and triggers onRetry", () => {
      const onRetry = vi.fn();
      render(<DataState error onRetry={onRetry} />);

      expect(screen.getByText("Unable to load data")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it("renders empty state with custom text", () => {
      render(<DataState empty emptyText="No awards match." />);
      expect(screen.getByText("No results found")).toBeInTheDocument();
      expect(screen.getByText("No awards match.")).toBeInTheDocument();
    });

    it("renders nothing when data is ready", () => {
      const { container } = render(<DataState loading={false} error={false} empty={false} />);
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe("AwardCard", () => {
    it("renders award information and nomination link", () => {
      render(
        <MemoryRouter>
          <AwardCard
            index={0}
            award={{
              _id: "award-42",
              title: "Young Innovator",
              category: "Innovation",
              description: "Recognizes bold new ideas.",
              eligibilityCriteria: "Open to ages 18-30.",
            }}
          />
        </MemoryRouter>
      );

      expect(screen.getByText("01")).toBeInTheDocument();
      expect(screen.getByText("Innovation")).toBeInTheDocument();
      expect(screen.getByText("Young Innovator")).toBeInTheDocument();
      expect(screen.getByText("Recognizes bold new ideas.")).toBeInTheDocument();
      expect(screen.getByText("Open to ages 18-30.")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Nominate now/i })).toHaveAttribute(
        "href",
        "/nominate?award=award-42"
      );
    });
  });

  describe("Modal", () => {
    it("closes on close button click and backdrop mouseDown, but not inner click", () => {
      const onClose = vi.fn();
      const { container } = render(
        <Modal title="Confirm Action" onClose={onClose}>
          <p>Modal body</p>
        </Modal>
      );

      expect(screen.getByText("Confirm Action")).toBeInTheDocument();
      fireEvent.mouseDown(screen.getByText("Modal body"));
      expect(onClose).not.toHaveBeenCalled();

      fireEvent.mouseDown(container.firstChild);
      expect(onClose).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(onClose).toHaveBeenCalledTimes(2);
    });
  });

  describe("NominationDetail", () => {
    it("loads award title and user email and displays nomination details", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      vi.spyOn(awardService, "list").mockResolvedValue({
        data: [{ _id: "award-1", title: "Community Champion" }],
      });
      vi.spyOn(adminService, "userDetail").mockResolvedValue({
        data: { user: { _id: "user-1", email: "nominator@example.com" } },
      });

      render(
        <NominationDetail
          onClose={vi.fn()}
          item={{
            _id: "nom-1",
            user: "user-1",
            award: "award-1",
            nomineeName: "Grace Hopper",
            createdAt: "2026-05-01T00:00:00Z",
            biography: "Computer science pioneer.",
            adminRemarks: "Strong candidate.",
          }}
        />
      );

      expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
      expect(screen.getByText("Computer science pioneer.")).toBeInTheDocument();
      expect(screen.getByText("Strong candidate.")).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText("Community Champion")).toBeInTheDocument();
        expect(screen.getByText("nominator@example.com")).toBeInTheDocument();
      });
    });
  });
});
