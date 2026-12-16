import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Footer from "../components/Footer.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import LandingPage from "../pages/LandingPage.jsx";
import NotFound from "../pages/NotFound.jsx";
import ProfilePage from "../pages/ProfilePage.jsx";
import * as AuthContextModule from "../context/useAuth.js";

describe("Pages and Layouts", () => {
  it("renders LandingPage hero, categories, and nomination CTAs", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Greatness deserves to be/i)).toBeInTheDocument();
    expect(screen.getByText("Young Innovator")).toBeInTheDocument();
    expect(screen.getByText("Community Champion")).toBeInTheDocument();
    expect(screen.getByText("Creative Excellence")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Nominate now/i })).toHaveAttribute("href", "/nominate");
    expect(screen.getByRole("link", { name: /Explore awards/i })).toHaveAttribute("href", "/awards");
  });

  it("renders Footer links and contact information", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Award categories" })).toHaveAttribute("href", "/awards");
    expect(screen.getByRole("link", { name: "Submit a nomination" })).toHaveAttribute(
      "href",
      "/nominate"
    );
    expect(screen.getByRole("link", { name: /hello@ocai-awards\.org/i })).toHaveAttribute(
      "href",
      "mailto:hello@ocai-awards.org"
    );
  });

  it("renders NotFound page with 404 heading and home link", () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText("This page could not be found.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return home" })).toHaveAttribute("href", "/");
  });

  it("renders ProfilePage for candidate and admin roles", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: {
        _id: "u1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        role: "user",
        createdAt: "2026-01-10T00:00:00Z",
        updatedAt: "2026-02-10T00:00:00Z",
      },
    });

    const { unmount } = render(<ProfilePage />);
    expect(screen.getByText("My Profile")).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getAllByText("Candidate").length).toBeGreaterThan(0);
    expect(screen.getByText("Candidate Information")).toBeInTheDocument();
    unmount();

    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: {
        _id: "a1",
        name: "Grace Hopper",
        email: "grace@example.com",
        role: "admin",
      },
    });

    render(<ProfilePage />);
    expect(screen.getByText("Administrator Profile")).toBeInTheDocument();
    expect(screen.getByText("GH")).toBeInTheDocument();
    expect(screen.getAllByText("Administrator").length).toBeGreaterThan(0);
    expect(screen.getByText("Administrator Information")).toBeInTheDocument();
  });

  it("renders AdminLayout navigation and handles sign out", () => {
    const logout = vi.fn();
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { name: "Grace Hopper", role: "admin" },
      logout,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<div>Admin Child Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Admin Child Content")).toBeInTheDocument();
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: "Awards" })).toHaveAttribute("href", "/admin/awards");

    fireEvent.click(screen.getByRole("button", { name: /Sign out/i }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
