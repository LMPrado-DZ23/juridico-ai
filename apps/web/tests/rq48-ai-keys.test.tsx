// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import {
  aiKeyRequestSchema,
  aiKeyResponseSchema,
  podeExibirAdminChaveIa,
} from "../src/modules/ai-keys/contract";
import { AdminAiKeyPanel } from "../src/modules/ai-keys/AdminAiKeyPanel";

afterEach(cleanup);

const auth = vi.hoisted(() => ({
  value: {
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
    profile: { role: { name: "admin_empresa" } },
  },
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth.value }));

describe("RQ48", () => {
  it("nega acesso sem identidade confirmada ou papel exato", () => {
    const base = {
      isAuthenticated: true,
      loading: false,
      hasProfileError: false,
      roleName: "admin_empresa",
    };
    expect(podeExibirAdminChaveIa(base)).toBe(true);
    for (const change of [
      { isAuthenticated: false },
      { loading: true },
      { hasProfileError: true },
      { roleName: "SUPER_ADMIN" },
      { roleName: null },
    ]) {
      expect(podeExibirAdminChaveIa({ ...base, ...change })).toBe(false);
    }
  });
  it("rejeita respostas com segredo, empresa ou sufixo inválido", () => {
    const valid = { status: "configurada", ultimos4: "aB12" };
    expect(aiKeyResponseSchema.safeParse(valid).success).toBe(true);
    for (const value of [
      { ...valid, chave: "segredo" },
      { ...valid, empresa_id: "x" },
      { ...valid, ultimos4: "abcdef" },
      { ...valid, ultimos4: null },
      { status: "ausente", ultimos4: "aB12" },
    ]) {
      expect(aiKeyResponseSchema.safeParse(value).success).toBe(false);
    }
  });
  it("exige prova MFA e consentimento em cada operação e rejeita tenant no payload", () => {
    for (const operacao of ["cadastrar", "substituir", "testar", "revogar"] as const) {
      const payload = {
        operacao,
        mfa_prova: "prova-temporaria",
        consentimento_conta_api: true,
        conta_api: "conta-sintetica",
        ...(["cadastrar", "substituir"].includes(operacao) ? { chave: "teste-ficticio" } : {}),
      };
      expect(aiKeyRequestSchema.safeParse(payload).success).toBe(true);
      expect(aiKeyRequestSchema.safeParse({ ...payload, mfa_prova: "" }).success).toBe(false);
      expect(aiKeyRequestSchema.safeParse({ ...payload, mfa_prova: " " }).success).toBe(false);
      expect(aiKeyRequestSchema.safeParse({ ...payload, conta_api: " " }).success).toBe(false);
      expect(
        aiKeyRequestSchema.safeParse({ ...payload, consentimento_conta_api: false }).success,
      ).toBe(false);
      expect(aiKeyRequestSchema.safeParse({ ...payload, empresa_id: "outra" }).success).toBe(false);
    }
    expect(
      aiKeyRequestSchema.safeParse({
        operacao: "testar",
        mfa_prova: "p",
        consentimento_conta_api: true,
        conta_api: "c",
        chave: "indevida",
      }).success,
    ).toBe(false);
  });
  it("mantém ações bloqueadas e não solicita segredo", () => {
    render(<AdminAiKeyPanel />);
    expect(screen.getByRole("status").textContent).toContain("Operações bloqueadas");
    for (const button of screen.getAllByRole("button"))
      expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
  it("oculta painel de outro papel", () => {
    auth.value.profile.role.name = "usuario";
    try {
      const { container } = render(<AdminAiKeyPanel />);
      expect(container.textContent).toBe("");
    } finally {
      auth.value.profile.role.name = "admin_empresa";
    }
  });
});
