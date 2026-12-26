// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { KeyViewSchema, KeyMutationSchema } from "@dz23/contracts";
import { podeExibirAdminChaveIa } from "../src/modules/ai-keys/contract";
import { AdminAiKeyPanel } from "../src/modules/ai-keys/AdminAiKeyPanel";

afterEach(cleanup);
const auth = vi.hoisted(() => ({
  value: {
    isAuthenticated: true,
    loading: false,
    hasProfileError: false,
    user: { id: "usuario-sintetico" },
    profile: { company_id: "empresa-sintetica", role: { name: "admin_empresa" } },
  },
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth.value }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

describe("RQ48 — acesso administrativo", () => {
  it("nega acesso sem identidade, empresa e papel exato", () => {
    const base = {
      isAuthenticated: true,
      loading: false,
      hasProfileError: false,
      roleName: "admin_empresa",
      userId: "usuario",
      companyId: "empresa",
    };
    expect(podeExibirAdminChaveIa(base)).toBe(true);
    for (const change of [
      { isAuthenticated: false },
      { loading: true },
      { hasProfileError: true },
      { roleName: "SUPER_ADMIN" },
      { roleName: null },
      { userId: null },
      { companyId: null },
    ]) {
      expect(podeExibirAdminChaveIa({ ...base, ...change })).toBe(false);
    }
  });
  it("rejeita segredo e empresa na resposta ou mutação", () => {
    const view = { provedor: "openai", ultimos_quatro: "aB12" };
    expect(KeyViewSchema.safeParse(view).success).toBe(true);
    expect(KeyViewSchema.safeParse({ ...view, chave: "segredo" }).success).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "apagar",
        provedor: "openai",
        desafio_id: "desafio",
        codigo_mfa: "123456",
        empresa_id: "outra",
      }).success,
    ).toBe(false);
  });
  it("oferece navegação segura e não solicita segredo antes da homologação", () => {
    render(<AdminAiKeyPanel />);
    expect(screen.getByRole("status")).toHaveTextContent("Operações bloqueadas");
    expect(screen.getByRole("link", { name: /Consultar gerenciamento/ })).toHaveAttribute(
      "href",
      "/configuracoes/chaves-ia",
    );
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
