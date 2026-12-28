import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AiProviderKeyListSchema,
  AiProviderKeyMutationSchema,
  AiProviderKeyResponseSchema,
  aiProviderKeyOperations,
} from "@dz23/contracts";

const useAuthMock = vi.hoisted(() => vi.fn());
vi.mock("../src/hooks/use-auth", () => ({ useAuth: useAuthMock }));

import { AiProviderKeysPanel } from "../src/modules/settings/components/AiProviderKeysPanel";

const admin = {
  loading: false,
  isAuthenticated: true,
  hasProfileError: false,
  profile: { role: { name: "admin_empresa" } },
};

const item = {
  id: "key-test",
  provider: "approved-provider",
  last4: "1234",
  lgpdAccountConsent: true,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("RQ-48 — painel de chaves próprias", () => {
  beforeEach(() => {
    useAuthMock.mockReset();
    useAuthMock.mockReturnValue(admin);
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it.each([
    { loading: true },
    { isAuthenticated: false },
    { hasProfileError: true },
    { profile: null },
  ])("não libera o painel antes de validar a identidade: %j", (state) => {
    useAuthMock.mockReturnValue({ ...admin, ...state });
    const { container } = render(<AiProviderKeysPanel />);
    expect(container).toBeEmptyDOMElement();
  });

  it("nega gerenciamento a outro papel, inclusive sem papel definido", () => {
    for (const role of [{ name: "advogado" }, null]) {
      useAuthMock.mockReturnValue({ ...admin, profile: { role } });
      const { unmount } = render(<AiProviderKeysPanel />);
      expect(screen.getByText("Acesso restrito")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /chave/i })).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/chave/i, { selector: "input" })).not.toBeInTheDocument();
      unmount();
    }
  });

  it("mantém as ações indisponíveis sem backend seguro e sem MFA novo", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<AiProviderKeysPanel />);
    expect(screen.getByRole("status")).toHaveTextContent(/indisponível/i);
    expect(screen.getByText(/MFA recente/i)).toBeInTheDocument();
    for (const name of [/cadastrar chave/i, /substituir chave/i, /excluir chave/i]) {
      const button = screen.getByRole("button", { name });
      expect(button).toBeDisabled();
      fireEvent.click(button);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/salv[ao] com sucesso|chave cadastrada/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/endpoint|url do provedor|endereço do provedor/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ativar.*IA DZ23/i })).not.toBeInTheDocument();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it("contratos rejeitam destino arbitrário e não devolvem a chave", () => {
    const create = { action: "create", provider: "approved-provider", key: "synthetic-test-key", lgpdAccountConsent: true };
    expect(AiProviderKeyMutationSchema.safeParse(create).success).toBe(true);
    expect(AiProviderKeyMutationSchema.safeParse({ ...create, endpoint: "https://example.invalid" }).success).toBe(false);
    expect(AiProviderKeyMutationSchema.safeParse({ ...create, lgpdAccountConsent: false }).success).toBe(false);
    expect(AiProviderKeyListSchema.safeParse({ items: [{ ...item, key: create.key }], allowedProviders: [] }).success).toBe(false);
    expect(AiProviderKeyResponseSchema.safeParse({ status: "saved", item: { ...item, key: create.key } }).success).toBe(false);
    expect(AiProviderKeyResponseSchema.safeParse({ status: "saved", item }).success).toBe(true);
  });

  it("declara autorização administrativa e MFA novo em todas as mutações", () => {
    expect(aiProviderKeyOperations.list.permission).toBe("admin_empresa");
    for (const operation of [aiProviderKeyOperations.create, aiProviderKeyOperations.replace, aiProviderKeyOperations.delete]) {
      expect(operation.permission).toBe("admin_empresa");
      expect(operation.stepUp).toBe("fresh_mfa");
      expect(operation.idempotency).toBe("required");
    }
  });
});

