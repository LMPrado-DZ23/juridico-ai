// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const consulta = vi.hoisted(() => ({ estado: {} as Record<string, unknown> }));

vi.mock("@tanstack/react-query", () => ({
  useQuery: () => consulta.estado,
}));

vi.mock("@/services/api-client", () => ({
  apiRequest: vi.fn(),
  ApiClientError: class extends Error {
    constructor(public kind: string) {
      super("Erro de consulta");
    }
  },
}));

import { ApiClientError } from "@/services/api-client";
import { InventoryTab, InventarioSchema } from "@/modules/legal-process/components/InventoryTab";

const vazio = {
  arquivos: [],
  paginas: { pendente: 0, processando: 0, pronta: 0, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 0,
    arquivos_total: 0,
    paginas_contabilizadas: 0,
    paginas_total: 0,
  },
};

const parcial = {
  arquivos: [{ nome: "documento.pdf", aceito: 0, enumerado: 1, falhou: 0, ilegivel: 0 }],
  paginas: { pendente: 0, processando: 1, pronta: 1, falhou: 0, ilegivel: 0 },
  completude: {
    arquivos_contabilizados: 0,
    arquivos_total: 1,
    paginas_contabilizadas: 1,
    paginas_total: 2,
  },
};

function mostrar(estado: Record<string, unknown>) {
  consulta.estado = {
    refetch: vi.fn(),
    isLoading: false,
    isError: false,
    isFetching: false,
    ...estado,
  };
  return render(<InventoryTab processId="caso-de-teste" />);
}

afterEach(cleanup);

describe("PC14B inventário", () => {
  it("recusa contagens incompatíveis com os totais", () => {
    expect(InventarioSchema.safeParse(parcial).success).toBe(true);
    expect(
      InventarioSchema.safeParse({
        ...parcial,
        completude: { ...parcial.completude, paginas_contabilizadas: 2 },
      }).success,
    ).toBe(false);
    expect(
      InventarioSchema.safeParse({
        ...parcial,
        completude: { ...parcial.completude, arquivos_total: 0 },
      }).success,
    ).toBe(false);
  });

  it("recusa estados contraditórios de arquivo e contagem impossível", () => {
    expect(
      InventarioSchema.safeParse({
        ...parcial,
        arquivos: [{ nome: "documento.pdf", aceito: 1, enumerado: 1, falhou: 0, ilegivel: 0 }],
      }).success,
    ).toBe(false);
    expect(
      InventarioSchema.safeParse({
        ...parcial,
        arquivos: [{ nome: "documento.pdf", aceito: 1, enumerado: 0, falhou: 0, ilegivel: 0 }],
        completude: { ...parcial.completude, arquivos_contabilizados: 1 },
      }).success,
    ).toBe(false);
  });

  it("não mostra dados anteriores durante revalidação", () => {
    mostrar({ data: parcial, isFetching: true });
    expect(screen.queryByText("documento.pdf")).toBeNull();
    expect(screen.getByText(/Consultando inventário/)).toBeTruthy();
  });

  it("distingue carregamento e inventário vazio", () => {
    const tela = mostrar({ isLoading: true, isFetching: true });
    expect(screen.getByRole("status").textContent).toContain("Consultando inventário");
    tela.unmount();
    mostrar({ data: vazio });
    expect(screen.getByText("Inventário vazio")).toBeTruthy();
    expect(screen.queryByText("Sem pendências no inventário")).toBeNull();
  });

  it("mostra arquivos e páginas separadamente enquanto houver processamento", () => {
    mostrar({ data: parcial });
    expect(screen.getByText("documento.pdf")).toBeTruthy();
    expect(screen.getByText("Autos incompletos")).toBeTruthy();
    expect(screen.getByText("Situação das páginas")).toBeTruthy();
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
    expect(screen.queryByText("Sem pendências no inventário")).toBeNull();
  });

  it("mantém falhas contabilizadas como pendências de leitura", () => {
    mostrar({
      data: {
        arquivos: [{ nome: "anexo.pdf", aceito: 0, enumerado: 0, falhou: 1, ilegivel: 0 }],
        paginas: vazio.paginas,
        completude: {
          arquivos_contabilizados: 1,
          arquivos_total: 1,
          paginas_contabilizadas: 0,
          paginas_total: 0,
        },
      },
    });
    expect(screen.getByText("Autos incompletos")).toBeTruthy();
    expect(screen.queryByText("Sem pendências no inventário")).toBeNull();
  });

  it.each([
    ["forbidden", "Acesso ao inventário não permitido"],
    ["unauthorized", "Sessão expirada"],
    ["offline", "Sem conexão com o serviço de inventário"],
    ["invalid_response", "Resposta de inventário inválida"],
    ["server", "Inventário indisponível"],
  ] as const)("oculta dados anteriores após erro %s", (kind, titulo) => {
    mostrar({ data: parcial, isError: true, error: new ApiClientError(kind, "Erro") });
    expect(screen.getByRole("alert").textContent).toContain(titulo);
    expect(screen.queryByText("documento.pdf")).toBeNull();
  });
});
