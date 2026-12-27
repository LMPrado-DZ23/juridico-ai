import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiligenceWorkspace } from "@/modules/jurisprudence/components/DiligenceWorkspace";
import {
  DiligenceRequestSchema,
  DiligenceResponseSchema,
  normalizeDiligence,
} from "@/modules/jurisprudence/contracts/diligencia";
import type { queryDiligence } from "@/modules/jurisprudence/services/diligencia";

afterEach(cleanup);
describe("central de diligências", () => {
  it("normaliza identificadores e recusa formatos inválidos e CPF em tema", () => {
    expect(normalizeDiligence("cnj", "1234567-90.2024.8.09.0001")).toBe("12345679020248090001");
    expect(normalizeDiligence("cnpj", "12.345.678/0001-95")).toBe("12345678000195");
    expect(normalizeDiligence("cep", "70000-000")).toBe("70000000");
    expect(normalizeDiligence("cnj", "123")).toBeNull();
    expect(normalizeDiligence("termo", "123.456.789-00")).toBeNull();
    expect(DiligenceRequestSchema.safeParse({ modo: "cnj", valor: "123" }).success).toBe(false);
  });
  it("recusa links externos inseguros na resposta proposta", () => {
    const response = {
      company_id: "empresa-a",
      modo: "cnj",
      valor_consultado: "12345679020248090001",
      external_fallback_required: false,
      resultados: [
        { id: "1", conector: "datajud_cnj", titulo: "Caso", fonte_url: "javascript:alert(1)" },
      ],
    };
    expect(DiligenceResponseSchema.safeParse(response).success).toBe(false);
  });
  it("mostra a resposta no painel e encaminha a identidade da sessão", async () => {
    const search = vi.fn().mockResolvedValue({
      company_id: "empresa-a",
      modo: "cnj",
      valor_consultado: "12345679020248090001",
      external_fallback_required: false,
      resultados: [
        {
          id: "1",
          conector: "datajud_cnj",
          titulo: "Processo sintético",
          fonte_url: "https://example.org/caso",
          movimentos: [{ data: "2026-01-01", descricao: "Movimento sintético" }],
        },
      ],
    });
    render(
      <DiligenceWorkspace
        userId="usuario-a"
        companyId="empresa-a"
        search={search as typeof queryDiligence}
      />,
    );
    fireEvent.change(screen.getByLabelText("Termo ou número"), {
      target: { value: "1234567-90.2024.8.09.0001" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(await screen.findByText("Processo sintético")).toBeVisible();
    expect(screen.getByText(/Movimento sintético/)).toBeVisible();
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "usuario-a", companyId: "empresa-a" }),
      "cnj",
      "12345679020248090001",
    );
  });
  it("não envia CPF como tema e oferece portais sem transmitir o termo", async () => {
    const search = vi.fn();
    render(
      <DiligenceWorkspace
        userId="usuario-a"
        companyId="empresa-a"
        search={search as typeof queryDiligence}
      />,
    );
    fireEvent.change(screen.getByLabelText("Tipo de consulta"), { target: { value: "termo" } });
    fireEvent.change(screen.getByLabelText("Termo ou número"), {
      target: { value: "123.456.789-00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(await screen.findByText(/CPF não é consultado/)).toBeVisible();
    expect(search).not.toHaveBeenCalled();
    const link = screen.getByRole("link", { name: "Jus.br" });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("href", "https://www.jus.br/");
  });
});

it("rejeita fonte ausente, conector desconhecido e IDs repetidos", () => {
  const item = {
    id: "1",
    conector: "datajud_cnj",
    titulo: "Caso",
    fonte_url: "https://example.org/caso",
  };
  const base = {
    company_id: "empresa-a",
    modo: "cnj",
    valor_consultado: "12345679020248090001",
    external_fallback_required: false,
  };
  expect(DiligenceResponseSchema.safeParse({ ...base, resultados: [item] }).success).toBe(true);
  expect(DiligenceResponseSchema.safeParse({ ...base, resultados: [item, item] }).success).toBe(
    false,
  );
  expect(
    DiligenceResponseSchema.safeParse({ ...base, resultados: [{ ...item, fonte_url: undefined }] })
      .success,
  ).toBe(false);
  expect(
    DiligenceResponseSchema.safeParse({
      ...base,
      resultados: [{ ...item, conector: "desconhecido" }],
    }).success,
  ).toBe(false);
});
