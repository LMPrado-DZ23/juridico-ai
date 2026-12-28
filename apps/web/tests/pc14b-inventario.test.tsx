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
  it.each([29, 57, 58])("mostra %i%% sem erro de arredondamento", (prontas) => {
    mostrar({
      data: {
        ...parcial,
        paginas: {
          pendente: 100 - prontas,
          processando: 0,
          pronta: prontas,
          falhou: 0,
          ilegivel: 0,
        },
        completude: { ...parcial.completude, paginas_contabilizadas: prontas, paginas_total: 100 },
      },
    });
    expect(
      screen
        .getByRole("progressbar", { name: "Completude de páginas" })
        .getAttribute("aria-valuetext"),
    ).toBe(`${prontas}%`);
  });
  it("não anuncia 100% enquanto houver páginas pendentes", () => {
    mostrar({
      data: {
        ...parcial,
        paginas: { pendente: 1, processando: 0, pronta: 199, falhou: 0, ilegivel: 0 },
        completude: { ...parcial.completude, paginas_contabilizadas: 199, paginas_total: 200 },
      },
    });
    const progresso = screen.getByRole("progressbar", { name: "Completude de páginas" });
    expect(progresso.getAttribute("aria-valuetext")).toBe("99%");
  });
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

  it("mantém a última resposta válida durante a atualização e anuncia o estado", () => {
    const tela = mostrar({ data: parcial });
    const status = screen.getByRole("status");
    consulta.estado = { ...consulta.estado, data: parcial, isFetching: true };
    tela.rerender(<InventoryTab processId="caso-de-teste" />);
    expect(screen.getByText("documento.pdf")).toBeTruthy();
    expect(screen.getByRole("status")).toBe(status);
    expect(status.textContent).toContain("Atualizando inventário");
    consulta.estado = { ...consulta.estado, isFetching: false };
    tela.rerender(<InventoryTab processId="caso-de-teste" />);
    expect(screen.getByRole("status")).toBe(status);
    expect(status.textContent).toBe("");
  });

  it("expõe tabelas nomeadas com cabeçalhos e rolagem por teclado", () => {
    mostrar({ data: parcial });
    const arquivos = screen.getByRole("table", { name: "O que chegou" });
    const paginas = screen.getByRole("table", { name: "Situação das páginas" });
    for (const tabela of [arquivos, paginas]) {
      const regiao = tabela.parentElement;
      expect(regiao?.getAttribute("role")).toBe("region");
      expect(regiao?.getAttribute("tabindex")).toBe("0");
      expect(tabela.querySelectorAll('th[scope="col"]')).toHaveLength(5);
    }
    expect(arquivos.querySelector('th[scope="row"]')?.textContent).toBe("documento.pdf");
    expect(arquivos.querySelectorAll("td[aria-label]")).toHaveLength(0);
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
