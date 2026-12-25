import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateApiProfile } from "../src/services/history-session-cache";

const { getProfile } = vi.hoisted(() => ({ getProfile: vi.fn() }));
vi.mock("../src/services/auth/auth-service", () => ({ authService: { getProfile } }));

const profile = {
  id: "u",
  company_id: "nova",
  role_id: "r",
  role: { name: "advogado" },
  permissions: [],
};
beforeEach(() => {
  getProfile.mockReset();
});

describe("SEC-01 revalidação de perfil pela API", () => {
  it("ignora cache fresco e consulta a empresa atual", async () => {
    const client = new QueryClient();
    client.setQueryData(["profile", "u"], { ...profile, company_id: "antiga" });
    getProfile.mockResolvedValue(profile);
    await expect(revalidateApiProfile(client, "u")).resolves.toEqual(profile);
    expect(getProfile).toHaveBeenCalledWith("u");
    expect(client.getQueryData(["profile", "u"])).toEqual(profile);
    client.clear();
  });
  it.each([
    { ...profile, id: "outro" },
    { ...profile, company_id: "" },
    { ...profile, role: null },
  ])(
    "mantém o perfil indisponível quando identidade, empresa ou papel não conferem",
    async (invalid) => {
      const client = new QueryClient();
      getProfile.mockResolvedValue(invalid);
      await expect(revalidateApiProfile(client, "u")).rejects.toMatchObject({
        reason: "unavailable",
      });
      client.clear();
    },
  );
  it("invalida a sessão quando a API retorna 401", async () => {
    const client = new QueryClient();
    getProfile.mockRejectedValue({ kind: "unauthorized", status: 401 });
    await expect(revalidateApiProfile(client, "u")).rejects.toMatchObject({ reason: "invalid" });
    client.clear();
  });
  it("falha fechado quando a API falha", async () => {
    const client = new QueryClient();
    getProfile.mockRejectedValue(new Error("offline"));
    await expect(revalidateApiProfile(client, "u")).rejects.toMatchObject({ reason: "network" });
    client.clear();
  });
});
