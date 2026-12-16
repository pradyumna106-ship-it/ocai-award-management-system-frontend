import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import { useAuth } from "../context/useAuth.js";
import { authService } from "../services/api.js";

function AuthHarness() {
  const { user, login, register, logout } = useAuth();
  return (
    <div>
      <span data-testid="user-name">{user ? user.name : "anonymous"}</span>
      <button onClick={() => login({ email: "ada@example.com", password: "password123" })}>
        Do Login
      </button>
      <button
        onClick={() =>
          register({ name: "Ada", email: "ada@example.com", password: "password123" }).catch(
            () => {}
          )
        }
      >
        Do Register
      </button>
      <button onClick={logout}>Do Logout</button>
    </div>
  );
}

describe("AuthContext", () => {
  it("hydrates user from localStorage and ignores malformed JSON", () => {
    localStorage.setItem("ocai_user", JSON.stringify({ id: "u1", name: "Ada", role: "user" }));
    const { unmount } = render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );
    expect(screen.getByTestId("user-name")).toHaveTextContent("Ada");
    unmount();

    localStorage.setItem("ocai_user", "{bad-json");
    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );
    expect(screen.getByTestId("user-name")).toHaveTextContent("anonymous");
  });

  it("logs in, persists credentials, and clears on logout or unauthorized event", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(authService, "login").mockResolvedValue({
      token: "jwt-123",
      user: { id: "u1", name: "Grace Hopper", role: "admin" },
    });

    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByRole("button", { name: "Do Login" }).click();
    });

    expect(screen.getByTestId("user-name")).toHaveTextContent("Grace Hopper");
    expect(localStorage.getItem("ocai_token")).toBe("jwt-123");
    expect(JSON.parse(localStorage.getItem("ocai_user")).role).toBe("admin");

    await act(async () => {
      window.dispatchEvent(new Event("ocai:unauthorized"));
    });
    expect(screen.getByTestId("user-name")).toHaveTextContent("anonymous");

    await act(async () => {
      screen.getByRole("button", { name: "Do Login" }).click();
    });
    expect(screen.getByTestId("user-name")).toHaveTextContent("Grace Hopper");

    await act(async () => {
      screen.getByRole("button", { name: "Do Logout" }).click();
    });
    expect(screen.getByTestId("user-name")).toHaveTextContent("anonymous");
    expect(localStorage.getItem("ocai_token")).toBeNull();
    expect(localStorage.getItem("ocai_user")).toBeNull();
  });

  it("throws when auth response does not include a token", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(authService, "register").mockResolvedValue({
      message: "Registration successful",
      user: { id: "u1", name: "Ada" },
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await expect(
      result.current.register({
        name: "Ada",
        email: "ada@example.com",
        password: "password123",
      })
    ).rejects.toThrow("Registration successful");
  });
});
