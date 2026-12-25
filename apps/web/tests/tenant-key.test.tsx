import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KeyOverviewSchema, KeyMutationSchema } from "../src/modules/ai/tenant-key/contracts";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  online: vi.fn(),
  overview: vi.fn(),
  challenge: vi.fn(),
  mutate: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: mocks.online }));
vi.mock("../src/modules/ai/tenant-key/service", () => ({
  KeyServiceError: class extends Error {
    kind = "mfa";
  },
  tenantKeyService: { overview: mocks.overview, challenge: mocks.challenge, mutate: mocks.mutate },
}));
import { TenantKeyPage } from "../src/modules/ai/tenant-key/TenantKeyPage";

const overview = {
  versao_contrato: 1,
  provedores_permitidos: ["openai"],
  chaves: [{ provedor: "openai", ultimos_quatro: "1234" }],
};
beforeEach(() => {
  vi.resetAllMocks();
  mocks.auth.mockReturnValue({
    loading: false,
    isAuthenticated: true,
    hasProfileError: false,
    profile: { company_id: "empresa-sintetica", role: { name: "admin_empresa" } },
  });
  mocks.online.mockReturnValue(true);
  mocks.overview.mockResolvedValue(overview);
  mocks.challenge.mockResolvedValue({ desafio_id: "desafio-sintetico" });
  mocks.mutate.mockResolvedValue({ status: "CONCLUIDO" });
});
afterEach(cleanup);

describe("chave própria de IA", () => {
  it("rejeita respostas com segredo e operações sem MFA ou aceite", () => {
    expect(KeyOverviewSchema.safeParse({ ...overview, chave: "segredo-sintetico" }).success).toBe(
      false,
    );
    expect(
      KeyOverviewSchema.safeParse({
        ...overview,
        chaves: [{ ...overview.chaves[0], chave: "segredo" }],
      }).success,
    ).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "cadastrar",
        provedor: "openai",
        desafio_id: "x",
        chave: "segredo-sintetico",
        aceite_lgpd: true,
      }).success,
    ).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "trocar",
        provedor: "openai",
        desafio_id: "x",
        codigo_mfa: "123456",
        chave: "segredo-sintetico",
        aceite_lgpd: false,
      }).success,
    ).toBe(false);
  });
  it.each(["advogado", "SUPER_ADMIN", "Super Admin", "Administrador"])(
    "nega o papel %s sem consultar o servidor",
    (role) => {
      mocks.auth.mockReturnValue({
        loading: false,
        isAuthenticated: true,
        profile: { role: { name: role } },
      });
      render(<TenantKeyPage />);
      expect(screen.getByRole("alert").textContent).toContain("restrito");
      expect(mocks.overview).not.toHaveBeenCalled();
    },
  );
  it("mostra bloqueio quando a rota não está disponível", async () => {
    mocks.overview.mockRejectedValue(new Error("falha"));
    render(<TenantKeyPage />);
    expect(await screen.findByText("BLOQUEADO_POR_BACKEND")).toBeTruthy();
    expect(screen.queryByLabelText("Chave do provedor")).toBeNull();
  });
  it("exige desafio novo, aceite e código para troca e limpa o formulário", async () => {
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar" }));
    const key = await screen.findByLabelText("Chave do provedor");
    fireEvent.change(key, { target: { value: "segredo-sintetico" } });
    fireEvent.change(screen.getByLabelText("Código MFA novo"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar operação" }));
    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith({
        acao: "trocar",
        provedor: "openai",
        desafio_id: "desafio-sintetico",
        codigo_mfa: "123456",
        chave: "segredo-sintetico",
        aceite_lgpd: true,
      }),
    );
    expect(key.getAttribute("value")).not.toBe("segredo-sintetico");
    expect(await screen.findByText("Operação confirmada pelo servidor.")).toBeTruthy();
  });
  it("exige desafio também para excluir e avisa sobre cobrança", async () => {
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar" }));
    await screen.findByLabelText("Código MFA novo");
    expect(screen.queryByLabelText("Chave do provedor")).toBeNull();
    expect(screen.getByText(/pode continuar sendo processada e cobrada/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Código MFA novo"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith({
        acao: "apagar",
        provedor: "openai",
        desafio_id: "desafio-sintetico",
        codigo_mfa: "123456",
      }),
    );
  });
  it("bloqueia operações offline", () => {
    mocks.online.mockReturnValue(false);
    render(<TenantKeyPage />);
    expect(screen.getByRole("alert").textContent).toContain("Offline");
    expect(mocks.overview).not.toHaveBeenCalled();
  });
});
