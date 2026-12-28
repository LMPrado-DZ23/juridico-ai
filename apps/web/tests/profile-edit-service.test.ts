import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(readonly kind: string) {
      super("falha sintética");
    }
  }
  return { enabled: true, request: vi.fn(), ClientError };
});
vi.mock("../src/modules/profile/config", () => ({
  get PROFILE_EDIT_BACKEND_HOMOLOGADO() {
    return client.enabled;
  },
}));
vi.mock("@/services/api-client", () => ({
  apiRequest: client.request,
  ApiClientError: client.ClientError,
}));
import { updateOwnProfile } from "../src/modules/profile/service";
import {
  ProfileEditInputSchema,
  ProfileEditResponseSchema,
} from "../../../packages/contracts/src/profile-edit";

const identity = { userId: "user-a", companyId: "company-a" };
const input = { full_name: "Nome Sintético" };
const response = { id: "user-a", company_id: "company-a", ...input };
const signal = () => new AbortController().signal;
beforeEach(() => {
  client.enabled = true;
  client.request.mockReset();
  client.request.mockResolvedValue(response);
});

describe("edição do próprio perfil", () => {
  it("envia somente nome ao endpoint proposto com identidade esperada", async () => {
    await expect(
      updateOwnProfile(identity, { full_name: " Nome Sintético " }, signal()),
    ).resolves.toBe(input.full_name);
    expect(client.request).toHaveBeenCalledWith(
      "/api/v1/usuarios/me",
      expect.objectContaining({
        method: "PATCH",
        body: input,
        expectedUserId: "user-a",
        headers: { "X-Expected-Company-Id": "company-a" },
        schema: ProfileEditResponseSchema,
      }),
    );
  });
  it("bloqueia transporte sem homologação", async () => {
    client.enabled = false;
    await expect(updateOwnProfile(identity, input, signal())).rejects.toMatchObject({
      kind: "blocked",
    });
    expect(client.request).not.toHaveBeenCalled();
  });
  it.each([
    { ...input, company_id: "company-b" },
    { ...input, id: "user-b" },
    { full_name: " " },
    { full_name: "x".repeat(121) },
  ])("rejeita campos ou valores inválidos", async (body) => {
    expect(ProfileEditInputSchema.safeParse(body).success).toBe(false);
    await expect(updateOwnProfile(identity, body, signal())).rejects.toMatchObject({
      kind: "validation",
    });
    expect(client.request).not.toHaveBeenCalled();
  });
  it.each([
    { ...response, id: "user-b" },
    { ...response, company_id: "company-b" },
  ])("descarta resposta de outra identidade ou empresa", async (foreign) => {
    client.request.mockResolvedValue(foreign);
    await expect(updateOwnProfile(identity, input, signal())).rejects.toMatchObject({
      kind: "session",
    });
  });
  it("bloqueia identidade incompleta e sinal cancelado", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      updateOwnProfile({ ...identity, companyId: "" }, input, signal()),
    ).rejects.toMatchObject({ kind: "session" });
    await expect(updateOwnProfile(identity, input, controller.signal)).rejects.toMatchObject({
      kind: "session",
    });
    expect(client.request).not.toHaveBeenCalled();
  });
  it.each([
    ["unauthorized", "session"],
    ["forbidden", "permission"],
    ["offline", "offline"],
    ["validation", "validation"],
    ["server", "failure"],
  ])("traduz falha %s sem expor detalhes", async (kind, expected) => {
    client.request.mockRejectedValue(new client.ClientError(kind!));
    await expect(updateOwnProfile(identity, input, signal())).rejects.toMatchObject({
      kind: expected,
    });
  });
  it("rejeita resposta incompleta no contrato", () => {
    expect(ProfileEditResponseSchema.safeParse({ id: "user-a", ...input }).success).toBe(false);
  });
});
