// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ online: true, ready: true, query: vi.fn(), refetch: vi.fn() }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => state.online }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcessIdentity: () => ({ ready: state.ready, userId: "usuario", companyId: "empresa" }),
  useProcessSearch: state.query,
}));
import { GlobalProcessSearchResults } from "@/components/layout/GlobalProcessSearchResults";
import { ApiClientError } from "@/services/api-client";

beforeEach(() => {
  vi.useFakeTimers();
  state.online = true;
  state.ready = true;
  state.query.mockReset();
  state.query.mockReturnValue({ data: { items: [], total: 0 }, refetch: state.refetch });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("aguarda o termo e abre somente um resultado retornado", () => {
  const select = vi.fn();
  state.query.mockReturnValue({
    data: { items: [{ id: "caso-1", title: "Caso sintético" }], total: 1 },
    refetch: state.refetch,
  });
  const view = render(<GlobalProcessSearchResults query="cas" onSelect={select} />);
  expect(state.query).toHaveBeenLastCalledWith("", "");
  act(() => vi.advanceTimersByTime(250));
  expect(state.query).toHaveBeenLastCalledWith("cas", "usuario:empresa");
  fireEvent.click(screen.getByRole("button", { name: "Caso sintético" }));
  expect(select).toHaveBeenCalledWith("caso-1");
  view.rerender(<GlobalProcessSearchResults query="outra busca" onSelect={select} />);
  expect(screen.queryByRole("button", { name: "Caso sintético" })).toBeNull();
});

it("informa ausência de conexão e permite tentar novamente após erro", () => {
  state.online = false;
  const view = render(<GlobalProcessSearchResults query="processo" onSelect={vi.fn()} />);
  expect(screen.getByRole("status").textContent).toContain("Conecte-se");
  expect(state.query).toHaveBeenLastCalledWith("", "");
  state.online = true;
  state.query.mockReturnValue({ isError: true, refetch: state.refetch });
  view.rerender(<GlobalProcessSearchResults query="processo" onSelect={vi.fn()} />);
  act(() => vi.advanceTimersByTime(250));
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  expect(state.refetch).toHaveBeenCalled();
});

it("não consulta sem identidade e informa resultados limitados pelo total da API", () => {
  state.ready = false;
  state.query.mockReturnValue({
    data: { items: [{ id: "a", title: "Caso A" }], total: 12 },
    refetch: state.refetch,
  });
  const view = render(<GlobalProcessSearchResults query="caso" onSelect={vi.fn()} />);
  act(() => vi.advanceTimersByTime(250));
  expect(state.query).toHaveBeenLastCalledWith("caso", "");
  expect(screen.getByRole("status").textContent).toContain("Valide a sessão");
  state.ready = true;
  view.rerender(<GlobalProcessSearchResults query="caso" onSelect={vi.fn()} />);
  expect(state.query).toHaveBeenLastCalledWith("caso", "usuario:empresa");
  expect(screen.getByRole("status").textContent).toContain("12 processos encontrados");
  expect(screen.getByText(/primeiros 8 resultados/)).toBeTruthy();
});

it.each([
  ["unauthorized", "Sua sessão expirou"],
  ["forbidden", "Sua conta não tem permissão"],
  ["conflict", "O contexto da empresa mudou"],
] as const)("orienta a recuperação de %s sem repetir a consulta", (kind, message) => {
  state.query.mockReturnValue({
    isError: true,
    error: new ApiClientError(kind, "Falha"),
    refetch: state.refetch,
  });
  render(<GlobalProcessSearchResults query="caso" onSelect={vi.fn()} />);
  act(() => vi.advanceTimersByTime(250));
  expect(screen.getByRole("alert").textContent).toContain(message);
  expect(screen.queryByRole("button", { name: "Tentar novamente" })).toBeNull();
});
