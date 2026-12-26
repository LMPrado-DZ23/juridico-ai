import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  register: vi.fn(),
  signIn: vi.fn(),
  remove: vi.fn(),
  assurance: vi.fn(),
  factors: vi.fn(),
  verify: vi.fn(),
}));
vi.mock("@/lib/auth-availability", () => ({ isAuthConfigured: true }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      passkey: { list: mocks.list, delete: mocks.remove },
      registerPasskey: mocks.register,
      signInWithPasskey: mocks.signIn,
      mfa: {
        getAuthenticatorAssuranceLevel: mocks.assurance,
        listFactors: mocks.factors,
        challengeAndVerify: mocks.verify,
      },
    },
  },
}));
import {
  listPasskeys,
  registerPasskey,
  removePasskey,
  requiredTotpFactor,
  signInWithPasskey,
  verifyTotp,
} from "@/services/auth/passkeys";

beforeEach(() => vi.resetAllMocks());

describe("passkeys e MFA", () => {
  it("propaga apenas metadados retornados pelo provedor", async () => {
    mocks.list.mockResolvedValue({ data: [{ id: "id", created_at: "2026-01-01" }], error: null });
    expect(await listPasskeys()).toEqual([{ id: "id", created_at: "2026-01-01" }]);
  });
  it("não expõe erros brutos do provedor", async () => {
    mocks.register.mockResolvedValue({ error: { message: "detalhe interno" } });
    await expect(registerPasskey()).rejects.toThrow("Não foi possível cadastrar");
    mocks.list.mockResolvedValue({ data: [{ id: "id" }, { id: "outro" }], error: null });
    mocks.remove.mockResolvedValue({ error: { message: "detalhe interno" } });
    await expect(removePasskey("id")).rejects.toThrow("Não foi possível remover");
  });
  it("preserva a última passkey mesmo com solicitação de remoção", async () => {
    mocks.list.mockResolvedValue({ data: [{ id: "id" }], error: null });
    await expect(removePasskey("id")).rejects.toThrow("última passkey");
    expect(mocks.remove).not.toHaveBeenCalled();
  });
  it("exige sessão real na entrada por passkey", async () => {
    mocks.signIn.mockResolvedValue({ data: { session: null }, error: null });
    await expect(signInWithPasskey()).rejects.toThrow();
  });
  it("exige TOTP quando o provedor informa próximo nível aal2", async () => {
    mocks.assurance.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal2" } });
    mocks.factors.mockResolvedValue({ data: { totp: [{ id: "factor", status: "verified" }] } });
    expect(await requiredTotpFactor()).toBe("factor");
  });
  it("falha fechado quando não consegue consultar os fatores", async () => {
    mocks.assurance.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal2" } });
    mocks.factors.mockResolvedValue({ error: { message: "falha" } });
    await expect(requiredTotpFactor()).rejects.toThrow();
  });
  it("não aceita código inválido nem presume elevação após verificação", async () => {
    await expect(verifyTotp("factor", "123")).rejects.toThrow();
    expect(mocks.verify).not.toHaveBeenCalled();
    mocks.verify.mockResolvedValue({ error: null });
    mocks.assurance.mockResolvedValue({ data: { currentLevel: "aal1" } });
    await expect(verifyTotp("factor", "123456")).rejects.toThrow();
  });
});
