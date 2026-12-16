import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Header from "../components/Header.jsx";
import * as AuthContextModule from "../context/useAuth.js";

describe("Header", () => {
  it("shows Sign in and Create account links when logged out", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({ user: null, logout: vi.fn() });

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Create account" })).toHaveAttribute(
      "href",
      "/register"
    );
  });

  it("shows user dashboard link and handles logout", () => {
    const logout = vi.fn();
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { id: "u1", role: "user" },
      logout,
    });

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/my-nominations"
    );
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("points admin users to /admin and toggles mobile menu", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { id: "a1", role: "admin" },
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/admin");

    expect(screen.queryByRole("link", { name: "Open dashboard" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(screen.getByRole("link", { name: "Open dashboard" })).toBeInTheDocument();
  });
});
