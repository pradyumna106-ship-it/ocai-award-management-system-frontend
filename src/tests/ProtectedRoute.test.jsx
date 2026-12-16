import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../routes/ProtectedRoute.jsx";
import * as AuthContextModule from "../context/useAuth.js";

describe("ProtectedRoute", () => {
  const renderWithRouter = (initialPath, admin = false) =>
    render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<div>Home Page</div>} />
          <Route path="/login" element={<div>Login Page</div>} />
          <Route element={<ProtectedRoute admin={admin} />}>
            <Route path="/nominate" element={<div>Nominate Page</div>} />
            <Route path="/admin" element={<div>Admin Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

  it("redirects unauthenticated users to /login", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({ user: null });
    renderWithRouter("/nominate");
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("renders protected route for authenticated user", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { id: "u1", role: "user" },
    });
    renderWithRouter("/nominate");
    expect(screen.getByText("Nominate Page")).toBeInTheDocument();
  });

  it("redirects non-admin users away from admin routes", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { id: "u1", role: "user" },
    });
    renderWithRouter("/admin", true);
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("allows admin users to access admin routes", () => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: { id: "a1", role: "admin" },
    });
    renderWithRouter("/admin", true);
    expect(screen.getByText("Admin Page")).toBeInTheDocument();
  });
});
