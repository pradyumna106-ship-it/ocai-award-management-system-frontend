import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import AuthPage from "../pages/AuthPage.jsx";
import * as AuthContextModule from "../context/useAuth.js";

describe("AuthPage", () => {
  const renderAuthPage = (mode, authMock) => {
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue(authMock);

    return render(
      <MemoryRouter initialEntries={[mode === "login" ? "/login" : "/register"]}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/my-nominations" element={<div>Candidate Dashboard</div>} />
          <Route path="/admin" element={<div>Admin Portal</div>} />
        </Routes>
      </MemoryRouter>
    );
  };

  it("shows validation errors in login mode for invalid email and short password", () => {
    const login = vi.fn();
    renderAuthPage("login", { login, register: vi.fn() });

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "invalid-email" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: "short" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("validates name and password confirmation in register mode", () => {
    const register = vi.fn();
    renderAuthPage("register", { login: vi.fn(), register });

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByPlaceholderText("Repeat your password"), {
      target: { value: "different123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create account/i }));

    expect(screen.getByText("Please enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("toggles password visibility", () => {
    renderAuthPage("login", { login: vi.fn(), register: vi.fn() });
    const passwordInput = screen.getByPlaceholderText("Minimum 8 characters");

    expect(passwordInput).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Toggle password visibility" }));
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("logs in admin user and navigates to /admin", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const successSpy = vi.spyOn(toast, "success").mockImplementation(() => {});
    const login = vi.fn().mockResolvedValue({ id: "a1", role: "admin" });

    renderAuthPage("login", { login, register: vi.fn() });

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "admin@example.com",
        password: "password123",
      });
      expect(successSpy).toHaveBeenCalledWith("Welcome back.");
      expect(screen.getByText("Admin Portal")).toBeInTheDocument();
    });
  });

  it("registers user and navigates to /my-nominations, or shows error toast on failure", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    const errorSpy = vi.spyOn(toast, "error").mockImplementation(() => {});
    const register = vi.fn().mockRejectedValueOnce(new Error("Email taken"));

    const { unmount } = renderAuthPage("register", { login: vi.fn(), register });

    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByPlaceholderText("Repeat your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create account/i }));

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith("Authentication failed. Please try again.");
    });

    unmount();

    const successSpy = vi.spyOn(toast, "success").mockImplementation(() => {});
    const registerSuccess = vi.fn().mockResolvedValue({ id: "u1", role: "user" });
    renderAuthPage("register", { login: vi.fn(), register: registerSuccess });

    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimum 8 characters"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByPlaceholderText("Repeat your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create account/i }));

    await waitFor(() => {
      expect(successSpy).toHaveBeenCalledWith("Your account has been created.");
      expect(screen.getByText("Candidate Dashboard")).toBeInTheDocument();
    });
  });
});
