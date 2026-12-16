import { describe, expect, it, vi } from "vitest";
import API, {
  adminService,
  authService,
  awardService,
  nominationService,
} from "../services/api.js";

describe("api service layer", () => {
  it("attaches bearer token in request interceptor when ocai_token exists", () => {
    const requestHandler = API.interceptors.request.handlers[0].fulfilled;

    localStorage.setItem("ocai_token", "jwt-abc");
    const withToken = requestHandler({ headers: {} });
    expect(withToken.headers.Authorization).toBe("Bearer jwt-abc");

    localStorage.removeItem("ocai_token");
    const withoutToken = requestHandler({ headers: {} });
    expect(withoutToken.headers.Authorization).toBeUndefined();
  });

  it("clears auth storage and dispatches ocai:unauthorized on 401 responses", async () => {
    const responseErrorHandler = API.interceptors.response.handlers[0].rejected;
    const dispatchSpy = vi.spyOn(window, "dispatchEvent");

    localStorage.setItem("ocai_token", "stale-token");
    localStorage.setItem("ocai_user", JSON.stringify({ id: "u1" }));

    const err = { response: { status: 401 } };
    await expect(responseErrorHandler(err)).rejects.toBe(err);

    expect(localStorage.getItem("ocai_token")).toBeNull();
    expect(localStorage.getItem("ocai_user")).toBeNull();
    expect(dispatchSpy).toHaveBeenCalledWith(expect.objectContaining({ type: "ocai:unauthorized" }));
  });

  it("registers user via POST /api/auth/register", async () => {
    const postSpy = vi.spyOn(API, "post").mockResolvedValue({
      data: { message: "Registration successful", user: { id: "u1" } },
    });

    const result = await authService.register({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
    });

    expect(postSpy).toHaveBeenCalledWith("/api/auth/register", {
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
    });
    expect(result).toEqual({ message: "Registration successful", user: { id: "u1" } });
  });

  it("logs in user and persists token and user in localStorage", async () => {
    const user = { id: "u1", name: "Ada", role: "user" };
    const postSpy = vi.spyOn(API, "post").mockResolvedValue({
      data: { token: "token-123", user },
    });

    const result = await authService.login({
      email: "ada@example.com",
      password: "password123",
    });

    expect(postSpy).toHaveBeenCalledWith("/api/auth/login", {
      email: "ada@example.com",
      password: "password123",
    });
    expect(localStorage.getItem("ocai_token")).toBe("token-123");
    expect(JSON.parse(localStorage.getItem("ocai_user"))).toEqual(user);
    expect(result).toEqual({ token: "token-123", user });
  });

  it("dispatches expected award, nomination, and admin endpoints", async () => {
    const getSpy = vi.spyOn(API, "get").mockResolvedValue({ data: {} });
    const postSpy = vi.spyOn(API, "post").mockResolvedValue({ data: {} });
    const patchSpy = vi.spyOn(API, "patch").mockResolvedValue({ data: {} });
    const deleteSpy = vi.spyOn(API, "delete").mockResolvedValue({ data: {} });

    await awardService.list();
    await awardService.create({ title: "Award" });
    await awardService.update("a1", { title: "Updated" });
    await awardService.delete("a1");

    await nominationService.create({ award: "a1" });
    await nominationService.mine();
    await nominationService.list();
    await nominationService.get("n1");
    await nominationService.updateStatus("n1", { status: "approved" });

    await adminService.dashboard();
    await adminService.nominations();
    await adminService.updateNomination("n1", { status: "rejected" });
    await adminService.createAward({ title: "New" });
    await adminService.updateAward("a2", { isActive: false });
    await adminService.deleteAward("a2");
    await adminService.users();
    await adminService.userDetail("u1");

    expect(getSpy).toHaveBeenCalledWith("/api/awards");
    expect(postSpy).toHaveBeenCalledWith("/api/admin/awards", { title: "Award" });
    expect(patchSpy).toHaveBeenCalledWith("/api/admin/awards/a1", { title: "Updated" });
    expect(deleteSpy).toHaveBeenCalledWith("/api/admin/awards/a1");

    expect(postSpy).toHaveBeenCalledWith("/api/nominations", { award: "a1" });
    expect(getSpy).toHaveBeenCalledWith("/api/nominations/me");
    expect(getSpy).toHaveBeenCalledWith("/api/nominations");
    expect(getSpy).toHaveBeenCalledWith("/api/nominations/n1");
    expect(patchSpy).toHaveBeenCalledWith("/api/nominations/n1/status", { status: "approved" });

    expect(getSpy).toHaveBeenCalledWith("/api/admin/dashboard");
    expect(getSpy).toHaveBeenCalledWith("/api/admin/nominations");
    expect(patchSpy).toHaveBeenCalledWith("/api/admin/nominations/n1/status", { status: "rejected" });
    expect(postSpy).toHaveBeenCalledWith("/api/admin/awards", { title: "New" });
    expect(patchSpy).toHaveBeenCalledWith("/api/admin/awards/a2", { isActive: false });
    expect(deleteSpy).toHaveBeenCalledWith("/api/admin/awards/a2");
    expect(getSpy).toHaveBeenCalledWith("/api/admin/users");
    expect(getSpy).toHaveBeenCalledWith("/api/admin/users/u1");
  });
});
