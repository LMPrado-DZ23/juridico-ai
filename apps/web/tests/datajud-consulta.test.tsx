import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(readonly kind: string, message: string, readonly status?: number) { super(message); }
  }
  return { enabled: true, request: vi.fn(), auth: vi.fn(), ClientError };
});
vi.mock("../src/modules/datajud/config", () => ({
  get DATAJUD_CONSULTA_HABILITADA() { return mocks.enabled; },
}));
vi.mock("@/services/api-client", () => ({ apiRequest: mocks.request, ApiClientError: mocks.ClientError }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));

import { DatajudConsultaPage } from "../src/modules/datajud/DatajudConsultaPage";
import { consultarDatajud, DatajudConsultaResponseSchema, NumeroCnjSchema, normalizarNumeroCnj } from "../src/modules/datajud/consulta";

const numero = "12345678901234567890";
const registro = { numero_processo: numero, tribunal: "TJGO", movimentos: [{ nome: "Distribuição" }] };
const identity = { user: { id: "u" }, profile: { id: "u", company_id: "empresa" }, loading: false,
  isAuthenticated: true, hasProfileError: false, isAdmin: false, permissions: ["process.view"] };

beforeEach(() => {
  mocks.enabled = true;
  mocks.request.mockReset();
  mocks.auth.mockReturnValue(identity);
});
afterEach(cleanup);

function preencher() {
  fireEvent.change(screen.getByLabelText("Número do processo (CNJ)"), { target: { value: numero } });
}
function enviar() {
  fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
}

describe("consulta DataJud", () => {
  it("valida CNJ e o envelope de múltiplos registros", () => {
    expect(NumeroCnjSchema.safeParse(normalizarNumeroCnj("1234567-89.0123.4.56.7890")).success).toBe(true);
    expect(NumeroCnjSchema.safeParse(normalizarNumeroCnj(numero + "x")).success).toBe(false);
    expect(DatajudConsultaResponseSchema.safeParse({ resultados: [registro, registro] }).success).toBe(true);
    expect(DatajudConsultaResponseSchema.safeParse({ resultados: [] }).success).toBe(true);
    expect(DatajudConsultaResponseSchema.safeParse(registro).success).toBe(false);
    expect(DatajudConsultaResponseSchema.safeParse({ resultados: [{ ...registro, movimentos: [{}] }] }).success).toBe(false);
  });
  it("envia somente CNJ ao cliente autenticado e bloqueia quando desligado", async () => {
    mocks.request.mockResolvedValue({ resultados: [] });
    const signal = new AbortController().signal;
    await consultarDatajud(numero, "u", signal);
    expect(mocks.request).toHaveBeenCalledWith("/api/v1/datajud/consulta", expect.objectContaining({
      method: "POST", body: { numero_processo: numero }, schema: DatajudConsultaResponseSchema,
      sensitive: true, expectedUserId: "u", signal,
    }));
    mocks.request.mockClear();
    mocks.enabled = false;
    await expect(consultarDatajud(numero, "u", signal)).rejects.toThrow();
    expect(mocks.request).not.toHaveBeenCalled();
  });
  it("não consulta sem acesso ou com número inválido", () => {
    mocks.auth.mockReturnValue({ ...identity, permissions: [] });
    const view = render(<DatajudConsultaPage />);
    expect(screen.queryByLabelText("Número do processo (CNJ)")).not.toBeInTheDocument();
    view.unmount();
    mocks.auth.mockReturnValue(identity);
    render(<DatajudConsultaPage />);
    enviar();
    expect(screen.getByRole("alert")).toHaveTextContent(/20 dígitos/);
    expect(mocks.request).not.toHaveBeenCalled();
  });
  it("mostra carregamento e múltiplos registros na própria página", async () => {
    let resolve!: (value: unknown) => void;
    mocks.request.mockReturnValue(new Promise((r) => { resolve = r; }));
    render(<DatajudConsultaPage />);
    preencher();
    enviar();
    expect(screen.getByText(/Consultando o DataJud/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Consultando/ })).toBeDisabled();
    resolve({ resultados: [registro, { ...registro, tribunal: "TJDFT" }] });
    expect(await screen.findByText("TJGO")).toBeInTheDocument();
    expect(screen.getByText("TJDFT")).toBeInTheDocument();
    expect(screen.getByText(/Conselho Nacional de Justiça \(CNJ\)/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Portaria CNJ/ })).toHaveAttribute("href", "https://atos.cnj.jus.br/atos/detalhar/3453");
  });
  it.each(["vazio", "indisponivel", "erro"] as const)("trata estado %s", async (estado) => {
    if (estado === "vazio") mocks.request.mockResolvedValue({ resultados: [] });
    else mocks.request.mockRejectedValue(new mocks.ClientError("server", "erro", estado === "indisponivel" ? 503 : 500));
    render(<DatajudConsultaPage />);
    preencher();
    enviar();
    const message = estado === "vazio" ? /Nenhum registro encontrado/ :
      estado === "indisponivel" ? /Consulta DataJud indisponível/ : /Não foi possível consultar/;
    expect(await screen.findByText(message)).toBeInTheDocument();
  });
  it("informa indisponibilidade sem enviar quando desabilitado", () => {
    mocks.enabled = false;
    render(<DatajudConsultaPage />);
    expect(screen.getByText(/Consulta DataJud indisponível/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Consultar" })).toBeDisabled();
    expect(mocks.request).not.toHaveBeenCalled();
  });
});
