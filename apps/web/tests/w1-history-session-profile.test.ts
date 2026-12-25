// @vitest-environment node
import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateApiProfile } from "../src/services/history-session-cache";

const mocks = vi.hoisted(() => ({ getProfile: vi.fn() }));
vi.mock("../src/services/auth/auth-service", () => ({
  authService: { getProfile: mocks.getProfile },
}));

describe("W1 — revalidação do perfil", () => {
  beforeEach(() => {
    mocks.getProfile.mockReset();
  });

  it.each([
    { id: "u", company_id: "", role_id: "r", role: "admin" },
    { id: "u", company_id: "empresa", role_id: "", role: "admin" },
    { id: "u", company_id: "empresa", role_id: "r", role: "" },
    { id: "outro", company_id: "empresa", role_id: "r", role: "admin" },
    null,
  ])("bloqueia perfil incompleto ou divergente como indisponível", async (profile) => {
    mocks.getProfile.mockResolvedValue(profile);
    const client = new QueryClient();
    await expect(revalidateApiProfile(client, "u")).rejects.toMatchObject({
      reason: "unavailable",
    });
  });

  it.each([
    [{ kind: "not_found", status: 404 }, "unavailable"],
    [{ kind: "unavailable", status: 404 }, "unavailable"],
    [{ kind: "invalid_response" }, "unavailable"],
    [{ kind: "forbidden", status: 403 }, "unavailable"],
    [{ kind: "unauthorized", status: 401 }, "invalid"],
  ])("classifica a falha de perfil %o como %s", async (error, reason) => {
    mocks.getProfile.mockRejectedValue(error);
    await expect(revalidateApiProfile(new QueryClient(), "u")).rejects.toMatchObject({ reason });
  });

  it("aceita o perfil completo", async () => {
    const profile = { id: "u", company_id: "empresa", role_id: "r", role: "admin" };
    mocks.getProfile.mockResolvedValue(profile);
    await expect(revalidateApiProfile(new QueryClient(), "u")).resolves.toEqual(profile);
  });
});
