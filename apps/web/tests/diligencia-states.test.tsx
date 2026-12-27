import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiligenceWorkspace } from "@/modules/jurisprudence/components/DiligenceWorkspace";
import { queryDiligence } from "@/modules/jurisprudence/services/diligencia";

const api = vi.hoisted(() => vi.fn());
vi.mock("@/services/api-client", () => ({ apiRequest: api }));

const response = () => ({
  company_id: "empresa-a",
  modo: "cnj",
  resultados: [{ id: "1", conector: "datajud_cnj", titulo: "Resultado sintético" }],
  external_fallback_required: false,
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  api.mockReset();
});

describe("estados da diligência", () => {
  it.each([
    ["empresa divergente", { company_id: "empresa-b" }],
    ["modo divergente", { modo: "cep" }],
  ])("rejeita resposta com %s", async (_label, override) => {
    api.mockImplementation(
      async (_path: string, options: { schema: { parse: (v: unknown) => unknown } }) =>
        options.schema.parse({ ...response(), ...override }),
    );
    await expect(
      queryDiligence(
        { userId: "usuario-a", companyId: "empresa-a" },
        "cnj",
        "12345678920248090001",
      ),
    ).rejects.toThrow();
  });

  it("remove resultados e bloqueia novas consultas ao ficar offline", async () => {
    const search = vi.fn().mockResolvedValue(response());
    render(<DiligenceWorkspace userId="usuario-a" companyId="empresa-a" search={search} />);
    fireEvent.change(screen.getByLabelText("Termo ou número"), {
      target: { value: "12345678920248090001" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(await screen.findByText("Resultado sintético")).toBeVisible();
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    await waitFor(() => expect(screen.queryByText("Resultado sintético")).toBeNull());
    expect(screen.getByRole("button", { name: "Pesquisar" })).toBeDisabled();
    expect(search).toHaveBeenCalledTimes(1);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.getByRole("button", { name: "Pesquisar" })).toBeEnabled();
    expect(screen.queryByText("Resultado sintético")).toBeNull();
  });

  it("limpa o resultado anterior ao alterar o texto da consulta", async () => {
    const search = vi.fn().mockResolvedValue(response());
    render(<DiligenceWorkspace userId="usuario-a" companyId="empresa-a" search={search} />);
    const input = screen.getByLabelText("Termo ou número");
    fireEvent.change(input, { target: { value: "12345678920248090001" } });
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(await screen.findByText("Resultado sintético")).toBeVisible();
    fireEvent.change(input, { target: { value: "12345678920248090002" } });
    expect(screen.queryByText("Resultado sintético")).toBeNull();
    expect(search).toHaveBeenCalledTimes(1);
  });
});
