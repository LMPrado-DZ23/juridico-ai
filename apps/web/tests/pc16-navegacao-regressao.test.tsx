import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pc16Actions } from "@/modules/legal-documents/components/Pc16Actions";
import LegalDraftsPage from "@/modules/legal-documents/pages/LegalDraftsPage";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", () => ({ apiRequest: mocks.request }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "usuario" },
    profile: { company_id: "empresa" },
    permissions: ["draft.view", "draft.edit", "draft.approve", "draft.export"],
    isAdmin: false,
  }),
}));
vi.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => true }));

const first = {
  id: "a",
  title: "Minuta A",
  content: "Texto original",
  category: "Petição",
  version: 1,
  status: "rascunho",
  hash_canonico: "hash-a",
  citation_references: [
    { id: "c", label: "Fonte A", source: "Documento", page: 1, state: "CONFIRMADA" },
  ],
};
const second = {
  ...first,
  id: "b",
  title: "Minuta B",
  status: "em_revisao",
  hash_canonico: "hash-b",
};
const third = { ...second, id: "c", title: "Minuta C", hash_canonico: "hash-c" };

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LegalDraftsPage />
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  mocks.request.mockReset();
});

describe("PC16 navegação e decisões", () => {
  it("confirma a troca com edição local e mantém o texto ao voltar", async () => {
    mocks.request.mockResolvedValue([first, second]);
    mount();
    fireEvent.click(await screen.findByRole("button", { name: /Minuta A/ }));
    fireEvent.change(screen.getByLabelText("Texto da minuta"), {
      target: { value: "Alteração local" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Minuta B/ }));
    expect(screen.getByText(/Há alterações locais/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(screen.getByRole("heading", { name: "Minuta A" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Minuta B/ }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar troca" }));
    expect(screen.getByRole("button", { name: /Minuta B/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: /Minuta A/ }));
    expect(
      (screen.getByRole("textbox", { name: "Texto da minuta" }) as HTMLTextAreaElement).value,
    ).toBe("Alteração local");
  });

  it("repete a mesma chave e o mesmo corpo após selecionar outra minuta", async () => {
    const calls: Array<{ body: unknown; key: string }> = [];
    mocks.request.mockImplementation(
      async (path: string, options?: { body: unknown; headers: Record<string, string> }) => {
        if (path === "/api/v1/minutas") return [second, third];
        if (!options) throw new Error("Requisição inesperada");
        calls.push({ body: options.body, key: options.headers["Idempotency-Key"] ?? "" });
        if (calls.length === 1) throw new Error("Resposta perdida");
        return { status: "aprovado", versao_exata: 1, hash_canonico: "hash-b" };
      },
    );
    mount();
    fireEvent.click(await screen.findByRole("button", { name: /Minuta B/ }));
    fireEvent.change(screen.getByLabelText("Instrução da decisão"), {
      target: { value: "Revisado" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Solicitar aprovação" }));
    await screen.findByRole("button", { name: "Repetir mesma operação" });
    fireEvent.click(screen.getByRole("button", { name: /Minuta C/ }));
    fireEvent.click(screen.getByRole("button", { name: /Minuta B/ }));
    fireEvent.click(screen.getByRole("button", { name: "Repetir mesma operação" }));
    await screen.findByText("Decisão confirmada pelo serviço.");
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual(calls[1]);
    expect(calls[0]?.key).toBeTruthy();
  });

  it("identifica a citação bloqueante e não oferece aprovação", () => {
    const blocked = {
      ...second,
      citation_references: [{ ...first.citation_references[0]!, state: "REVOGADA" }],
    };
    render(
      <Pc16Actions
        draft={blocked}
        online
        canApprove
        canExport
        onApprove={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    const status = screen.getByText(
      "Citações bloqueiam aprovação e exportação. Revise as fontes abaixo.",
    );
    expect(within(status.parentElement!).getByText(/Fonte A.*REVOGADA/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Solicitar aprovação" })).toBeNull();
  });
});
