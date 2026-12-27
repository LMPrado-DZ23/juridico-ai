// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: { loading: false, isAuthenticated: true, hasProfileError: false,
    user: { id: "user-a" }, profile: { id: "user-a", company_id: "company-a" },
    permissions: ["process.create"], isAdmin: false } as {
      loading: boolean; isAuthenticated: boolean; hasProfileError: boolean;
      user: { id: string } | null; profile: { id: string; company_id: string } | null;
      permissions: string[]; isAdmin: boolean;
    },
  navigate: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@/modules/legal-process/components/ProcessFormDialog", () => ({
  ProcessFormDialog: ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) =>
    open ? <div role="dialog" aria-label="Novo processo"><button onClick={() => onOpenChange(false)}>Fechar formulário</button></div> : null,
}));
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";

beforeEach(() => {
  vi.useFakeTimers();
  mocks.auth = { loading: false, isAuthenticated: true, hasProfileError: false,
    user: { id: "user-a" }, profile: { id: "user-a", company_id: "company-a" },
    permissions: ["process.create"], isAdmin: false };
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true,
    value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true,
    value: function (this: HTMLDialogElement) { this.removeAttribute("open"); } });
  vi.spyOn(Storage.prototype, "setItem");
  vi.spyOn(Storage.prototype, "getItem");
});
afterEach(() => {
  cleanup();
  expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  expect(Storage.prototype.getItem).not.toHaveBeenCalled();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
function advance() { act(() => { vi.advanceTimersByTime(600); }); }

it("gerencia foco, ciclo de Tab e Escape e restaura o controle anterior", () => {
  mocks.auth.user = { id: "focus-user" };
  mocks.auth.profile = { id: "focus-user", company_id: "company-a" };
  render(<><button>Origem</button><OnboardingTour /></>);
  const origin = screen.getByRole("button", { name: "Origem" });
  origin.focus();
  advance();
  const dialog = screen.getByRole("dialog", { name: "Bem-vindo ao DZ23 Jurídico.IA" });
  const close = screen.getByRole("button", { name: "Fechar tour" });
  const next = screen.getByRole("button", { name: "Próximo" });
  expect(document.activeElement).toBe(close);
  fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(next);
  fireEvent.keyDown(next, { key: "Tab" });
  expect(document.activeElement).toBe(close);
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(origin);
});

it("separa conclusão por usuário e empresa e não grava no navegador", () => {
  const view = render(<OnboardingTour />);
  advance();
  fireEvent.click(screen.getByRole("button", { name: "Pular tour" }));
  mocks.auth.profile = { id: "user-a", company_id: "company-b" };
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Fechar tour" }));
  mocks.auth.user = { id: "user-b" };
  mocks.auth.profile = { id: "user-b", company_id: "company-a" };
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Pular tour" }));
  mocks.auth.user = { id: "user-a" };
  mocks.auth.profile = { id: "user-a", company_id: "company-a" };
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("não abre sem identidade e empresa correspondentes e cancela abertura ao sair", () => {
  const view = render(<OnboardingTour />);
  mocks.auth.profile = { id: "other", company_id: "company-a" };
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.queryByRole("dialog")).toBeNull();
  mocks.auth.profile = null;
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("abre o formulário autorizado e orienta autos e inventário sem presumir salvamento", () => {
  mocks.auth.user = { id: "finish-user" };
  mocks.auth.profile = { id: "finish-user", company_id: "company-a" };
  render(<OnboardingTour />);
  advance();
  fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
  expect(screen.getByRole("heading", { name: "Crie seu primeiro processo" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Criar processo" }));
  expect(screen.getByRole("dialog", { name: "Novo processo" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Fechar formulário" }));
  expect(screen.getByRole("heading", { name: "Envie os autos" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
  expect(screen.getByText("Passo 4 de 4")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Consulte o inventário" })).toBeTruthy();
  expect(screen.getByText(/abra a aba Inventário/)).toBeTruthy();
  expect(mocks.navigate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Ir para processos" }));
  expect(mocks.navigate).toHaveBeenCalledWith({ to: "/processos" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("não oferece criação sem permissão e fecha o formulário quando a sessão muda", () => {
  mocks.auth.user = { id: "permission-test-user" };
  mocks.auth.profile = { id: "permission-test-user", company_id: "company-a" };
  mocks.auth.permissions = [];
  const view = render(<OnboardingTour />);
  advance();
  fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
  expect(screen.queryByRole("button", { name: "Criar processo" })).toBeNull();
  expect(screen.getByText(/não tem permissão/)).toBeTruthy();
  mocks.auth.permissions = ["process.create"];
  view.rerender(<OnboardingTour />);
  fireEvent.click(screen.getByRole("button", { name: "Criar processo" }));
  expect(screen.getByRole("dialog", { name: "Novo processo" })).toBeTruthy();
  mocks.auth.permissions = [];
  view.rerender(<OnboardingTour />);
  expect(screen.queryByRole("dialog", { name: "Novo processo" })).toBeNull();
  expect(screen.getByText(/não tem permissão/)).toBeTruthy();
  mocks.auth.permissions = ["process.create"];
  view.rerender(<OnboardingTour />);
  fireEvent.click(screen.getByRole("button", { name: "Criar processo" }));
  mocks.auth.profile = { id: "permission-test-user", company_id: "company-b" };
  view.rerender(<OnboardingTour />);
  expect(screen.queryByRole("dialog", { name: "Novo processo" })).toBeNull();
  mocks.auth.isAuthenticated = false;
  view.rerender(<OnboardingTour />);
  advance();
  expect(screen.queryByRole("dialog")).toBeNull();
});
