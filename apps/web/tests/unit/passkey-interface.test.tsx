// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  list: vi.fn(),
  factor: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("@/services/auth/passkeys", () => ({
  passkeysEnabled: true,
  supportsPasskeys: () => true,
  registerPasskey: mocks.register,
  listPasskeys: mocks.list,
  verifiedTotpFactor: mocks.factor,
  removePasskey: mocks.remove,
}));
vi.mock("@/components/auth/TotpChallenge", () => ({
  TotpChallenge: ({ onCancel, onVerified }: { onCancel: () => void; onVerified: () => void }) => (
    <>
      <button onClick={onCancel}>Cancelar desafio</button>
      <button onClick={onVerified}>Confirmar desafio</button>
    </>
  ),
}));
import { PasskeyOnboarding } from "@/components/auth/PasskeyOnboarding";
import { PasskeySecurity } from "@/components/auth/PasskeySecurity";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.list.mockResolvedValue([]);
});

it("restaura a confirmação quando a consulta do autenticador falha", async () => {
  mocks.list.mockResolvedValue([
    { id: "a", created_at: "2026-01-01" },
    { id: "b", created_at: "2026-01-02" },
  ]);
  mocks.factor.mockRejectedValueOnce(new Error("indisponível"));
  render(<PasskeySecurity />);
  fireEvent.click((await screen.findAllByRole("button", { name: "Remover passkey" }))[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Verificar e remover" }));
  expect(await screen.findByRole("alert")).toBeTruthy();
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Verificar e remover" })).toHaveFocus(),
  );
});

it("anuncia falha na atualização após remover e permite nova consulta", async () => {
  mocks.list
    .mockResolvedValueOnce([
      { id: "a", created_at: "2026-01-01" },
      { id: "b", created_at: "2026-01-02" },
    ])
    .mockRejectedValueOnce(new Error("indisponível"))
    .mockResolvedValueOnce([{ id: "b", created_at: "2026-01-02" }]);
  mocks.factor.mockResolvedValue("fator");
  mocks.remove.mockResolvedValue(undefined);
  render(<PasskeySecurity />);
  fireEvent.click((await screen.findAllByRole("button", { name: "Remover passkey" }))[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Verificar e remover" }));
  fireEvent.click(await screen.findByRole("button", { name: "Confirmar desafio" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("operação foi concluída");
  await waitFor(() => expect(screen.getByRole("alert")).toHaveFocus());
  fireEvent.click(screen.getByRole("button", { name: "Consultar chaves novamente" }));
  await waitFor(() =>
    expect(screen.getAllByRole("button", { name: "Remover passkey" })).toHaveLength(1),
  );
});

it("direciona o foco ao aviso quando a remoção não é confirmada", async () => {
  mocks.list.mockResolvedValue([
    { id: "a", created_at: "2026-01-01" },
    { id: "b", created_at: "2026-01-02" },
  ]);
  mocks.factor.mockResolvedValue("fator");
  mocks.remove.mockRejectedValue(new Error("indisponível"));
  render(<PasskeySecurity />);
  fireEvent.click((await screen.findAllByRole("button", { name: "Remover passkey" }))[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Verificar e remover" }));
  fireEvent.click(await screen.findByRole("button", { name: "Confirmar desafio" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível concluir");
  await waitFor(() => expect(screen.getByRole("alert")).toHaveFocus());
});
afterEach(cleanup);

it("permite consultar a orientação e adiar a criação", () => {
  const complete = vi.fn();
  render(<PasskeyOnboarding onComplete={complete} />);
  const guide = screen.getByText("Como cadastrar no computador ou celular");
  fireEvent.click(guide);
  expect(guide.closest("details")?.open).toBe(true);
  expect(screen.getByText(/QR Code aparecer/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Agora não" }));
  expect(complete).toHaveBeenCalledOnce();
  expect(mocks.register).not.toHaveBeenCalled();
});

it("mantém a opção de nova tentativa após falha e confirma somente após cadastro", async () => {
  mocks.register.mockRejectedValueOnce(new Error("falha")).mockResolvedValueOnce(true);
  render(<PasskeyOnboarding onComplete={vi.fn()} />);
  const create = screen.getByRole("button", { name: "Criar chave de acesso" });
  fireEvent.click(create);
  expect(await screen.findByRole("alert")).toBeTruthy();
  fireEvent.click(create);
  expect(await screen.findByRole("status")).toHaveTextContent("Passkey cadastrada");
  expect(screen.getByRole("button", { name: "Continuar para o sistema" })).toHaveFocus();
});

it("preserva o foco ao confirmar, verificar e cancelar a remoção", async () => {
  mocks.list.mockResolvedValue([
    { id: "a", friendly_name: "Celular", created_at: "2026-01-01" },
    { id: "b", friendly_name: "Notebook", created_at: "2026-01-02" },
  ]);
  mocks.factor.mockResolvedValue("fator");
  render(<PasskeySecurity />);
  const remove = (await screen.findAllByRole("button", { name: "Remover passkey" }))[0]!;
  fireEvent.click(remove);
  expect(screen.getByRole("button", { name: "Verificar e remover" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Verificar e remover" }));
  await screen.findByRole("button", { name: "Cancelar desafio" });
  expect(
    document.activeElement?.contains(screen.getByRole("button", { name: "Cancelar desafio" })),
  ).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Cancelar desafio" }));
  expect(screen.getByRole("button", { name: "Verificar e remover" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(screen.getAllByRole("button", { name: "Remover passkey" })[0]).toHaveFocus();
});

it("apresenta o gerenciamento de chaves e o estado vazio retornado", async () => {
  render(<PasskeySecurity />);
  expect(screen.getByText("Chaves de acesso")).toBeTruthy();
  await waitFor(() => expect(screen.getByText("Nenhuma passkey cadastrada.")).toBeTruthy());
  expect(screen.getByRole("button", { name: "Adicionar nova chave de acesso" })).toBeTruthy();
});
